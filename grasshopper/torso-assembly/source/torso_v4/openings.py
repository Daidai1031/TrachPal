#requirements: numpy, manifold3d==3.5.5
import math,time
import numpy as np
import manifold3d as md

class SeamBackend:
    """All construction and validation use the same backend in tests and Rhino."""
    def __init__(self, budget=45):
        self.started=time.monotonic()
        self.budget=budget
        self.input_cleanup_note='Input cleanup: not run.'
    def checkpoint(self):
        # Checked BETWEEN native operations; cannot interrupt one native call.
        if time.monotonic()-self.started>self.budget:
            raise ValueError('Time budget exceeded between operations. Use MODE 1 or a lighter input mesh.')
    def mesh(self,verts,faces):
        self.checkpoint()
        v=np.asarray(verts,dtype=np.float64)
        f=np.asarray(faces,dtype=np.uint64)
        volume=np.einsum('ij,ij->i',v[f[:,0]],np.cross(v[f[:,1]],v[f[:,2]])).sum()/6.0
        if volume<0:f=f[:,::-1].copy()
        m=md.Manifold(md.Mesh64(np.ascontiguousarray(v),np.ascontiguousarray(f)))
        self.check(m,'constructed mesh')
        return m
    def input(self,verts,faces):
        v=np.asarray(verts,dtype=np.float64);f=np.asarray(faces,dtype=np.int64)
        if v.ndim!=2 or v.shape[1]!=3 or f.ndim!=2 or f.shape[1]!=3 or not len(f):
            raise ValueError('Input must contain vertices and triangular faces.')
        if not np.all(np.isfinite(v)) or f.min()<0 or f.max()>=len(v):
            raise ValueError('Input contains invalid coordinates or vertex indices.')
        if len(f)>250000:
            raise ValueError('Input exceeds 250,000 triangles. Reduce a COPY in Rhino first; the script will not simplify your openings.')
        def clean(keys,drop_collinear=False):
            # Keep ORIGINAL representative coordinates. In particular, do not
            # round the whole torso or collapse real sub-micron features first.
            _,first,reverse=np.unique(keys,axis=0,return_index=True,return_inverse=True)
            vv=v[first];ff=reverse[f]
            collapsed=(ff[:,0]==ff[:,1])|(ff[:,1]==ff[:,2])|(ff[:,2]==ff[:,0])
            nc=int(collapsed.sum());ff=ff[~collapsed]
            nz=0
            if drop_collinear and len(ff):
                a=vv[ff[:,1]]-vv[ff[:,0]];b=vv[ff[:,2]]-vv[ff[:,0]]
                zero=np.all(np.cross(a,b)==0.,axis=1)
                nz=int(zero.sum());ff=ff[~zero]
            if not len(ff):raise ValueError('No nondegenerate faces remain after input cleanup.')
            # Deduplicate ONLY cyclic rotations with the SAME orientation.
            # Opposite coincident faces are left for topology validation.
            k=np.argmin(ff,axis=1)
            canonical=np.take_along_axis(ff,(k[:,None]+np.arange(3))%3,axis=1)
            _,keep=np.unique(canonical,axis=0,return_index=True)
            nd=len(ff)-len(keep);ff=ff[np.sort(keep)]
            return vv,ff,nc,nz,nd
        failures=[]
        # Prefer exact welding: a real tiny triangle remains intact. A bounded
        # 1e-6 mm weld is attempted only if exact duplicate cleanup is invalid.
        for label,keys in [('exact',v),('bounded weld',np.round(v,6))]:
            if label!='exact':
                _,first,reverse=np.unique(keys,axis=0,return_index=True,return_inverse=True)
                displacement=np.linalg.norm(v-v[first][reverse],axis=1).max()
                if displacement>0.000001:continue
            else:displacement=0.
            for drop_collinear in (False,True):
                try:
                    vv,ff,nc,nz,nd=clean(keys,drop_collinear)
                    m=self.mesh(vv,ff)
                    # Never fill naked edges, remove components or release an
                    # invalid cleanup just to get past the original error.
                    self.check(m,'cleaned input torso',connected=True)
                    self.input_cleanup_note=(
                        'Input cleanup: %s; removed %d collapsed, %d collinear, %d duplicate face(s). '
                        'Maximum weld displacement %.9f mm. Closed connected shell verified; no holes capped.'
                    )%(label,nc,nz,nd,displacement)
                    return m
                except ValueError as e:
                    failures.append(label+': '+str(e))
        raise ValueError('Input cleanup could not produce one closed manifold shell. '
                         'No hole filling performed. Export the selected torso mesh as STL for diagnosis. '
                         +failures[-1])
    def check(self,m,label,connected=False):
        self.checkpoint()
        if m.status()!=md.Error.NoError or m.is_empty() or m.volume()<=0:
            raise ValueError(label+' invalid/empty: '+str(m.status()))
        if connected and len(m.decompose())!=1:
            raise ValueError(label+' contains disconnected bodies; move the seam/connector angle or check the source.')
    def bounds(self,m):
        b=m.bounding_box();return (b[:3],b[3:])
    def volume(self,m):return m.volume()
    def hits(self,m,a,b):
        self.checkpoint();out=[]
        for h in m.ray_cast(a,b):
            p=tuple(h.position)
            if not out or math.sqrt(sum((p[i]-out[-1][i])**2 for i in range(3)))>1e-5:out.append(p)
        return out
    def box(self,a,b):
        return md.Manifold.cube(tuple(b[i]-a[i] for i in range(3))).translate(a)
    def union(self,ms,label):
        result=ms[0]
        for i,m in enumerate(ms[1:],1):
            self.checkpoint();old=result.volume();added=m.volume()
            result=result+m
            self.check(result,label+' %d'%i,connected=True)
            new=result.volume()
            if not old+.001<new<old+added-.001:
                raise ValueError(label+' %d must overlap its wall root and add material.'%i)
        return result
    def difference(self,a,b,label):
        r=a-b;self.check(r,label,connected=True);return r
    def intersect(self,a,b,label):
        r=a^b;self.check(r,label,connected=True);return r
    def overlap(self,a,b):
        self.checkpoint();r=a^b
        if r.status()!=md.Error.NoError:raise ValueError('Assembly interference check failed.')
        volume=r.volume()
        if volume<-.000001:raise ValueError('Interference check returned an inconsistent negative volume; outputs blocked.')
        return max(0.0,volume)

