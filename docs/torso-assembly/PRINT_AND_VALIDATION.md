# R6 | Usage, Assembly, Printing and Validation

Historical latest file: [R6 DoubleRim FlatBase](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx). See [revision history](VERSION_HISTORY.md). For the December integrated design, see [Torso V4](../TORSO_V4.md).

## Rhino / Grasshopper input

1. Use Rhino 8 and the Python 3 Script component, not legacy IronPython/GhPython.
2. Units: mm. Head toward World +Z, chest toward −Y, back toward +Y.
3. Keep `RUN=0`. Right-click `01 PRE-OPENED TORSO` → `Set one Mesh`. Select a complete hollow torso with trach/G-tube openings and existing wall thickness, not yet split into halves.
4. Inner and outer walls must connect through the opening walls. The input must be a closed solid mesh, not an open shell or disconnected parts.
5. Set `MODE=2` (default), then `RUN=1`. Return RUN to 0 before changing parameters.

First load may require internet access to install `numpy` and `manifold3d==3.5.5`. Geometry operations no longer use R1's whole-torso Brep fallback. The source mesh is unchanged; the definition does not reopen holes, hollow solids or fill holes automatically.

Input height: 100–700 mm; maximum 250,000 triangles. Inputs outside these limits are rejected. The approximately 45-second computation budget is checked between native operations and **cannot guarantee interruption of a single slow call**. Identical inputs and parameters reuse cached results.

## Starting parameters

These are **GHX default trial-fit values**, not measured tolerances or clinical dimensions.

| Parameter | R6 default | Description |
| --- | --- | --- |
| RUN | 0 | Solve only when set to 1 |
| MODE | 2 | 2: FULL + TEST; 1: TEST only, although R4 onward may still perform full interface checks |
| Split Ratio | 0.46 | Relative to input height; avoid arms, openings and complex sections |
| Lower Lap Ring Height | 4.5 mm | Protruding lower mating ring height |
| Lower Lap Ring Wall | 1.8 mm | Nominal lower ring wall thickness |
| Upper Inner Rim Wall | 1.6 mm | Additional R6 upper inner rim thickness |
| Fit Gap | 0.35 mm / side | Basic clearance; additional relief for sliding, angled entry and local holes |
| Pin Diameter / Height | 4.0 / 3.0 mm | Six short tapered locating pins |
| B Short Slide | 1.5 mm | Nominal forward alignment travel |
| Rear M3 Bore | 3.4 mm | Rear screw through-hole |
| Nut Pocket AF / Depth | 5.9 / 2.8 mm | Hex nut across-flats / depth; test with actual hardware |
| Connector Rotation | 0° | Recheck front/back orientation, holes and assembly path after adjustment |

The new upper inner rim and top bridge heights differ from the 4.5 mm lower mating ring. The inner rim extends approximately 6.6 mm by default; the bridge sits above the mating ring with approximately 0.5 mm axial clearance. A 4.5 mm ring height does not mean all upper features are only 4.5 mm high.

Screw length is calculated from local wall and seat geometry. R4–R6 REPORT suggested approximately 14 mm for the reference model; R3 suggested approximately 25 mm. These are not universal purchasing lengths. Check actual head style, nut engagement and protrusion.

## FULL / TEST outputs

- `FULL UPPER / LOWER`: complete halves in original assembly coordinates.
- `TEST UPPER / LOWER`: actual front interface coupons offset along +X, including the front retention feature and nearby locating relationships.
- Bake FULL only for full prints, or TEST only for coupons. Do not mix overlapping objects or coupons into a full STL.
- If FULL is absent, check MODE: set RUN=0 → MODE=2 → RUN=1.
- Hide the original Rhino reference if it overlaps the outputs; deletion is unnecessary.
- The [Python source](../../grasshopper/torso-assembly/source/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.py) is an extracted embedded script requiring component inputs and `ghenv`, not a standalone CLI.

## Option B assembly

1. Place an M3 hex nut in the lower rear seat and verify retention.
2. Offset the upper torso approximately 1.5 mm toward the back (+Y).
3. Seat vertically so the mating ring, short pins and rigid front heads enter their clearance openings.
4. Slide the upper torso forward (−Y) until the external contours align.
5. Install and moderately tighten the rear screw.

Disassemble in reverse: remove the screw, slide back, then lift. The front shoulders are rigid engagement features, not flexible press-in snaps. The six holes have short travel and different locating/relief clearances; they are not six tight circular holes.

## Flat-base printing and supports

Print the upper torso with the **seam cut plane as the base**. Upper inner/outer rims, pin-hole seats, retention-slot seats and rear seat are coplanar. Lower internal root seats are relieved by 0.20 mm so small seats do not prevent shell closure and multiple upper base surfaces contact the plate together.

