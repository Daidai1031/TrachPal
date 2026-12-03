# TrachPal Torso V4: Customization → Automatic Openings → Waist Seam

Date: 2026-12-03. File: [TrachPal_Torso_V4.ghx](../grasshopper/TrachPal_Torso_V4.ghx).

Torso V4 identifies the integrated GHX within the project's V5 torso workflow. It does not rename the overall project V4, historical seam R4, or mold iterations V5.0–V5.3. The twelve existing test coupons under `models/torso_v4` remain unchanged.

## Setup and use

1. Open Rhino 8 / Grasshopper. Use **mm** and an upright original torso with its head toward **World +Z**.
2. Keep `RUN=0`. At `01 ORIGINAL HOLLOW TORSO`, select Set one Mesh. Supply the complete hollow torso with existing wall thickness, no trach/G-tube openings, seams or latches. The independent checks use `models/torso_basic.stl` as a reference.
3. At `02 ORIGINAL TRACH CENTRE` and `03 ORIGINAL GTUBE CENTRE`, select Set one Point. Specify the two original external surface center points in the same coordinate system. **Do not supply already-scaled points or a pre-opened torso.**
4. Overall scale defaults to `1.00`; front-to-back depth defaults to **`0.88`**, selected through visual testing of the standalone module.
5. Check the two Opening DIAMETER sliders (**16.3 / 24.3 mm** by default). These are adjustable opening diameters from historical R2 tests, not nominal IDs of trach sizes 4/4.5/5/6 or validated insert-fit dimensions. Check them against the actual silicone inserts and interfaces.
6. `Seam Offset ABOVE GTUBE TOP` defaults to **25 mm**, adjustable from **10–50 mm**, measured along World +Z.
7. Keep `MODE=2` and set `RUN=1`. All three stages are wired; no manual connection between GHX files or separate G-tube upper-edge point is needed.
8. Bake only **FULL UPPER / FULL LOWER**, export STL and slice. Hide the original Rhino model for clarity. Exclude SCALED, OPENED, TEST and reference points from production exports.

## Integrated stages

| Stage | Input → output | Implementation |
| --- | --- | --- |
| 1 Customize | Original torso, two original points, overall/depth scales → ScaledTorso, TrachPoint, GTubePoint | Preserves the tested Customization V1 script: project points onto the original mesh, then map them with the same transform. |
| 2 Openings | Scaled torso, mapped points, fixed-mm diameters → OpenedTorso, GTubeUpperEdge | Cut two cylindrical holes along local surface normals and identify the highest point on the actual **outer** G-tube opening edge. |
| 3 Seam | Opened torso, automatic upper-edge point, offset slider → complete halves + local coupons | Preserve R2 FIX1 latches, short guides and curved-wall root sampling; regenerate at the new waist section. |

Stage 1 uses X=`Overall`, Y=`Overall × ChestDepth`, Z=`Overall`, anchored at the original bounding box's bottom center. The 0.88 factor reduces front-to-back depth, not height or left-to-right width, and affects the entire torso including the neck.

Openings and connectors are generated **after** scaling. Diameters, 25 mm offset, latch sizes, undercuts and fit clearances are final millimeter dimensions. Do not rescale the final FULL outputs.

## Automatic upper edge and seam height

`Seam Z = actual outer G-tube opening upper-edge Z + SeamOffset`

The G-tube opening follows the local surface normal; tilt and curvature alter its outer edge. The script finds hole-wall intersections in the opened mesh and samples rays against the original uncut shell to exclude the inner edge. It does **not** estimate the upper edge from center Z plus radius or a fixed repository Z coordinate.

Changes to depth, overall scale or opening diameter update the opening and edge. Changing only SeamOffset rebuilds the downstream seam and reuses unchanged opening-stage cache. Both complete halves stay in the input coordinates; TEST coupons are offset along +X to avoid overlapping previews.

## Parameters

| Slider | Default | Range / purpose |
| --- | --- | --- |
| Overall Scale | 1.00 | 0.50–1.50, original standalone range |
| Chest Depth Scale | 0.88 | 0.50–1.20, Y depth only |
| Trach Opening DIAMETER | 16.3 mm | 8–30 mm |
| G-tube Opening DIAMETER | 24.3 mm | 12–45 mm |
| Seam Offset ABOVE GTUBE TOP | 25 mm | 10–50 mm, final physical offset |
| MODE | 2 | 2: complete halves + TEST; 1: TEST only, FULL intentionally empty |
| Fit Gap | 0.35 mm | Original R2 FIX1 per-side slot clearance |
| Hook undercut | 0.45 mm | Original R2 FIX1 engagement |
| Beam thickness / flexible length | 1.6 / 20 mm | Original R2 FIX1 |
| Guide height | 6 mm | Four original short guides; disable with Guides |

Set `RUN=0` before adjusting parameters and `RUN=1` afterward. Stage 1 can preview customization while RUN=0. Intermediate SCALED/OPENED mesh previews are off by default; FULL and the offset TEST pair are visible.

## Input and manufacturing limits

- **Existing hollow wall thickness is required.** The definition neither hollows solid torsos nor regenerates constant thickness. Overall and Y scaling change the input walls; the R2 interface still requires at least 2.8 mm local wall thickness.
- Scaling ranges match the standalone module, but some values may fail downstream wall, opening or connector-space checks. Stop and report the cause rather than bypass validation.
- Automatic openings are cylindrical through-holes only. Silicone inserts, molds and retention seats are not generated here. Verify opening diameters and insert retention separately.
- Retains four R2 FIX1 flexible latches and four optional short guides. Does not use the R6 screw design, R7A planar tabs or four-piece front/back seams.
- R2 FIX1 has no dedicated external release button; repeated removal and durability remain unresolved.
- First load may install `numpy / manifold3d==3.5.5` in Rhino 8 Python 3. The 45-second budget is checked between native operations and cannot interrupt a single underlying call.