"""Fixed-mm openings made after customization; no global remeshing.

Input is the original unsplit hollow torso, not a solid-filled envelope.
This module is appended to the unchanged R2 FIX1 SeamBackend.
"""

def hole_frame(normal):
    n=np.array(normal,dtype=float,copy=True)
    length=np.linalg.norm(n)
    if not np.isfinite(length) or length<1e-9:raise ValueError('Invalid opening normal.')
    n/=length
    a=np.array([0.,0.,1.]) if abs(n[2])<.9 else np.array([1.,0.,0.])
    u=np.cross(a,n);u/=np.linalg.norm(u);v=np.cross(n,u)
    return u,v,n


def local_wall(B,source,point,normal,label):
    p=np.asarray(point,dtype=float)
    for sign in (1.,-1.):
        u,v,n=hole_frame(np.asarray(normal)*sign)
        hits=B.hits(source,tuple(p+5*n),tuple(p-40*n))
        if len(hits)>=2 and np.linalg.norm(np.asarray(hits[0])-p)<.05:
            thickness=float(np.dot(np.asarray(hits[0])-np.asarray(hits[1]),n))
            if not 1.0<thickness<20.0:
                continue
            return dict(point=tuple(hits[0]),u=tuple(u),v=tuple(v),n=tuple(n),wall=thickness)
    raise ValueError(label+': cannot identify a local hollow wall. Use the original hollow torso WITHOUT holes, and original outer-surface site points. Solid-filled torsos are not shelled by this definition.')