From R5, sloped pin-hole and retention-slot roofs and a peaked rear bore reduce flat overhangs. R6's new inner rim starts at the cut plane, but the top bridge and hex nut pocket still span local gaps. **Support-free printing and elimination of thin tree branches are not guaranteed.**

Inspect the first layer, hole roofs, double-rim bridge, retention slots and nut pocket layer by layer. Print TEST first with matching material and orientation. Bed contact, support quantity and bridging depend on the actual slicing configuration.

### Historical Bambu Studio troubleshooting

Screenshot: H2S, 0.4 mm nozzle, PLA Basic, 0.20 mm Standard. `bottom.stl` had one unsupported overhang region. The GHX revision and export parameters are not established by the screenshot.

| Setting | Suggested troubleshooting value |
| --- | --- |
| Enable support | On |
| Type / Style | Tree (auto) / Default |
| Threshold angle | Keep 35° initially |
| On build plate only | Off |
| Support critical regions only | Off |
| Remove small overhangs | Uncheck, then reslice |
| Raft layers | 0 |

If support is still missing, identify the affected region layer by layer and paint support locally. The screenshot alone cannot establish which regions can safely be blocked. These historical suggestions were not executed in the designer's slicer, and success was not reported in that session.

Parameter semantics: [BambuStudio PrintConfig.cpp](https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/PrintConfig.cpp). Remove small overhangs skips small regions that may not require support; build-plate-only limits support origins. These were session-specific troubleshooting settings, not universal material recommendations. The later December Torso V4 record uses a different actual threshold (30°) and an 8 mm outer brim; see [three-piece slicing record](../TORSO_V4_3PIECES.md).

## Independent checks and limitations

### Historical session records

| Record | Contents |
| --- | --- |
| [R2_geometry.json](validation/R2_geometry.json) | R2 coupon and full-torso closure/connectivity statistics |
| [R2_FIX1_input_cleanup.json](validation/R2_FIX1_input_cleanup.json) | Degenerate/duplicate faces, tiny real edges and missing-face cleanup cases |
| [R3_geometry.json](validation/R3_geometry.json) | Independent large rigid slide-lock results |
| [R4_geometry.json](validation/R4_geometry.json) | Compact Option B results |
| [R5_geometry.json](validation/R5_geometry.json) | Flat-base Option B results |
| [R5_flat_print_comparison.json](validation/R5_flat_print_comparison.json) | Geometry base/overhang comparison with R4, not slicer support counts |
| [R5_bed_footprints.json](validation/R5_bed_footprints.json) | Bed-layer cross-sections of six pin seats and two front seats |
| [R6_geometry.json](validation/R6_geometry.json) | Double-rim closure/connectivity and surface preservation away from seam |
| [R6_added_inner_ring_bed.json](validation/R6_added_inner_ring_bed.json) | Added inner rim contributes approximately 639.34 mm² bed-layer cross-section |

These JSON files preserve **historical session results unchanged**. Tests used a cleaned/pre-opened reference torso copy, not every mesh selected by the designer. Temporary input copies and the original /tmp environment were not fully retained; this archive is not a ready-to-rerun fixture or CI suite. Source can be extracted from each GHX; the latest revision also has a source copy.

Historical R6 checks reported closed, consistently oriented, single-component upper/lower/test upper/test lower. Full meshes had approximately 14,818 / 7,944 faces. The session report recorded zero overlap at final position and sampled seating and sliding positions. Geometric overlap after 0.8 mm lift checked front shoulder capture, **not force or strength**.

### Numerical cleanup scope

The latest code retains exact duplicate-point handling, folded/same-direction duplicate-face cleanup and closure checks. After Boolean operations, isolated negative- or zero-volume numerical fragments are removed only if absolute volume is below 0.0001 mm³, maximum bounding-box dimension is below 0.2 mm and one solid remains. Positive-volume solids are not removed this way. R4–R6 independent session reports recorded removal of one such fragment. Inspect actual Rhino output.

### Checks performed during GitHub archival

- All ten GHX files parsed as XML with consistent container counts.
- No duplicate GUIDs; wire Source GUIDs correspond to Instance GUIDs.
- Embedded Python passed syntax parsing.
- Archived GHX SHA-256 values matched session deliverables; extracted R6 source matched embedded code.
- Local Markdown relative link targets existed at archival time; original repository Markdown was retained.

These establish archive integrity only, not additional Rhino, slicing or physical validation.

## Physical test log template

| Date | GHX/commit | Input mesh and parameters | Material/orientation/layer height | Rhino output check | TEST fit | Full seam/front lift | Screw/nut and damage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pending | R6 | Pending | Pending | Pending | Pending | Pending | Pending |

Record actual results and retain failed parts with corresponding revisions. No red components, successful slicing or closed meshes do not establish assembly, durability or home-use readiness.
