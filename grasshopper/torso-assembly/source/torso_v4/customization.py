import Rhino
import Rhino.Geometry as rg
import rhinoscriptsyntax as rs
import math

ScaledTorso = TrachPoint = GTubePoint = None
Report = "Set original torso and both points."

def unwrap(v):
    return getattr(v, "Value", v)

def point(v):
    v = unwrap(v)
    p = v if isinstance(v, rg.Point3d) else rs.coerce3dpoint(v)
    if p is None or not p.IsValid:
        raise ValueError("Set a valid original point.")
    return p

try:
    if TorsoIn is not None:
        doc = Rhino.RhinoDoc.ActiveDoc
        if doc and doc.ModelUnitSystem != Rhino.UnitSystem.Millimeters:
            raise ValueError("Rhino document units must be millimeters.")
        v = unwrap(TorsoIn)
        m = v if isinstance(v, rg.Mesh) else rs.coercemesh(v)
        if m is None or not m.IsValid or m.Faces.Count == 0:
            raise ValueError("Select one valid raw torso mesh.")
        t, g = point(TrachIn), point(GTubeIn)
        a, c = float(OverallScale), float(ChestDepthScale)
        if not all(math.isfinite(x) and x > 0 for x in (a,c)):
            raise ValueError("Scale factors must be finite and positive.")
        box = m.GetBoundingBox(True)
        origin = rg.Point3d(box.Center.X, box.Center.Y, box.Min.Z)
        # World Y is front/back; scale about the original bounding-box mid-depth.
        plane = rg.Plane(origin, rg.Vector3d.XAxis, rg.Vector3d.YAxis)
        xform = rg.Transform.Scale(plane, a, a*c, a)
        def transform(p):
            q = rg.Point3d(p)
            q.Transform(xform)
            return q
        result = m.DuplicateMesh()
        result.Vertices.UseDoublePrecisionVertices = True
        if not result.Transform(xform):
            raise ValueError("Mesh transform failed.")
        result.FaceNormals.ComputeFaceNormals()
        result.Normals.ComputeNormals()
        result.Compact()
        if not result.IsValid or (m.IsClosed and not result.IsClosed):
            raise ValueError("Scaled mesh failed validation.")
        mapped = []
        reports = []
        for label,p in (("Trach",t),("G-tube",g)):
            q = transform(p)
            hit = result.ClosestMeshPoint(q,0.0)
            src = m.ClosestMeshPoint(p,0.0)
            if hit is None or src is None:
                raise ValueError("Could not map "+label)
            mapped.append(transform(src.Point))
            reports.append("%s: original offset %.3f mm; snap %.3f mm"%(label,p.DistanceTo(src.Point),q.DistanceTo(mapped[-1])))
        ScaledTorso,TrachPoint,GTubePoint = result,mapped[0],mapped[1]
        Report = "Overall %.2f | Chest Depth %.2f | Y depth %.2f -> %.2f mm\n%s\n%s\nReview offsets and clinical placement before creating openings."%(a,c,box.Max.Y-box.Min.Y,a*c*(box.Max.Y-box.Min.Y),reports[0],reports[1])
except Exception as e:
    ScaledTorso = TrachPoint = GTubePoint = None
    Report = "STOP: "+str(e)
    import Grasshopper as gh
    ghenv.Component.AddRuntimeMessage(gh.Kernel.GH_RuntimeMessageLevel.Error,Report)
print(Report)