def hole_cutter(site,diameter,segments=96):
    radius=float(diameter)/2
    theta=np.arange(segments,dtype=float)*2*math.pi/segments
    poly=np.column_stack((radius*np.cos(theta),radius*np.sin(theta)))
    depth=site['wall']+3.0
    cutter=md.CrossSection([poly]).extrude(depth+3.0).translate((0,0,-depth))
    transform=np.column_stack((site['u'],site['v'],site['n'],site['point']))
    return cutter.transform(transform)


def opening_upper_edge(B,source,opened,site,diameter,segments=96):
    """Highest outer rim vertex of the actually cut polygonal bore.

    Select vertices on the cutter side planes, then keep only the OUTER
    rim by ray-casting the uncut source. A slanted opening is not estimated
    as centre Z + radius, and the inner wall rim is not used as the reference.
    """
    raw=opened.to_mesh64();verts=np.asarray(raw.vert_properties)[:,:3]
    p=np.asarray(site['point']);u=np.asarray(site['u']);v=np.asarray(site['v']);n=np.asarray(site['n'])
    delta=verts-p;axial=delta@n;xx=delta@u;yy=delta@v
    r=float(diameter)/2;apothem=r*math.cos(math.pi/segments)
    radial=np.sqrt(xx*xx+yy*yy)
    ids=np.where((radial>=apothem-1e-5)&(radial<=r+1e-5)&
                 (axial>=-site['wall']-3.001)&(axial<=3.001))[0]
    if len(ids)<6:raise ValueError('No complete G-tube opening rim was found after cutting.')
    theta=(np.arange(segments)+.5)*2*math.pi/segments
    planes=xx[ids,None]*np.cos(theta)+yy[ids,None]*np.sin(theta)-apothem
    ids=ids[(np.min(np.abs(planes),axis=1)<1e-5)&(np.max(planes,axis=1)<1e-5)]
    outer=[]
    for q in verts[ids]:
        hits=B.hits(source,tuple(q+5*n),tuple(q-(site['wall']+8)*n))
        if hits and np.linalg.norm(q-np.asarray(hits[0]))<1e-4:
            outer.append(q)
    if len(outer)<6:
        raise ValueError('Could not distinguish the OUTER G-tube rim. No centre/radius fallback is used.')
    outer=np.asarray(outer);top=outer[np.argmax(outer[:,2])]
    return tuple(float(x) for x in top),outer


def build_openings(B,source,trach_point,trach_normal,gtube_point,gtube_normal,trach_d=16.3,gtube_d=24.3):
    if not 8<=trach_d<=30 or not 12<=gtube_d<=45:
        raise ValueError('Opening diameters outside slider limits: trach 8-30, G-tube 12-45 mm.')
    trach=local_wall(B,source,trach_point,trach_normal,'Trach site')
    gtube=local_wall(B,source,gtube_point,gtube_normal,'G-tube site')
    if np.linalg.norm(np.asarray(trach['point'])-gtube['point'])<(trach_d+gtube_d)/2+4:
        raise ValueError('The two opening sites are too close.')
    result=B.difference(source,hole_cutter(trach,trach_d),'trach opening')
    result=B.difference(result,hole_cutter(gtube,gtube_d),'G-tube opening')
    B.check(result,'OPENED TORSO',True)
    top,rim=opening_upper_edge(B,source,result,gtube,gtube_d)
    info=dict(trach=trach,gtube=gtube,trach_diameter_mm=float(trach_d),gtube_diameter_mm=float(gtube_d),
              gtube_upper_edge=top,outer_rim_vertex_count=len(rim))
    return result,top,info

import Rhino
import Rhino.Geometry as rg
import rhinoscriptsyntax as rs
import scriptcontext as sc
import hashlib,json


