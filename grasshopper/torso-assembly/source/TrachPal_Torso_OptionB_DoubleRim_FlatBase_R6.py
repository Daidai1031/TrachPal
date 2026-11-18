#requirements: numpy, manifold3d==3.5.5

import math

# Geometry is regenerated from the selected torso, never loaded from baked meshes.
# Units: mm. Upright torso: World Z. Source is a closed hollow shell by default;
# Source must already have its final wall and openings.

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
    if len(hh)!=expected: raise ValueError('Connector sampling found %d crossings; expected %d. Move Split Ratio or check Input Is Hollow.'%(len(hh),expected))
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
    if len(hits)!=(2 if is_shell else 1): raise ValueError('Split section is not a simple torso cross-section. Move Split Ratio away from arms, base or neck; check Input Is Hollow.')
    origin=hits[0];site=(origin,tan,ins);samples=[]
    for dz in (low,(low+high)/2.0,0,high):
        for u in (-width/2.0,0,width/2.0):
            samples.append(inner_v(B,inner,site,u,dz,is_shell))
    lo,hi=min(samples),max(samples)
    if hi-lo>25: raise ValueError('Wall taper is too steep for this interface. Move Split Ratio.')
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


import numpy as np
import manifold3d as md
import time

class SeamBackend:
    """All construction and validation use the same backend in tests and Rhino."""
    def __init__(self, budget=45):
        self.started=time.monotonic()
        self.budget=budget
        self.input_cleanup_note='Input cleanup: not run.'
        self.numeric_fragments=0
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
            result=self.clean_boolean(result+m,label)
            self.check(result,label+' %d'%i,connected=True)
            new=result.volume()
            if not old+.001<new<old+added-.001:
                raise ValueError(label+' %d must overlap its wall root and add material.'%i)
        return result
    def difference(self,a,b,label):
        r=self.clean_boolean(a-b,label);self.check(r,label,connected=True);return r
    def intersect(self,a,b,label):
        r=self.clean_boolean(a^b,label);self.check(r,label,connected=True);return r
    def clean_boolean(self,m,label):
        # Curved wall / planar ring intersections can produce an isolated
        # microscopic INVERTED fragment. Never drop any positive-volume body.
        # Remove only negative-volume numerical fragments bounded in BOTH volume
        # (<0.0001 mm3) and extent (<0.2 mm), then revalidate the retained solid.
        if m.status()!=md.Error.NoError:return m
        pieces=m.decompose()
        if len(pieces)<2:return m
        keep=[];removed=0
        for piece in pieces:
            volume=piece.volume();bounds=piece.bounding_box()
            extent=max(bounds[i+3]-bounds[i] for i in range(3))
            if -0.0001<volume<=0 and extent<.2:removed+=1
            else:keep.append(piece)
        if removed and len(keep)==1:
            self.numeric_fragments+=removed
            result=keep[0].as_original()
            if result.status()!=md.Error.NoError:raise ValueError(label+' failed numerical fragment cleanup.')
            return result
        return m
    def overlap(self,a,b):
        self.checkpoint();r=a^b
        if r.status()!=md.Error.NoError:raise ValueError('Assembly interference check failed.')
        volume=r.volume()
        if volume<-.000001:raise ValueError('Interference check returned an inconsistent negative volume; outputs blocked.')
        return max(0.0,volume)


def radial_tool(B,site,radius,v0,v1,z,sides=64,hex_af=None):
    origin,tan,ins=site
    # Local extrusion axis is inward. Hex flats are measured in tangent/Z plane.
    sides=6 if hex_af is not None else sides
    radius=hex_af/math.sqrt(3) if hex_af is not None else radius
    verts=[]
    for v in (v0,v1):
        for j in range(sides):
            a=2*math.pi*j/sides
            verts.append(vadd(origin,vadd(vmul(ins,v),vadd(vmul(tan,radius*math.cos(a)),(0,0,z+radius*math.sin(a))))))
    faces=[]
    for j in range(sides):
        k=(j+1)%sides;faces.extend([(j,k,k+sides),(j,k+sides,j+sides)])
    for j in range(1,sides-1):faces.extend([(0,j+1,j),(sides,sides+j,sides+j+1)])
    return B.mesh(verts,faces)