## Validation

[Independent checks](torso-assembly/validation/Torso_V4.json) · [Structure and source records](torso-assembly/validation/Torso_V4_structure.json)

Standalone CPython tests used the repository hollow torso and historical diagnostic reference points:

- Complete default workflow (Overall=1, Depth=0.88, Offset=25): FULL, OPENED and TEST are closed, oriented and individually connected; STL round-trip and rhino3dm conversion passed.
- Seven parameter combinations covering depth 1.00/0.86/0.88, overall 0.90/1.00/1.10 and offset 10/25/50 mm passed geometry checks.
- Cylindrical opening diameters remain 16.3/24.3 mm after scaling; the actual outer edge plus selected offset equals seam height.
- No volumetric interference at final assembly; original shoulder retention checked at 1 mm axial lift. This is not a force or elasticity simulation.
- Opened shell surface preserved outside the seam region; translation consistency, MODE=1 behavior, and rejection of solid inputs and invalid diameters checked.
- Component wiring, XML, GUIDs, parameter counts and source consistency checked. Customization script and historical seam geometry core remain unchanged.

**Update:** The designer confirmed two-piece V4 runs in Rhino and provided Bambu Studio slicing previews. Physical printing, fit, release, fatigue and clinical site confirmation remain outstanding.

## Bambu Studio two-piece slicing record — 2026-12-03

| Plate | Model (g) | Support (g) | Total (g) | Length (m) | Total time | Estimated cost |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 1 — Lower (shared) | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| Plate 2 — Full Upper | 284.49 | 58.69 | 343.18 | 113.24 | 11h12m | 5.49 |
| **Total** | **385.62** | **65.01** | **450.63** | **148.69** | **14h42m** | **7.21** |

Plate 2 confirms Bambu Lab H2S, PLA Basic, 0.4 mm Standard nozzle, 0.20 mm Standard profile, Tree (auto) / Default support, 30° threshold, all three support restriction options off (On build plate only, Support critical regions only, Remove small overhangs), 0 raft layers, 90% initial layer density and -1 mm initial layer expansion. Support base and interface filament are Default. The previously documented 8 mm outer brim is a project slicing setting but is not visible in this screenshot.

![Plate 2 — Full Upper slicing preview](../assets/torso-v4-3pieces/plate2_upper_2pieces.png)

Screenshot upload pending. These are slicer estimates, not evidence of physical print success.

## Print layout comparison

| Metric | Two-piece (1+2) | Three-piece separate (1+3+4) | Three-piece combined upper (1+5) |
| --- | ---: | ---: | ---: |
| Plates | 2 | 3 | 2 |
| Model filament | 385.62 g | 395.56 g | 395.40 g |
| Support filament | 65.01 g | 86.73 g | 87.38 g |
| Total filament | **450.63 g** | **482.28 g** | **482.78 g** |
| Filament length | 148.69 m | 159.13 m | 159.29 m |
| Support share | 14.4% | 18.0% | 18.1% |
| Estimated time | **14h42m** | **16h45m** | **16h43m** |
| Estimated cost | 7.21 | 7.71 | 7.72 |

All layouts reuse Plate 1 because the three-piece GHX passes through the original lower torso. Identical lower slicing settings are assumed. Times are sequential slicer estimates; cost currency is unspecified.

- Separate three-piece vs. two-piece: +9.94 g model, +21.72 g support, +31.65 g total (+7.0%), +10.44 m, +3.6 percentage points support share, +2h03m (+13.9%), +0.50 cost (+6.9%). Extra support accounts for about 68.6% of additional total material.
- Combined vs. separate upper shells: one fewer plate, 2 minutes saved, +0.50 g filament and +0.01 cost.
- Combined three-piece vs. two-piece: +32.15 g (+7.1%) and +2h01m (+13.7%).

The three-piece design may offer more compact packaging and easier access to internal supports; actual support removal, assembly, packaging and durability remain unverified. Combined printing reduces print starts and plate changes but may increase the impact of a single failed print. Check first-layer adhesion and support coverage.

## Combined upper slicing — Plate 5

| Plate | Model (g) | Support (g) | Total (g) | Length (m) | Total time | Estimated cost |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 5 — Both upper shells | 294.27 | 81.06 | 375.33 | 123.84 | 13h13m | 6.00 |
| Plate 1 — Lower | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| **Total** | **395.40** | **87.38** | **482.78** | **159.29** | **16h43m** | **7.72** |

December 3 preview: preparation 5m25s, model printing 13h8m, displayed total 13h13m. The screenshot confirms H2S, PLA Basic, 0.4 mm nozzle, 0.20 mm Standard, Tree (auto) / Default, 30° threshold, all three support restrictions off, raft 0, initial layer density 90% and expansion -1 mm. Brim settings are not visible.

![Plate 5 — Both upper shells on one plate](../assets/torso-v4-3pieces/plate5_upper_combined.png)

Screenshot upload pending. [Detailed three-piece printing record](TORSO_V4_3PIECES.md).

## Files

- [Torso V4 GHX](../grasshopper/TrachPal_Torso_V4.ghx)
- [Customization source](../grasshopper/torso-assembly/source/torso_v4/customization.py)
- [Openings source](../grasshopper/torso-assembly/source/torso_v4/openings.py)
- [Seam source](../grasshopper/torso-assembly/source/torso_v4/seam.py)
- [Standalone customization V1](TORSO_CUSTOMIZATION.md), retained for a separate demo.
- [Standalone waist seam](torso-assembly/R2_FIX1_WAIST_GTubeTop25_R1.md), retained for traceability.
