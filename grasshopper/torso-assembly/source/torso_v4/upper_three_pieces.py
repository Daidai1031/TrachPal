#requirements: numpy, manifold3d==3.5.5

import math

# Geometry is regenerated from the selected torso, never loaded from baked meshes.
# Units: mm. Upright torso: World Z. Source is a closed hollow shell by default;
# a closed outer envelope is also supported with InputIsHollow = 0.

def vadd(a,b): return tuple(a[i]+b[i] for i in range(3))
def vmul(a,s): return tuple(x*s for x in a)
def dot(a,b): return sum(a[i]*b[i] for i in range(3))
def unit(a):
    d=math.sqrt(dot(a,a))
    if d<1e-10: raise ValueError('Zero length direction.')
    return vmul(a,1.0/d)
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])

def triangulate(poly):
    area=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    ids=list(range(len(poly))) if area>0 else list(reversed(range(len(poly))))
    ans=[]
    def turn(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    while len(ids)>3:
        found=False
        for j in range(len(ids)):
            a,b,c=ids[j-1],ids[j],ids[(j+1)%len(ids)]
            if turn(poly[a],poly[b],poly[c])<=1e-9: continue
            if any(turn(poly[a],poly[b],poly[k])>=-1e-9 and turn(poly[b],poly[c],poly[k])>=-1e-9 and turn(poly[c],poly[a],poly[k])>=-1e-9 for k in ids if k not in (a,b,c)): continue
            ans.append((a,b,c)); del ids[j]; found=True; break
        if not found: raise ValueError('Could not triangulate connector profile.')
    ans.append(tuple(ids))
    return ans

def prism(B,site,profile,width):
    # site=(origin,tangent,inward); profile uses inward distance and Z.
    origin,tan,inside=site
    def p(u,v,z): return vadd(origin,vadd(vmul(tan,u),vadd(vmul(inside,v),(0,0,z))))
    verts=[p(u,v,z) for u in (-width/2.0,width/2.0) for v,z in profile]
    n=len(profile); faces=[]
    for a,b,c in triangulate(profile): faces.extend([(a,c,b),(a+n,b+n,c+n)])
    # Local (u,v,z) basis is right-handed: tangent cross inward = +Z.
    area=sum(profile[i][0]*profile[(i+1)%n][1]-profile[(i+1)%n][0]*profile[i][1] for i in range(n))
    for i in range(n):
        j=(i+1)%n
        ff=[(i,j,j+n),(i,j+n,i+n)]
        faces.extend(ff if area>0 else [tuple(reversed(f)) for f in ff])
    return B.mesh(verts,faces)

def rect(B,site,width,v0,v1,z0,z1):
    return prism(B,site,[(v0,z0),(v1,z0),(v1,z1),(v0,z1)],width)

def inner_v(B,probe,site,u,z,is_shell):
    origin,tan,ins=site
    c=vadd(origin,vadd(vmul(tan,u),(0,0,z)))
    a=vadd(c,vmul(ins,-30));b=vadd(c,vmul(ins,40));hh=B.hits(probe,a,b)
    expected=2 if is_shell else 1
    if len(hh)!=expected: raise ValueError('Connector sampling found %d crossings; expected %d. Check the selected G-tube upper edge, connector angle or hollow mesh.'%(len(hh),expected))
    if is_shell:
        thickness=abs(dot(vadd(hh[1],vmul(hh[0],-1)),ins))
        if thickness<2.8:raise ValueError('Existing shell is thinner than 2.8 mm at a connector.')
    return dot(vadd(hh[-1],vmul(origin,-1)),ins)

def bridge(B,probe,site,width,z0,z1,vend,is_shell,wall):
    # Root follows the actual curved inner wall, overlapping it by 1.3 mm.
    # Do not intersect a connector with a hollow shell: that would delete its bridge.
    nu=max(4,int(math.ceil(width/1.8)));nz=max(2,int(math.ceil((z1-z0)/1.8)))
    origin,tan,ins=site;verts=[]
    for side in (0,1):
        for j in range(nz+1):
            z=z0+(z1-z0)*j/nz
            for i in range(nu+1):
                u=-width/2+width*i/nu
                v=inner_v(B,probe,site,u,z,is_shell)-min(1.3,wall*.35) if side==0 else vend
                verts.append(vadd(origin,vadd(vmul(tan,u),vadd(vmul(ins,v),(0,0,z)))))
    size=(nu+1)*(nz+1);faces=[]
    for j in range(nz):
        for i in range(nu):
            a=j*(nu+1)+i;b=a+1;c=b+nu+1;d=a+nu+1
            faces.extend([(a,b,c),(a,c,d),(a+size,c+size,b+size),(a+size,d+size,c+size)])
    ring=list(range(nu+1))+[j*(nu+1)+nu for j in range(1,nz+1)]+[nz*(nu+1)+i for i in range(nu-1,-1,-1)]+[j*(nu+1) for j in range(nz-1,0,-1)]
    for i,a in enumerate(ring):
        b=ring[(i+1)%len(ring)];faces.extend([(a,a+size,b+size),(a,b+size,b)])
    return B.mesh(verts,faces)

def make_site(B,inner,bounds,z,angle,width,low,high,wall,is_shell):
    center=((bounds[0][0]+bounds[1][0])/2.0,(bounds[0][1]+bounds[1][1])/2.0,z)
    r=(math.cos(angle),math.sin(angle),0);tan=(-r[1],r[0],0);ins=vmul(r,-1)
    hits=B.hits(inner,center,vadd(center,vmul(r,500)))
    if len(hits)!=(2 if is_shell else 1): raise ValueError('Split section is not a simple torso cross-section. The requested height crosses a non-simple section. Check G-tube upper edge and connector rotation; no automatic height change performed.')
    origin=hits[0];site=(origin,tan,ins);samples=[]
    for dz in (low,(low+high)/2.0,0,high):
        for u in (-width/2.0,0,width/2.0):
            samples.append(inner_v(B,inner,site,u,dz,is_shell))
    lo,hi=min(samples),max(samples)
    if hi-lo>25: raise ValueError('Wall taper is too steep for this interface. Check the requested seam and connector rotation; height was not changed automatically.')
    return site,lo,hi

def rooted_prism(B,probe,site,profile,width,is_shell,wall):
    # One continuous boundary for the wall root AND the projecting arm.
    # None marks the curved wall attachment. No local Boolean union is used.
    origin,tan,ins=site;nu=max(6,int(math.ceil(width/1.2)));n=len(profile)
    rings=[];verts=[]
    for j in range(nu+1):
        u=-width/2.0+width*j/nu;actual=[]
        for v,z in profile:
            if v is None:v=inner_v(B,probe,site,u,z,is_shell)-min(1.3,wall*.35)
            actual.append((v,z));verts.append(vadd(origin,vadd(vmul(tan,u),vadd(vmul(ins,v),(0,0,z)))))
        rings.append(actual)
    faces=[]
    for a,b,c in triangulate(rings[0]):faces.append((a,c,b))
    offset=nu*n
    for a,b,c in triangulate(rings[-1]):faces.append((offset+a,offset+b,offset+c))
    for j in range(nu):
        for i in range(n):
            k=(i+1)%n;a=j*n+i;b=j*n+k;c=(j+1)*n+k;d=(j+1)*n+i
            faces.extend([(a,b,c),(a,c,d)])
    m=B.mesh(verts,faces);B.check(m,'integrated curved-wall root')
    return m

def latch(B,probe,site,lo,hi,P):
    gap=P['gap'];eng=P['engagement'];t=P['arm_t'];w=P['arm_w'];length=P['arm_len']
    a=hi+1.2;head_bottom=3.15;root_top=head_bottom-length;root_bottom=root_top-3.0
    h=gap+eng;tip=6.6
    # A broad root bridge and two curved transitions reduce the abrupt step.
    profile=[(None,root_bottom),(a+t+1.4,root_bottom),(a+t+1.4,root_top-1.0)]
    for i in range(1,7):
        ang=(math.pi/2)*i/6
        profile.append((a+t+1.4*(1-math.sin(ang)),root_top-1.0+1.4*(1-math.cos(ang))))
    profile += [(a+t,head_bottom),(a+t+h,head_bottom),(a+t+h,4.15),(a+t,tip),(a,tip),(a,root_top+.4)]
    for i in range(1,7):
        ang=(math.pi/2)*i/6
        profile.append((a-1.4*(1-math.cos(ang)),root_top+.4-1.4*math.sin(ang)))
    profile.append((None,root_top-1.0))
    # Sample the curved root's vertical back face rather than flattening it.
    for i in range(1,3):profile.append((None,root_top-1.0-(root_top-1.0-root_bottom)*i/3.0))
    male=rooted_prism(B,probe,site,profile,w,P['is_shell'],P['wall'])
    # Receiver: open-bottom slot, insertion lead-in, positive hook window.
    end=a+t+h+2.8
    block=bridge(B,probe,site,w+2*(gap+2.4),.25,9.0,end,P['is_shell'],P['wall'])
    slot_profile=[(a-.7,-.4),(a+t+h+.5,-.4),(a+t+gap,1.7),(a+t+gap,3.0),
                  (end+1,3.0),(end+1,7.8),(a-.7,7.8)]
    slot=prism(B,site,slot_profile,w+2*gap)
    female=B.difference(block,slot,'clip receiver slot')
    return male,female,{'site':site,'lo':lo,'hi':hi,'a':a,'root_bottom':root_bottom,'width':w+2*(gap+2.4),'end':end}

def guide(B,probe,site,lo,hi,P):
    w=12.0;t=2.6;g=P['gap'];a=hi+1.0;length=P['guide_len'];ch=.8
    profile=[(None,-5.2),(a+t,-5.2),(a+t,length-ch),(a+t-ch,length),(a+ch,length),(a,length-ch),(a,-1.1),(None,-1.1),(None,-2.45),(None,-3.8)]
    male=rooted_prism(B,probe,site,profile,w,P['is_shell'],P['wall'])
    block=bridge(B,probe,site,w+2*(g+2.2),.25,length+1.8,a+t+g+2.2,P['is_shell'],P['wall'])
    slot=rect(B,site,w+2*g,a-g,a+t+g,-.4,length+.6)
    female=B.difference(block,slot,'guide socket')
    return male,female


import numpy as np
import manifold3d as md
import time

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

def build_seam(B,shell,P,mode):
    bounds=B.bounds(shell);height=bounds[1][2]-bounds[0][2]
    if not 100<=height<=700:raise ValueError('Torso must be upright World +Z, height 100-700 mm. Check units.')
    if not .20<=P['gap']<=.60:raise ValueError('Fit Gap must be 0.20-0.60 mm per side.')
    if not .25<=P['engagement']<=.65:raise ValueError('Hook undercut must be 0.25-0.65 mm.')
    if not 1.3<=P['arm_t']<=2 or not 18<=P['arm_len']<=26:raise ValueError('Clip dimensions outside supported range.')
    z=float(P['seam_z'])
    if not bounds[0][2]+P['arm_len']+8 <= z <= bounds[1][2]-12:
        raise ValueError('Requested seam is too close to torso ends for the unchanged R2 FIX1 connectors.')
    angle=P['angle']
    males=[];females=[];data=None
    # TEST mode only builds one local interface and crops BEFORE body union.
    for deg in ((225,) if mode==1 else (225,315,45,135)):
        site,lo,hi=make_site(B,shell,bounds,z,math.radians(deg+angle),P['arm_w']+2*(P['gap']+2.4),-P['arm_len']-1,10,4,True)
        m,f,d=latch(B,shell,site,lo,hi,P)
        males.append(m);females.append(f)
        if data is None:data=d
    cw=data['width']+10
    crop=rect(B,data['site'],cw,data['lo']-7,data['end']+3,data['root_bottom']-4,12)
    working=B.intersect(shell,crop,'local shell crop') if mode==1 else shell
    upper,lower=working.split_by_plane((0,0,1),z)
    B.check(upper,'upper split',True);B.check(lower,'lower split',True)
    if mode==2 and P['guides']:
        for deg in (12,102,192,282):
            site,lo,hi=make_site(B,shell,bounds,z,math.radians(deg+angle),18,-5.2,P['guide_len']+2,4,True)
            m,f=guide(B,shell,site,lo,hi,P)
            males.append(m);females.append(f)
    lower=B.union([lower]+males,'lower connectors')
    upper=B.union([upper]+females,'upper receivers')
    B.check(upper,'FINAL UPPER',True);B.check(lower,'FINAL LOWER',True)
    overlap=B.overlap(upper,lower)
    if overlap>.01:raise ValueError('Assembled material overlap %.6f mm3; outputs blocked.'%overlap)
    # At the final position, the undeformed hook shoulder blocks axial lift.
    pull=B.overlap(upper.translate((0,0,1.0)),lower)
    if pull<.01:raise ValueError('Hook retention check failed at 1 mm axial lift.')
    if mode==2:
        test_upper=B.intersect(upper,crop,'TEST UPPER')
        test_lower=B.intersect(lower,crop,'TEST LOWER')
    else:test_upper,test_lower=upper,lower
    if B.overlap(test_upper,test_lower)>.01:raise ValueError('Test coupon interference.')
    elapsed=time.monotonic()-B.started
    report=('PASS | SEAM ONLY R2 | %s\n'
            'Existing holes and wall retained; no new bores, offset or global remesh.\n'
            'Split Z %.3f mm | %d snap(s), %d guide(s).\n'
            'Slot gap %.2f mm per side | hook undercut %.2f mm.\n'
            'Closed oriented manifold solids; one connected body per part.\n'
            'Assembly overlap %.6f mm3; overlap at 1 mm axial lift %.3f mm3.\n'
            'Geometry time %.2f s on THIS computer (not a runtime guarantee).\n'
            'Print TEST pair first. Flexure, fit and durability remain untested.\n'
            'Full outputs are released only in MODE 2.')%(
                'LOCAL TEST' if mode==1 else 'FULL BODY',z,1 if mode==1 else 4,
                4 if mode==2 and P['guides'] else 0,P['gap'],P['engagement'],overlap,pull,elapsed)
    report+='\n'+B.input_cleanup_note
    return (None,None,test_upper,test_lower,report) if mode==1 else (upper,lower,test_upper,test_lower,report)



def resolve_waist_height(bounds, upper_edge_xyz, offset=25.0):
    xyz=tuple(float(v) for v in upper_edge_xyz)
    if len(xyz)!=3 or not all(math.isfinite(v) for v in xyz):
        raise ValueError('G-tube upper edge must be one finite 3D point.')
    offset=float(offset)
    if not math.isfinite(offset) or not 10.0<=offset<=50.0:
        raise ValueError('Seam offset must be 10-50 mm; requested default is 25 mm.')
    if any(xyz[i]<bounds[0][i]-2 or xyz[i]>bounds[1][i]+2 for i in range(3)):
        raise ValueError('G-tube reference is outside this torso bounds. Select the upper edge on the CURRENT mesh, not a point from a translated model.')
    z=xyz[2]+offset
    if not bounds[0][2]<z<bounds[1][2]:
        raise ValueError('G-tube upper edge + offset is outside the torso height.')
    ratio=(z-bounds[0][2])/(bounds[1][2]-bounds[0][2])
    return z,ratio

"""Split ONLY the V4 upper, preserving its waist receivers and all of lower.
Local +Z is world +Y: original R2 hooks connect front male to back female.
"""
def split_upper_three(B,upper,lower,waist_z,P,ratio=.5):
    if not .35<=ratio<=.65:raise ValueError('Upper side split ratio must be .35-.65.')
    world_bounds=B.bounds(upper)
    split_y=world_bounds[0][1]+ratio*(world_bounds[1][1]-world_bounds[0][1])
    # Right-handed rigid transform: world (X,Y,Z) -> local (X,-Z,Y).
    to_local=((1,0,0,0),(0,0,-1,0),(0,1,0,0))
    to_world=((1,0,0,0),(0,0,1,0),(0,-1,0,0))
    probe=upper.transform(to_local)
    back,front=probe.split_by_plane((0,0,1),split_y)
    B.check(front,'upper front split',True);B.check(back,'upper back split',True)
    bounds=B.bounds(probe)
    height=world_bounds[1][2]-waist_z
    preferred=(waist_z+max(40.,height*.22),waist_z+height*.40)
    males=[];females=[];records=[]
    def side_site(side,world_z,width,low,high):
        center=((bounds[0][0]+bounds[1][0])/2,-world_z,split_y)
        r=(float(side),0.,0.);tan=(0.,float(side),0.);inside=(-float(side),0.,0.)
        hits=B.hits(probe,center,vadd(center,vmul(r,500)))
        if len(hits)!=2:raise ValueError('Upper side split is not a simple hollow section at Z %.2f.'%world_z)
        site=(hits[0],tan,inside)
        values=[inner_v(B,probe,site,u,z,True) for z in (low,0,high) for u in (-width/2,0,width/2)]
        if max(values)-min(values)>25:raise ValueError('Upper side curvature is too steep for this R2 root.')
        return site,min(values),max(values)
    # Search nearby side-wall patches, preserving the requested cut planes.
    # This avoids the arm opening/thin shell when the waist slider moves.
    offsets=(0,-4,4,-8,8,-12,12,-16,16,-20,20,-24,24)
    pairs=sorted(((preferred[0]+a,preferred[1]+b,a*a+b*b) for a in offsets for b in offsets),key=lambda x:x[2])
    levels=None
    for z1,z2,_ in pairs:
        if z1<waist_z+35 or z2-z1<36 or z2>world_bounds[1][2]-40:continue
        try:
            for side in (-1,1):
                for z in (z1,z2):side_site(side,z,P['arm_w']+2*(P['gap']+2.4),-P['arm_len']-1,10)
                if P['guides']:side_site(side,(z1+z2)/2,18,-5.2,P['guide_len']+2)
        except ValueError:continue
        levels=(z1,z2);break
    if levels is None:raise ValueError('No safe pair of side-wall patches fits the existing R2 clips. Cut planes were not moved; review side ratio or model.')
    for side in (-1,1):
        for level in levels:
            site,lo,hi=side_site(side,level,P['arm_w']+2*(P['gap']+2.4),-P['arm_len']-1,10)
            m,f,data=latch(B,probe,site,lo,hi,P)
            males.append(m);females.append(f)
            records.append(dict(side=side,world_z=level,kind='snap'))
        if P['guides']:
            level=(levels[0]+levels[1])/2
            site,lo,hi=side_site(side,level,18,-5.2,P['guide_len']+2)
            m,f=guide(B,probe,site,lo,hi,P);males.append(m);females.append(f)
            records.append(dict(side=side,world_z=level,kind='guide'))
    front=B.union([front]+males,'upper FRONT side connectors')
    back=B.union([back]+females,'upper BACK side receivers')
    if B.overlap(front,back)>.01:raise ValueError('Upper front/back final interference.')
    side_hold=B.overlap(back.translate((0,0,1)),front)
    if side_hold<.01:raise ValueError('Upper front/back retention check failed.')
    front=front.transform(to_world);back=back.transform(to_world)
    # New side features must remain clear of the untouched lower/waist.
    for label,obj in [('front',front),('back',back)]:
        B.check(obj,'FINAL UPPER '+label,True)
        if B.overlap(obj,lower)>.01:raise ValueError('New side connector interferes with lower torso.')
    waist_hold=B.overlap(front.translate((0,0,1)),lower)+B.overlap(back.translate((0,0,1)),lower)
    if waist_hold<.01:raise ValueError('Existing waist retention lost after upper split.')
    return front,back,lower,dict(split_y_mm=split_y,levels_z_mm=levels,connectors=records,
        upper_retention_overlap_at_1mm_mm3=side_hold,waist_retention_overlap_at_1mm_mm3=waist_hold)

import Rhino
import Rhino.Geometry as rg
import rhinoscriptsyntax as rs
import scriptcontext as sc
import hashlib,json

def readmesh(value):
    value=getattr(value,'Value',value)
    mesh=value if isinstance(value,rg.Mesh) else rs.coercemesh(value)
    if mesh is None:raise ValueError('Missing upstream mesh; use MODE=2.')
    v=np.array([(p.X,p.Y,p.Z) for p in mesh.Vertices],dtype=float)
    f=[]
    for q in mesh.Faces:
        f.append((q.A,q.B,q.C))
        if q.IsQuad:f.append((q.A,q.C,q.D))
    return mesh,v,np.asarray(f,dtype=np.uint64)

def outputmesh(solid):
    raw=solid.to_mesh64();m=rg.Mesh();m.Vertices.UseDoublePrecisionVertices=True
    for p in np.asarray(raw.vert_properties)[:,:3]:m.Vertices.Add(rg.Point3d(float(p[0]),float(p[1]),float(p[2])))
    for a,b,c in np.asarray(raw.tri_verts):m.Faces.AddFace(int(a),int(b),int(c))
    m.Normals.ComputeNormals();m.Compact()
    if not m.IsValid or not m.IsClosed or not m.IsOriented:raise ValueError('Side-split Rhino mesh validation failed.')
    return m

UpperFront=UpperBack=Lower=None
Report='3 PIECES | RUN=0 or waiting for FULL V4 meshes. Use MODE=2.'
try:
    if int(Run or 0)==1 and UpperTorso is not None and LowerTorso is not None:
        um,uv,uf=readmesh(UpperTorso);lm,lv,lf=readmesh(LowerTorso)
        ratio=.5 if SideRatio is None else float(SideRatio)
        P=dict(wall=4.,is_shell=True,gap=float(FitGap),engagement=float(HookEngagement),arm_t=float(ArmThickness),
               arm_w=10.,arm_len=float(ArmLength),guide_len=float(GuideLength),guides=bool(int(UseGuides)))
        # The original waist mating plane is the lowest upper shell Z.
        waist_z=float(uv[:,2].min())
        tp=getattr(TrachPoint,'Value',TrachPoint)
        tp=tp if isinstance(tp,rg.Point3d) else rs.coerce3dpoint(tp)
        y=float(uv[:,1].min()+ratio*(uv[:,1].max()-uv[:,1].min()))
        if tp is None or y<float(tp.Y)+8:
            raise ValueError('Side split is too far forward; keep the trach opening fully in the FRONT piece. Increase Side Ratio.')
        signature=hashlib.sha256(uv.tobytes()+uf.tobytes()+lv.tobytes()+lf.tobytes()+json.dumps([P,ratio,waist_z]).encode()).hexdigest()
        key='TrachPal_Torso_V4_3Pieces_'+str(ghenv.Component.InstanceGuid)
        cached=sc.sticky.get(key)
        if cached and cached[0]==signature:
            UpperFront,UpperBack,Lower,Report=cached[1];Report+='\nCached side split.'
        else:
            B=SeamBackend(45);u=B.input(uv,uf);l=B.input(lv,lf)
            f,b,_,info=split_upper_three(B,u,l,waist_z,P,ratio)
            UpperFront=outputmesh(f);UpperBack=outputmesh(b)
            Lower=lm # Exact upstream Rhino mesh passthrough; no lower geometry rebuilt.
            Report=('PASS | TORSO V4 THREE PIECES\n'
                    'Upper front + upper back + original lower. Side plane Y %.3f mm.\n'
                    '4 original-style R2 side snaps + %d side guides; roots resampled on actual wall.\n'
                    'First push FRONT/BACK together along Y; then press assembled upper onto lower along Z.\n'
                    'Lower is the unchanged upstream V4 mesh; waist connectors retained.\n'
                    'Assembled pairs do not overlap. Upper/lower retention checks passed.\n'
                    'No external release button added; physical fit and repeated removal untested.')%(info['split_y_mm'],2 if P['guides'] else 0)
            sc.sticky[key]=(signature,(UpperFront,UpperBack,Lower,Report))
        print(Report)
except Exception as e:
    UpperFront=UpperBack=Lower=None
    Report='3 PIECES STOP - '+str(e);print(Report)
    import Grasshopper as gh
    ghenv.Component.AddRuntimeMessage(gh.Kernel.GH_RuntimeMessageLevel.Error,Report)