def swept_slot(B,site,width,v0,v1,z0,z1,slide):
    # Convex XY sweep of a rectangle along global -Y. Not a stepped union.
    o,tan,ins=site
    points=[]
    for dy in (0,-slide):
        for u in (-width/2,width/2):
            for v in (v0,v1):
                p=vadd(o,vadd(vmul(tan,u),vmul(ins,v)))
                points.append((p[0],p[1]+dy))
    points=sorted(set(points))
    def turn(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    low=[];high=[]
    for p in points:
        while len(low)>1 and turn(low[-2],low[-1],p)<=0:low.pop()
        low.append(p)
    for p in reversed(points):
        while len(high)>1 and turn(high[-2],high[-1],p)<=0:high.pop()
        high.append(p)
    hull=low[:-1]+high[:-1];n=len(hull)
    verts=[(x,y,o[2]+z) for z in (z0,z1) for x,y in hull]
    faces=[]
    for i in range(1,n-1):faces.extend([(0,i+1,i),(n,n+i,n+i+1)])
    for i in range(n):
        j=(i+1)%n;faces.extend([(i,j,j+n),(i,j+n,i+n)])
    return B.mesh(verts,faces)

def section_loops(shell,z):
    polygons=shell.slice(z).to_polygons()
    if len(polygons)!=2:
        raise ValueError('Seam band must have one outer contour and one cavity. Move seam away from openings/arms.')
    areas=[abs(np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])) for p in polygons]
    outer=polygons[int(np.argmax(areas))];inner=polygons[int(np.argmin(areas))]
    return md.CrossSection([outer],md.FillRule.EvenOdd),md.CrossSection([inner],md.FillRule.EvenOdd)

def sweep_cs(section,travel):
    # Exact polygon sweep by a short XY segment, including nonconvex contours.
    items=[section,section.translate((0,-travel))]
    for poly in section.to_polygons():
        for i,a in enumerate(poly):
            b=poly[(i+1)%len(poly)]
            if abs(b[0]-a[0])<1e-12:continue
            q=np.array([a,b,b+(0,-travel),a+(0,-travel)])
            items.append(md.CrossSection([q],md.FillRule.EvenOdd))
    return md.CrossSection.batch_boolean(items,md.OpType.Add)

def shallow_rings(B,shell,z,P):
    h=P['ring_h'];gap=P['gap'];thick=P['ring_t']
    slices=[section_loops(shell,z+dz) for dz in (-3,-1,0,1,2,3,h,h+.8)]
    cavity=slices[0][1];cavity_union=cavity;outer_limit=slices[0][0]
    for outside,inside in slices[1:]:
        cavity=cavity^inside;cavity_union=cavity_union+inside;outer_limit=outer_limit^outside
    collar_out=cavity.offset(-gap,circular_segments=32)
    collar_in=collar_out.offset(-thick,circular_segments=32)
    ring_cs=collar_out-collar_in
    if ring_cs.is_empty():raise ValueError('Ring offset failed; try another seam height.')
    # Root overlaps only the inner part of the original shell; source outer skin
    # is never globally offset. Limit its footprint to the sampled outer envelope.
    root_cs=((cavity_union.offset(1.1,circular_segments=32)^outer_limit)-collar_in)
    # Upper footprints all sit at seam Z. Recess only the internal lower roots
    # 0.20 mm, so those footprints cannot bottom out before the shell seam seats.
    root=root_cs.extrude(2.8).translate((0,0,z-3.))
    # A modest inward taper gives a lead-in, without a long flexible collar.
    bounds=B.bounds(shell);cx=(bounds[0][0]+bounds[1][0])/2;cy=(bounds[0][1]+bounds[1][1])/2
    radius=max(bounds[1][0]-bounds[0][0],bounds[1][1]-bounds[0][1])/2
    taper=max(.985,1.-.35/radius)
    ring=ring_cs.translate((-cx,-cy)).extrude(h+.55,scale_top=(taper,taper)).translate((cx,cy,z-.55))
    male=B.union([root,ring],'shallow continuous inner lap ring')
    # Complementary receiving rim follows the same ring, with short-travel
    # clearance. Its outer outline is bounded by the original torso envelope.
    clearance=sweep_cs(collar_out.offset(gap,circular_segments=32),P['travel'])
    receiver_cs=(cavity_union.offset(1.1,circular_segments=32)^outer_limit)-clearance
    receiver=receiver_cs.extrude(h+.8).translate((0,0,z))
    # The lower ring tapers inward toward its tip. Reserve extra clearance on
    # its INNER face as well as the full short sliding sweep before adding the
    # new upper inner rail; otherwise a second rail could bind the tapered tip.
    collar_band=collar_out.offset(gap,circular_segments=32)-collar_in.offset(-(gap+.45),circular_segments=32)
    swept_band=sweep_cs(collar_band,P['travel'])
    tool=swept_band.extrude(h+.5).translate((0,0,z-.001))
    contours=swept_band.to_polygons()
    if len(contours)!=2:raise ValueError('The inner receiving-ring channel is not a simple loop. Move seam height.')
    areas=[abs(np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])) for p in contours]
    free_inner=md.CrossSection([contours[int(np.argmin(areas))]],md.FillRule.EvenOdd)
    rail_inner=free_inner.offset(-P['inner_rail_t'],circular_segments=32)
    inner_rail_cs=free_inner-rail_inner
    if inner_rail_cs.is_empty():raise ValueError('Upper inner-rail offset failed.')
    inner_rail=inner_rail_cs.extrude(h+2.1).translate((0,0,z))
    # A short roof joins the outer rim to the added inner rail. The channel is
    # open at the shared bed plane, with 0.5 mm clearance above the lower ring.
    cap_limit=outer_limit^section_loops(shell,z+h+2.4)[0]
    cap_cs=(cavity_union.offset(1.1,circular_segments=32)^cap_limit)-rail_inner
    cap=cap_cs.extrude(1.6).translate((0,0,z+h+.5))
    receiver=B.union([receiver,cap,inner_rail],'upper outer rim + roof + new inner rail')
    return male,receiver,tool