def mesh_arrays(value):
    value=getattr(value,'Value',value)
    mesh=value if isinstance(value,rg.Mesh) else rs.coercemesh(value)
    if mesh is None:raise ValueError('The customization stage has no scaled torso. Set the ORIGINAL mesh and both ORIGINAL site points.')
    verts=np.asarray([(float(p.X),float(p.Y),float(p.Z)) for p in mesh.Vertices],dtype=np.float64)
    faces=[]
    for f in mesh.Faces:
        faces.append((f.A,f.B,f.C))
        if f.IsQuad:faces.append((f.A,f.C,f.D))
    return mesh,verts,np.asarray(faces,dtype=np.uint64)


def site_point_normal(mesh,value,label):
    value=getattr(value,'Value',value)
    if isinstance(value,rg.Point):value=value.Location
    p=value if isinstance(value,rg.Point3d) else rs.coerce3dpoint(value)
    if p is None:raise ValueError(label+' point is missing from customization.')
    hit=mesh.ClosestMeshPoint(p,0.)
    if hit is None:raise ValueError(label+' site cannot be mapped to the scaled mesh.')
    n=mesh.FaceNormals[hit.FaceIndex]
    return (float(hit.Point.X),float(hit.Point.Y),float(hit.Point.Z)),(float(n.X),float(n.Y),float(n.Z))


def output_mesh(obj):
    raw=obj.to_mesh64();vv=np.asarray(raw.vert_properties)[:,:3];ff=np.asarray(raw.tri_verts)
    m=rg.Mesh();m.Vertices.UseDoublePrecisionVertices=True
    for p in vv:m.Vertices.Add(rg.Point3d(float(p[0]),float(p[1]),float(p[2])))
    for a,b,c in ff:m.Faces.AddFace(int(a),int(b),int(c))
    m.Normals.ComputeNormals();m.Compact()
    if not m.IsValid or not m.IsClosed or not m.IsOriented:
        raise ValueError('Opened torso failed Rhino mesh conversion.')
    return m


OpenedTorso=GTubeUpperEdge=None
Report='STAGE 2 | RUN=0. Scale first; openings use fixed millimetre diameters after scaling.'
try:
    if int(Run or 0)==1:
        mesh,verts,faces=mesh_arrays(ScaledTorso)
        tp,tn=site_point_normal(mesh,TrachPoint,'Trach')
        gp,gn=site_point_normal(mesh,GTubePoint,'G-tube')
        td=16.3 if TrachDiameter is None else float(TrachDiameter)
        gd=24.3 if GTubeDiameter is None else float(GTubeDiameter)
        sig=hashlib.sha256(verts.tobytes()+faces.tobytes()+json.dumps([tp,tn,gp,gn,td,gd]).encode()).hexdigest()
        key='TrachPal_Torso_V4_Openings_'+str(ghenv.Component.InstanceGuid)
        cached=sc.sticky.get(key)
        if cached and cached[0]==sig:
            OpenedTorso,GTubeUpperEdge,Report=cached[1]
            Report+='\nCached openings; upstream shape/points/diameters unchanged.'
        else:
            B=SeamBackend(45);source=B.input(verts,faces)
            result,top,info=build_openings(B,source,tp,tn,gp,gn,td,gd)
            OpenedTorso=output_mesh(result);GTubeUpperEdge=rg.Point3d(*top)
            Report=('STAGE 2 PASS | fixed-mm openings after customization\n'
                    'Trach bore %.2f mm; G-tube bore %.2f mm. These are opening diameters, not nominal tube ID.\n'
                    'G-tube OUTER opening upper edge Z %.3f mm (%d rim vertices).\n'
                    'Existing hollow wall retained; scaling also changes the input wall thickness.\n'
                    'Seam offset will be applied AFTER this stage.\n%s')%(td,gd,top[2],info['outer_rim_vertex_count'],B.input_cleanup_note)
            sc.sticky[key]=(sig,(OpenedTorso,GTubeUpperEdge,Report))
        print(Report)
except Exception as e:
    OpenedTorso=GTubeUpperEdge=None
    Report='STAGE 2 STOP - '+type(e).__name__+': '+str(e)
    print(Report)
    import Grasshopper as gh
    ghenv.Component.AddRuntimeMessage(gh.Kernel.GH_RuntimeMessageLevel.Error,Report)
