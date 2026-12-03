# R2 FIX1: Original Flexible Latches with a Lowered Waist Seam 25 mm Above the G-tube Opening

Derived from the designer-selected **R2 FIX1 direct flexible snap interface**, not the R6 double-rim/rear-screw design or the R7A twelve planar coupons.

The goal is to preserve the repaired two-piece interface and move the horizontal seam to **25 mm above the highest point of the current G-tube opening edge**. Outputs remain complete upper and lower halves, without front/back side splits.

[GHX](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx) · [Embedded source](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) · [V5 workflow](V5_TORSO_PROGRESS.md) · [Validation](validation/R2_FIX1_Waist_GTubeTop25_R1.json)

## Setup and use

1. Open the GHX in **Rhino 8 / Grasshopper**. Use **mm** and an upright torso with the head toward **World +Z**.
2. Keep `RUN=0`. Right-click **01 PRE-OPENED TORSO → Set one Mesh**. Select a complete torso with existing wall thickness and trach/G-tube openings, not yet split and without old latches.
3. Right-click **02 GTUBE UPPER EDGE → Set one Point**. Select the highest point on the G-tube opening edge, not the hole or insert center or a point from another translated model. A Rhino point object can be created first.
4. Keep **Seam ABOVE GTUBE UPPER EDGE = 25 mm**, default **MODE=2**, then set `RUN=1`.
5. Check REPORT: **generated seam Z − selected upper edge Z = 25 mm**.
6. Bake **FULL UPPER / FULL LOWER** only and export for slicing. TEST UPPER / TEST LOWER are local coupons; exclude them from full exports.

Mesh and point must share coordinates. Move the reference point with the model. A tilted torso must first be restored upright along +Z; the definition does not infer body orientation. No preset human anatomy coordinates are included, since reference coordinates from a translated repository print cannot be reused on arbitrary inputs.

## Seam height and curvature

`Split Z = selected G-tube opening upper-edge Z + 25 mm`

The old `Split Ratio=0.46` is replaced by the edge point and offset. REPORT retains the old default-ratio height for comparison only; it does not reconstruct an earlier physical seam made with other ratios.

**Previously baked latches are not simply translated downward.** The original `make_site / inner_v / rooted_prism / bridge` routines resample the actual inner wall at the new section. Connector shape and dimensions are retained while roots are regenerated to match local position and curvature.

This supports section changes within the original algorithm's limits, not arbitrary curvature, concavities, multiple sections or thin walls. Unsuitable geometry stops with a diagnostic; the script does not silently alter 25 mm, rotate connectors or recut tube holes.

The old .25–.70 split-ratio range no longer limits seam height. Instead, the plane must lie inside the torso with sufficient space above and below for original latch roots. Wall thickness, ray intersections, mesh validity and fit interference checks remain.

## Preserved interface

| Item | Original R2 FIX1 setting/default |
| --- | --- |
| Latches | Four original flexible latches |
| Angles | 225°, 315°, 45°, 135°; adjusted by Connector Rotation |
| Short guides | Four original guides, optional via UseGuides |
| Default guide angles | 12°, 102°, 192°, 282° |
| Fit Gap | 0.35 mm, original local per-side slot clearance |
| Hook Engagement | 0.45 mm |
| Arm Thickness | 1.60 mm |
| Arm Length | 20.0 mm |
| Arm Width | Fixed 10.0 mm |
| Guide Length | 6.0 mm |
| Connector Rotation | 0° |
| Input cleanup | Original FIX1 exact duplicate-point welding, degenerate and same-direction duplicate-face handling |
| Assembly | Original vertical alignment and even press-fit |

The original has no dedicated external release tab. This revision does not change hooks, add a button or improve release; actual disassembly force must be assessed after printing.

No screws, double-rim joints, R7A planar latches, openings or wall thickness are added. The torso is not scaled or moved. Do not combine previously split halves with old latches as the complete input, because this duplicates legacy geometry.

## Display and modes

- **MODE=2 (default):** FULL halves plus original TEST outputs.
- **MODE=1:** TEST only; FULL intentionally empty.
- FULL and TEST retain original coordinates. Coupons may overlap the full model in preview; disable TEST preview if needed and do not Bake/export them together.
- Set RUN=0 before adjusting parameters and RUN=1 afterward; identical inputs reuse cached results.
- First load may install `numpy / manifold3d==3.5.5`; use Rhino 8 Python 3, not IronPython GhPython.
- The original 45-second computation budget is checked between operations and cannot interrupt a single native call.

## Validation

The local original R2 FIX1 embedded script matches the archived GitHub script. Original GHX SHA-256:

`1f6e37b5979474b849c3737ee76cd8633a2bd5c301af93a50dced6b80dcf97a4`

`SOURCE_COMPARISON.json` records unchanged functions. Latches, guides, root construction and `SeamBackend` remain unchanged; `inner_v / make_site` only change diagnostic wording. Main changes are seam-height resolution, boundary checks and Rhino inputs/canvas.

Independent tests used repository `torso_basic.stl` with diagnostic openings reconstructed from historical R2 test positions and diameters. This is not the actual production input; fixed test Z values are not embedded as default anatomy.

Completed checks:

- Edge +25 mm height, coordinate consistency and rejection of invalid references.
- MODE 1 coupons and MODE 2 complete halves.
- Closed, oriented, single-component outputs; STL export/reimport and standalone rhino3dm mesh conversion.
- Zero solid interference at final assembly; original shoulder geometric retention at 1 mm axial lift. Not an elasticity or tensile test.
- Bidirectional surface distance outside 30 mm above/below the seam: maximum approximately 0.0000061 mm.
- Consistency after translating model and edge point together.
- Restoring the old .46 seam height produced zero volume difference and matching triangle counts for all four outputs compared with the original script.
- GHX XML, GUIDs, wires, input counts, default mode and embedded-script syntax.

For the reference model, old default seam Z ≈247.324 mm, new Z ≈181.255 mm, lowering approximately 66.068 mm. Actual input height is determined by the selected edge point.

![Lowered seam on reference model](../../assets/insert-v5/torso/R2_FIX1_Waist_Preview.png)

Outstanding for this standalone revision: Rhino/Grasshopper host execution, generation using the actual input mesh, Bambu Studio slicing and physical assembly/disassembly. Independent rhino3dm checks are not Rhino host execution. Material, orientation and curvature require physical verification.

## File descriptions

- `.ghx`: generation definition.
- `source/*Waist_GTubeTop25_R1.py`: exact embedded source.
- `source/R2_FIX1_original.py`: original script snapshot for traceability, not a new design.
- `SOURCE_COMPARISON.json`: unchanged/modified source scope.
- `VALIDATION_WAIST_R1.json`: independent validation results.
- `R2_FIX1_Waist_Preview.png`: reference-model illustration, not the designer's actual model screenshot.

The package does not contain a substitute torso STL. Generate and Bake from the actual input mesh rather than using diagnostic geometry.