def z_pin(B,site,vcenter,diameter,z0,z1,top_diameter=None):
    o,tan,ins=site
    p=vadd(o,vmul(ins,vcenter))
    obj=md.Manifold.cylinder(z1-z0,diameter/2.,(diameter if top_diameter is None else top_diameter)/2.,64)
    return obj.translate((p[0],p[1],p[2]+z0))

def locating_station(B,shell,site,lo,hi,P,index):
    center=hi+4.0;width=7.4;end=center+3.5
    base=bridge(B,shell,site,width,-3.,-.20,end,True,4.)
    # Pin root sits within the mounting pad. Visible pin is only 3 mm high.
    shank=z_pin(B,site,center,P['pin_d'],-.5,2.)
    tip=z_pin(B,site,center,P['pin_d'],1.8,P['pin_h'],P['pin_d']-.8)
    male=B.union([base,shank,tip],'short locating pin %d'%index)
    # All female structures begin on EXACTLY the upper shell's cut plane.
    female=bridge(B,shell,site,width,0.,P['ring_h']+2.5,end,True,4.)
    # All holes need a small travel allowance for B's rigid front shoulders.
    # The first end seat is the primary datum; the second has extra transverse
    # relief. Remaining pins are deliberately looser guides.
    radial=P['pin_d']/2+(.20 if index in (0,1) else .35)
    o,tan,ins=site;p=vadd(o,vmul(ins,center))
    cs=md.CrossSection.circle(radial,64).translate((p[0],p[1]))
    if index==1:
        cs=cs+cs.translate((tan[0]*.45,tan[1]*.45))+cs.translate((-tan[0]*.45,-tan[1]*.45))
    slot=sweep_cs(cs,P['travel']).extrude(P['pin_h']+.7).translate((0,0,o[2]-.1))
    female=B.difference(female,slot,'short pin guide slot %d'%index)
    # Conical/gabled blind-hole roof in place of a flat disk ceiling. The cone
    # is swept over the full guide travel; no mating pin dimensions are enlarged.
    roof_z=P['pin_h']+.5
    cone=md.Manifold.cylinder(radial,radial,0,64).translate((p[0],p[1],o[2]+roof_z))
    cones=[cone,cone.translate((0,-P['travel'],0))]
    if index==1:
        for side in (-1,1):
            delta=(tan[0]*.45*side,tan[1]*.45*side,0)
            cones.extend([cone.translate(delta),cone.translate(delta).translate((0,-P['travel'],0))])
    roof=md.Manifold.batch_hull(cones)
    female=B.difference(female,roof,'sloping pin socket roof %d'%index)
    return male,female,[slot,roof]

