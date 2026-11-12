# TrachPal V2 — Snap-Fit Variants (A/B print trial)

Two independent GHX definitions. **Do not overwrite either file.** The original V1 magnetic design also remains unchanged.

| | A — Straight release arm (FIX6) | B — Inverted-U spring release |
|---|---|---|
| Grasshopper | `grasshopper/TrachPal_V2_SnapFit.ghx` | `grasshopper/TrachPal_V2_UClipSnapFit.ghx` |
| Mechanism | 2 fixed hooks + 1 straight cantilever | Same two hooks + 1 side-profile inverted-U flexure |
| Neck panel | 34 x 34 mm | 34 x 34 mm |
| G-tube panel | 46 x 46 mm | 46 x 46 mm |
| Neck test frame | 48 x 78 mm | 48 x 78 mm |
| G-tube test frame | 60 x 90 mm | 60 x 90 mm |
| Snap location | Hooks on module -U side; release on +U side | Same orientation |
| Existing Python outputs | Same as A: panel (a), frame (b), Trim | Same outputs as A |
| File status | Rhino user-reported no red components and correct direction | **New GHX; requires Rhino validation** |

## B: inverted-U prototype parameters (initial values, not validated)

- Fixed leg anchored 2+ mm into the original panel shoulder (root follows curved surface)
- A 3.55 mm rise to the U crown, 1.10 mm crown thickness
- A free return leg dropped 2.55 mm from the crown, with a 0.72 mm projecting tooth
- 2.40 mm clip width (across the slot)
- A shorter through-slot underneath the returning leg
- One matching *L-shaped* frame receiver; receiver backing is increased locally
- Panel and test-frame outside footprints, and both module planes, remain unchanged

## Bake/export naming (avoid mixing variants)

Export these **eight pieces** as separate STLs after Rhino validation:

| Variant | Neck frame | Neck panel | G-tube frame | G-tube panel |
|---|---|---|---|---|
| A | `A_Neck_Frame.stl` | `A_Neck_Panel.stl` | `A_GTube_Frame.stl` | `A_GTube_Panel.stl` |
| B | `B_Neck_Frame.stl` | `B_Neck_Panel.stl` | `B_GTube_Frame.stl` | `B_GTube_Panel.stl` |

**Bake the intended final tube-aperture-cut outputs** instead of an upstream uncut panel. Do not export the Trim helper as a printed piece.

## Rhino 8 validation — required BEFORE 3D printing

1. Open the GHX definition in Rhino 8 with the original closed torso mesh. Ensure both embedded Python components report no red errors.
2. Confirm `a` and `b` output meshes are **IsValid + IsClosed**, and no disjoint shell exists.
3. Check the panel still has its square silhouette and the tube passage remains open, with no obstructing snap component.
4. Inspect a section through each upper fixed hook and the frame L-receiver. Ensure no collision at insertion and that the hook lip has a mechanical stop.
5. For B, examine a section through the **side-profile U arch**, checking that its inner spring gap remains open after ShrinkWrap and the free leg is not fused to the panel or frame.
6. Check minimum root wall, local frame backing and catcher geometry, particularly after slicing. The 0.30 mm nominal clearance is not a measured fit tolerance.
7. Export STL in millimeters, re-import for a final manifold check, and inspect FDM slicer layer preview at the U-arch and latch roots.

## Physical A/B comparison

Use the same printer, material batch, nozzle, layer height, shell count and print orientation where possible. For spring features, orient load so that deflection does not peel apart FDM layers. For initial PETG trials check insertion force, release access, visible stress whitening, panel flushness, tube insertion interference and any cracked or detached clips after repeated cycles. Document the actual result before selecting a variant.

**Prototype only.** No caregiver/child deployment without clinical and small-part retention safety review. The new U-clip has been written and checked statically, but has **not** been successfully run or mechanically tested in Rhino.
