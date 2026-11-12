# -*- coding: utf-8 -*-
"""TrachPal V3  |  Rhino 7/8 Python  |  run with _-RunPythonScript
V3: insert downward-facing mushroom keys, slide 2.4 mm toward feet, magnetic retention.
All dimensions in mm. Bench-test coupons only; no clinical device validation.
"""
import rhinoscriptsyntax as rs
import Rhino
import scriptcontext as sc

TRAVEL=2.4
FIT=0.25
COVER_OVERLAP=3.4
MAGNET_D=3.15
MAGNET_PANEL_DEPTH=1.25
MAGNET_TORSO_DEPTH=2.2  # two 3x1mm magnets stacked; 0.2 assembly allowance
STUD_STEM_D=2.15
STUD_HEAD_D=4.1
STUD_HEAD_H=1.25
STUD_NECK_H=1.75

# Creation helpers

def box(x0,y0,z0,x1,y1,z1):
    pts=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),
         (x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    return rs.AddBox(pts)

def cyl(x,y,z,r,h):
    return rs.AddCylinder((x,y,z),h,r,cap=True)

def subtract(base, cutter):
    if not base or not cutter: return base
    result=rs.BooleanDifference(base,cutter,delete_input=True)
    if result:
        return result[0] if isinstance(result,list) else result
    print('WARNING: Boolean difference failed; inspect geometry.')
    return base

def unite(a,b):
    if not a: return b
    if not b: return a
    result=rs.BooleanUnion([a,b],delete_input=True)
    if result:
        return result[0] if isinstance(result,list) else result
    print('WARNING: Boolean union failed; inspect geometry.')
    return a

def setobj(obj,layer):
    if obj: rs.ObjectLayer(obj,layer)

def make_coupon(label,P,cx):
    """Lay flat in XY, front positive Z. Local origin cx,0. Final positions used."""
    coupon=P+28.0
    H=coupon/2.0
    p=P/2.0
    # torso: face z=0; recessed cavity allows sliding of panel body
    torso=box(cx-H,-H,-9,cx+H,H,0)
    # Recess length includes travel and clearance; hidden by wider cover plate
    torso=subtract(torso,box(cx-p-FIT,-p-FIT,-3.25,
                             cx+p+FIT,p+FIT+TRAVEL,0.3))
    # Support bed at z -3.25; magnet pockets cut downward from its surface
    keyoff=p-9.0
    magoff=p-4.8
    # Four panel mushroom locks. Entry is toward +Y, lock at target Y.
    for sx in (-1,1):
        for sy in (-1,1):
            x=cx+sx*keyoff
            y=sy*keyoff
            # lower enlarged head track, broad enough to carry head
            torso=subtract(torso,box(x-2.3,y-2.3,-6.55,
                                     x+2.3,y+TRAVEL+2.3,-5.05))
            # narrower top neck track. Keeps key head underneath upper shoulder
            torso=subtract(torso,box(x-1.22,y-1.22,-5.1,
                                     x+1.22,y+TRAVEL+1.22,-3.1))
            # round vertical keyhole entry, center shifted +2.4mm
            torso=subtract(torso,cyl(x,y+TRAVEL,-6.6,2.33,3.6))
            # place 2 stacked magnets per torso pocket
            mx=cx+sx*magoff
            my=sy*magoff
            torso=subtract(torso,cyl(mx,my,-3.25-MAGNET_TORSO_DEPTH,
                                      MAGNET_D/2,MAGNET_TORSO_DEPTH+0.01))
    setobj(torso,'V3_Torso_Test')
    # Panel modeled at locked XY coordinates, but visually moved aside for printing
    # cover panel p+overlap hides sliding recess at both insertion and final position
    ex=cx+coupon+11
    cover=box(ex-p-COVER_OVERLAP,-p-COVER_OVERLAP,0,
              ex+p+COVER_OVERLAP,p+COVER_OVERLAP,1.8)
    # insert body; underside -3.2, passes within cutout
    body=box(ex-p+FIT+0.15,-p+FIT+0.15,-3.2,
             ex+p-FIT-0.15,p-FIT-0.15,0.02)
    panel=unite(cover,body)
    for sx in (-1,1):
        for sy in (-1,1):
            x=ex+sx*keyoff
            y=sy*keyoff
            # stem -3.2 to -5.15 ; head -5.15 to -6.4
            stem=cyl(x,y,-5.15,STUD_STEM_D/2,1.96)
            head=cyl(x,y,-6.4,STUD_HEAD_D/2,STUD_HEAD_H)
            panel=unite(panel,stem)
            panel=unite(panel,head)
            mx=ex+sx*magoff
            my=sy*magoff
            # upward from exposed rear face; magnet sits facing torso pocket
            panel=subtract(panel,cyl(mx,my,-3.205,MAGNET_D/2,MAGNET_PANEL_DEPTH))
    setobj(panel,'V3_Panel_Test')
    # Text dots for choosing geometry - not printed
    dot=rs.AddTextDot('{} | {}x{} | 4 KEY + 4 MAG | slide -Y {}mm'.format(label,P,P,TRAVEL),
                      (cx,-H-10,1))
    setobj(dot,'V3_Notes')
    rs.AddTextDot('TORSo: recess at Z=-3.25, hidden by cover', (cx,-H-17,1))
    rs.AddTextDot('PANEL: print with rear keys facing UP if support access needed', (ex,-H-17,1))
    return torso,panel

def main():
    if rs.UnitSystem()!=4: # mm Rhino unit system enumeration = 4
        print('Set Rhino document units to millimeters before using this script.')
    for name,color in [('V3_Torso_Test',(130,170,195)),('V3_Panel_Test',(225,145,95)),('V3_Notes',(95,95,95))]:
        if not rs.IsLayer(name): rs.AddLayer(name,color)
    rs.EnableRedraw(False)
    try:
        make_coupon('TRACH',34.0,0)
        make_coupon('G-TUBE',46.0,165.0)
    finally:
        rs.EnableRedraw(True)
    rs.ZoomExtents()
    print('V3 coupons generated. Review Boolean results, Rhino _Check, fit and print orientation before fabrication.')

if __name__=='__main__': main()