def mini_front_stop(B,shell,site,lo,hi,P):
    g=P['gap'];travel=P['travel'];a=hi+2.5;t=3.5;w=5.5
    stem_profile=[(None,-3),(a+t,-3),(a+t,3.7),(a,3.7),
                  (a,-.6),(None,-.6),(None,-1.5),(None,-2.3)]
    stem=rooted_prism(B,shell,site,stem_profile,w,True,4.)
    head=rect(B,site,8.,a-.8,a+t+.8,2.,4.5)
    male=B.union([stem,head],'mini rigid front shoulder')
    width=8+2*travel+4;end=a+t+travel+3
    # Head-track roof uses two slopes; retain >=1.4 mm material above its ridge.
    roof_start=4.5+g-.1
    half_span=(t+1.6+2*g)/2
    roof_peak=roof_start+half_span
    block=bridge(B,shell,site,width,0.,max(P['ring_h']+2.5,roof_peak+1.4),end,True,4.)
    throat=swept_slot(B,site,w+2*g,a-g,a+t+g,-.4,2.+g,travel)
    head_run=swept_slot(B,site,8+2*g,a-.8-g,a+t+.8+g,2.-g,4.5+g,travel)
    entry=rect(B,site,8+2*g,a-.8-g,a+t+.8+g,-.4,4.5+g).translate((0,-travel,0))
    female=B.difference(block,throat,'mini shoulder throat')
    female=B.difference(female,head_run,'mini shoulder head path')
    female=B.difference(female,entry,'mini shoulder entry')
    gable=prism(B,site,[(a-.8-g,roof_start),(a+t+.8+g,roof_start),
                       (a+t/2,roof_peak)],8+2*g)
    roof=md.Manifold.batch_hull([gable,gable.translate((0,-travel,0))])
    female=B.difference(female,roof,'sloped rigid shoulder track roof')
    return male,female,dict(site=site,width=width,end=end,lo=lo,tools=[throat,head_run,entry,roof])

def compact_rear(B,shell,site,lo,hi,P):
    a=hi+1.0;t=6.0;w=11.;h=7.;g=P['gap'];end=a+t+P['travel']+2.
    profile=[(None,-4.),(a+t,-4.),(a+t,h-.7),(a+t-.7,h),(a+.7,h),
             (a,h-.7),(a,-1.),(None,-1.),(None,-2.),(None,-3.)]
    male=rooted_prism(B,shell,site,profile,w,True,4.)
    block=bridge(B,shell,site,w+2*(g+1.7),0.,h+1.,end,True,4.)
    socket=swept_slot(B,site,w+2*g,a-g,a+t+g,-.4,h+.5,P['travel'])
    female=B.difference(block,socket,'compact rear socket')
    zc=3.5
    round_bore=radial_tool(B,site,P['bore']/2,lo-25,end+2,zc)
    # Teardrop crown on the horizontal screw bore. The circular M3 clearance
    # remains; only the non-contact top of the hole is opened into two slopes.
    o,tan,ins=site;v0=lo-25;v1=end+2
    crown_site=(vadd(o,vmul(ins,(v0+v1)/2)),ins,vmul(tan,-1))
    radius=P['bore']/2
    q=radius/math.sqrt(2)
    crown=prism(B,crown_site,[(-q,zc+q),(q,zc+q),(0,zc+2*q)],v1-v0)
    bore=B.union([round_bore,crown],'rear bore teardrop crown')
    nut_start=a+t-P['nut_depth']
    nut=radial_tool(B,site,0,nut_start,a+t+1,zc,hex_af=P['nut_af'])
    male=B.difference(male,bore,'rear screw through bore')
    male=B.difference(male,nut,'rear hex nut pocket')
    female=B.difference(female,bore,'rear receiving screw bore')
    o,tan,ins=site;c=vadd(o,(0,0,zc))
    hits=B.hits(shell,vadd(c,vmul(ins,-30)),vadd(c,vmul(ins,40)))
    if len(hits)!=2:raise ValueError('Rear screw crosses an opening; move seam height.')
    outside=dot(vadd(hits[0],vmul(o,-1)),ins)
    head=radial_tool(B,site,3.4,outside-2,outside+.8,zc)
    minimum=nut_start+2.4-outside-.8
    length=next((n for n in (8,10,12,14,16,18,20,25,30) if n>=minimum+1),None)
    if length is None:raise ValueError('Rear boss lies too far from skin; move seam height.')
    return male,female,dict(bore=bore,head=head,length=length,tools=[socket,bore])

def build_compact_b(B,shell,P,mode):
    bounds=B.bounds(shell);height=bounds[1][2]-bounds[0][2]
    if not 100<=height<=700:raise ValueError('Upright World +Z torso required, height 100-700 mm. Front -Y, back +Y.')
    if not .25<=P['ratio']<=.70 or not .2<=P['gap']<=.5:raise ValueError('Seam ratio 0.25-0.70, per-side gap 0.20-0.50 mm.')
    if not 1.2<=P['travel']<=2:raise ValueError('B assembly travel must be 1.2-2.0 mm.')
    if not 4<=P['ring_h']<=5 or not 1.6<=P['ring_t']<=2.2:raise ValueError('Ring height 4-5 mm; thickness 1.6-2.2 mm.')
    if not 1.2<=P['inner_rail_t']<=2.:raise ValueError('Upper inner rail wall must be 1.2-2.0 mm.')
    z=bounds[0][2]+height*P['ratio'];lower_ring,upper_ring,ring_clearance=shallow_rings(B,shell,z,P)
    upper,lower=shell.split_by_plane((0,0,1),z)
    lower=B.union([lower,lower_ring],'lower inner ring')
    upper=B.union([upper,upper_ring],'upper receiving ring')
    upper=B.difference(upper,ring_clearance,'ring short-travel clearance')
    all_socket_tools=[]
    # Front 3, side 2, back 1 (offset from rear screw).
    for index,deg in enumerate((270,225,315,0,180,110)):
        site,lo,hi=make_site(B,shell,bounds,z,math.radians(deg+P['angle']),8,-3,5,4,True)
        male,female,tools=locating_station(B,shell,site,lo,hi,P,index)
        all_socket_tools.extend(tools)
        lower=B.union([lower,male],'lower locating pin %d'%index)
        upper=B.union([upper,female],'upper pin receiving pad %d'%index)
    front=[]
    for deg in (245,295):
        site,lo,hi=make_site(B,shell,bounds,z,math.radians(deg+P['angle']),15,-3,5.5,4,True)
        male,female,d=mini_front_stop(B,shell,site,lo,hi,P)
        lower=B.union([lower,male],'small front shoulder')
        upper=B.union([upper,female],'small front receiving shoulder')
        front.append(d)
        all_socket_tools.extend(d['tools'])
    site,lo,hi=make_site(B,shell,bounds,z,math.radians(90+P['angle']),15,-4,8,4,True)
    male,female,rear=compact_rear(B,shell,site,lo,hi,P)
    lower=B.union([lower,male],'lower compact rear screw boss')
    upper=B.union([upper,female],'upper compact rear boss')
    upper=B.difference(upper,rear['bore'],'rear-only body screw bore')
    upper=B.difference(upper,rear['head'],'rear-only head seat')
    all_socket_tools.extend(rear['tools'])
    # Clear the same pin/shoulder/rear pockets through the NEW inner rail and
    # channel roof, rather than letting a continuous rail refill those pockets.
    for i,tool in enumerate(all_socket_tools):
        upper=B.difference(upper,tool,'inner rail mating-pocket clearance %d'%(i+1))
    # The collar passes below the small socket roofs. Re-clear its swept band
    # after adding those roofs, so their wall roots cannot block the collar.
    upper=B.difference(upper,ring_clearance,'continuous ring path below socket roofs')
    # Final trim guarantees no receiver vertex projects below the bed plane,
    # including microscopic Boolean intersections at the original cut.
    upper=upper.split_by_plane((0,0,1),z)[0]
    B.check(upper,'FINAL UPPER',True);B.check(lower,'FINAL LOWER',True)
    overlap=B.overlap(upper,lower)
    if overlap>.01:raise ValueError('Final halves overlap %.5f mm3. No outputs released.'%overlap)
    # Check a grid of actual rigid insertion/slide positions.
    for lift in (8.,5.,3.,1.,0.):
        amount=B.overlap(upper.translate((0,P['travel'],lift)),lower)
        if amount>.01:raise ValueError('B lowering path interference %.4f mm3 at lift %.1f mm.'%(amount,lift))
    for dy in np.linspace(0,P['travel'],9):
        amount=B.overlap(upper.translate((0,float(dy),0)),lower)
        if amount>.01:raise ValueError('B short-slide interference %.4f mm3 at offset %.2f mm.'%(amount,dy))
    retention=B.overlap(upper.translate((0,0,.8)),lower)
    if retention<.05:raise ValueError('Small front shoulders did not retain the upper half in the lift check.')
    # A real front section includes both a locating pin and the adjacent shoulder.
    d=front[0]
    crop=rect(B,d['site'],34,d['lo']-9,d['end']+4,-8,11)
    tu=B.intersect(upper,crop,'FRONT TEST UPPER');tl=B.intersect(lower,crop,'FRONT TEST LOWER')
    shift=bounds[1][0]-bounds[0][0]+65
    tu=tu.translate((shift,0,0));tl=tl.translate((shift,0,0))
    added=upper.volume()+lower.volume()-shell.volume()
    report=('PASS | R6 DOUBLE UPPER RIM | FLAT PRINT BASE | OPTION B\n'
            '%s\n'
            'Split Z %.3f. Ring height %.1f mm, wall %.1f mm, fit gap %.2f mm per side.\n'
            '6 short tapered pins: 3 front, 2 sides, 1 back. Diameter %.1f, height %.1f mm.\n'
            'Pin holes include short B-travel slots; first end seat locates, secondary is relieved, others looser.\n'
            '2 internal front heads only 8 mm wide; no elastic arms or large 8 mm slide tracks.\n'
            'UPPER bed plane: seam Z. Outer rim + pin sockets + shoulder sockets + rear boss share this plane.\n'
            'NEW upper inner rail %.1f mm thick, also on seam Z; lower ring enters between the TWO upper rims.\n'
            'Channel includes lower-tip taper and 1.5 mm-class sliding allowances; local mating pockets remain open.\n'
            'Lower internal root seats recessed 0.20 mm; visible pin and capture heights preserved.\n'
            'Blind pin sockets and shoulder tracks have sloped roofs; rear screw bore has a teardrop crown.\n'
            'Short ring bridges and hex-nut pockets remain; support needs must be checked in the slicer.\n'
            'ASSEMBLY: upper offset +Y %.1f mm, lower vertically, slide -Y to aligned, tighten REAR M3 screw.\n'
            'ONLY ONE REAR screw + hex nut. Bore %.2f; nut pocket %.2f AF x %.2f mm. Screw length trial %d mm.\n'
            'Final overlap %.6f mm3; front capture at 0.8 mm lift %.3f mm3.\n'
            'Added material %.1f mm3. TEST front pair moved %.1f mm to +X.\n'
            'Numerical inverted slivers removed: %d (strict microscopic limits; positive bodies retained).\n'
            'Checked sampled lowering/sliding positions, not continuous collision or physical fit.\n'
            'Rhino execution, print fit, strength and durability remain unvalidated.\n%s')%(
                'MODE 2: FULL UPPER / LOWER + TEST ready.' if mode==2 else 'MODE 1: TEST outputs only; MODE 2 enables FULL outputs.',
                z,P['ring_h'],P['ring_t'],P['gap'],P['pin_d'],P['pin_h'],P['inner_rail_t'],P['travel'],P['bore'],P['nut_af'],P['nut_depth'],rear['length'],overlap,retention,added,shift,B.numeric_fragments,B.input_cleanup_note)
    return (None,None,tu,tl,report) if mode==1 else (upper,lower,tu,tl,report)


import Rhino
import Rhino.Geometry as rg
import rhinoscriptsyntax as rs
import scriptcontext as sc
import hashlib
import json

def selected_mesh_arrays(value):
    value=getattr(value,'Value',value)
    m=value if isinstance(value,rg.Mesh) else rs.coercemesh(value)
    if m is None:raise ValueError('Right-click 01 PRE-OPENED TORSO > Set one Mesh. Select the complete unsplit hollow torso.')
    if m.Faces.Count>250000:raise ValueError('Input exceeds 250,000 faces. Reduce a COPY before using this definition.')
    # Read the Rhino reference only. No source mesh transformations or edits.
    verts=np.asarray([(float(p.X),float(p.Y),float(p.Z)) for p in m.Vertices],dtype=np.float64)
    faces=[]
    for f in m.Faces:
        faces.append((f.A,f.B,f.C))
        if f.IsQuad:faces.append((f.A,f.C,f.D))
    return verts,np.asarray(faces,dtype=np.uint64)

def rhino_output(obj,label):
    if obj is None:return None
    mesh=obj.to_mesh64();v=np.asarray(mesh.vert_properties)[:,:3];f=np.asarray(mesh.tri_verts)
    m=rg.Mesh()
    m.Vertices.UseDoublePrecisionVertices=True
    for p in v:m.Vertices.Add(rg.Point3d(float(p[0]),float(p[1]),float(p[2])))
    for tri in f:m.Faces.AddFace(int(tri[0]),int(tri[1]),int(tri[2]))
    m.Normals.ComputeNormals();m.Compact()
    if not m.IsValid or not m.IsClosed or not m.IsOriented:
        raise ValueError(label+' did not survive Rhino mesh conversion; output blocked.')
    return m

UpperTorso=LowerTorso=TestUpper=TestLower=None
Report='R6 DOUBLE RIM | Set one complete pre-opened torso. RUN=0, MODE=2 default: FULL body + TEST.'
try:
    def num(v,default):return default if v is None else float(v)
    if int(num(Run,0))==1:
        doc=Rhino.RhinoDoc.ActiveDoc
        if doc is not None and doc.ModelUnitSystem!=Rhino.UnitSystem.Millimeters:
            raise ValueError('Rhino model units must be millimetres.')
        mode=int(num(Mode,2))
        if mode not in (1,2):raise ValueError('MODE must be 1 (local test) or 2 (full torso).')
        P=dict(ratio=num(SplitRatio,.46),gap=num(FitGap,.35),travel=num(SlideTravel,1.5),
               ring_h=num(RingHeight,4.5),ring_t=num(RingThickness,1.8),inner_rail_t=num(UpperInnerRingThickness,1.6),
               pin_d=num(PinDiameter,4.),pin_h=num(PinHeight,3.),
               bore=num(ScrewBore,3.4),nut_af=num(NutAcrossFlats,5.9),
               nut_depth=num(NutDepth,2.8),angle=num(ConnectorRotation,0))
        verts,faces=selected_mesh_arrays(TorsoIn)
        signature=hashlib.sha256(verts.tobytes()+faces.tobytes()+json.dumps([mode,P],sort_keys=True).encode()).hexdigest()
        cache_key='TrachPal_R6_DoubleUpperRim_B_'+str(ghenv.Component.InstanceGuid)
        cached=sc.sticky.get(cache_key)
        if cached is not None and cached[0]==signature:
            UpperTorso,LowerTorso,TestUpper,TestLower,Report=cached[1]
            Report+='\nCached unchanged result; geometry was not rebuilt.'
        else:
            B=SeamBackend(45)
            shell=B.input(verts,faces)
            u,l,tu,tl,report=build_compact_b(B,shell,P,mode)
            result=(rhino_output(u,'UPPER'),rhino_output(l,'LOWER'),
                    rhino_output(tu,'TEST UPPER'),rhino_output(tl,'TEST LOWER'),report)
            sc.sticky[cache_key]=(signature,result)
            UpperTorso,LowerTorso,TestUpper,TestLower,Report=result
        print(Report)
except Exception as error:
    UpperTorso=LowerTorso=TestUpper=TestLower=None
    Report='STOP - '+type(error).__name__+': '+str(error)
    print(Report)
    import Grasshopper as gh
    ghenv.Component.AddRuntimeMessage(gh.Kernel.GH_RuntimeMessageLevel.Error,Report)
