# Torso V4 — Three-Piece Variant: Upper Front, Upper Back and Lower

[GHX](../grasshopper/TrachPal_Torso_V4_3Pieces.ghx) · [Independent checks](torso-assembly/validation/Torso_V4_3Pieces.json)

The designer confirmed that two-piece V4 runs in Rhino. That definition remains unchanged. The three-piece variant adds a fourth stage that splits only the upper torso along both body sides at a selected World Y depth. The lower torso is passed through unchanged, including its original connectors.

## Assembly and interfaces

1. **Assemble the upper torso first:** align and press the front and back shells together along Y. Each side has two R2 FIX1-style flexible latches and one optional short guide.
2. **Join the waist:** confirm the side latches are fully seated, then press the assembled upper torso evenly onto the lower torso along Z using the original waist latches.

The side latches retain V4 geometry, thickness, length, engagement and clearance. Their local coordinate system is rotated for front-to-back insertion, and roots are resampled against the actual side walls. The connectors are at least 35 mm from the waist intersection, with at least 36 mm between upper and lower rows. The script searches nearby heights for suitable surfaces on both sides, avoiding underarm openings and thin walls. It stops if no safe placement exists instead of changing the requested waist or side split plane.

The side seam does not cross the center of the chest. The trach opening remains entirely in the front shell by default. The waist receivers are distributed between the upper shells without changing their fit. The G-tube opening and lower torso remain unchanged.

## Setup and use

Follow the [two-piece V4 guide](TORSO_V4.md) for original mesh and two original points, 0.88 chest depth, automatic openings and the 25 mm waist offset.

- Set `MODE=2` and `RUN=1`.
- `Upper SIDE Split Ratio` defaults to **0.50**, adjustable from 0.35–0.65 along Y. Positions too far forward or with unsuitable surfaces are rejected; the entire range is not necessarily printable.
- `Seam Offset ABOVE GTUBE TOP` remains independent and defaults to 25 mm.
- Stage 4 shares V4 latch dimensions and Guides toggle. When enabled, four original waist guides and two additional side guides are generated.
- Bake only **FINAL 1 UPPER FRONT / FINAL 2 UPPER BACK / FINAL 3 LOWER**.
- Original FULL halves are intermediate outputs with preview disabled. The offset TEST pair is for the waist interface only; exclude it from full-part exports.

## Validation

All three default parts passed closure, orientation, single-component, STL round-trip and standalone rhino3dm conversion checks. Seven combinations of overall scale, depth and waist offset were checked with side split ratio fixed at 0.50. Other split ratios require separate checks.

No interference was detected between the three pairs of solids at final assembly. Side and waist latch retention was checked geometrically at 1 mm withdrawal. The first three component scripts are identical to the confirmed two-piece V4; the lower Rhino output passes through directly.

These checks do not simulate elastic deformation, assembly forces or durability. Three-piece slicing previews are available as of December 3. Full Rhino host validation, actual printing, assembly and disassembly remain unconfirmed. R2 has no dedicated external release button, so easy repeated disassembly is not guaranteed. Validate side-seam fit before finalizing print orientation and supports; the two-piece orientation may not suit the three-piece design.

## Bambu Studio slicing record — 2026-12-03

### Print settings

| Setting | Recorded value |
| --- | --- |
| Printer | Bambu Lab H2S |
| Build plate | Textured PEI Plate |
| Filament | PLA Basic |
| Nozzle / Flow | 0.4 mm / Standard |
| Process | 0.20 mm Standard @BBL H2S |
| Enable support | On |
| Type / Style | Tree (auto) / Default |
| Threshold angle | **30°** |
| On build plate only | Off |
| Support critical regions only | Off |
| Remove small overhangs | Off |
| Skirt loops / height | 2 / 1 layer |
| Brim type | Outer brim |
| Brim width | **8 mm** |
| Brim-object gap | 0.1 mm |

The designer confirmed that the 8 mm brim helped with print preparation. Prioritize bed adhesion for upright thin shells and inspect support coverage separately. The actual threshold is 30°, not the earlier suggested 35°.

### Separate plates: material and time

| Plate | Model (g) | Support (g) | Total (g) | Length (m) | Total time | Estimated cost |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 1 — Lower | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| Plate 3 — Upper shell | 130.80 | 26.86 | 157.66 | 52.02 | 4h56m | 2.52 |
| Plate 4 — Upper shell | 163.63 | 53.55 | 217.17 | 71.66 | 8h19m | 3.47 |
| **Total** | **395.56** | **86.73** | **482.28** | **159.13** | **16h45m** | **7.71** |

Totals use the slicer's displayed Total values; rounding accounts for the 0.01 g difference from summing model and support subtotals. Support represents about 18.0% of total material. Time includes each plate's preparation. Currency is unspecified. Plate 3/4 front/back mapping remains unconfirmed.

### Slicing screenshots

<table>
  <tr>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate1_lower.png" width="380"><br><sub>Plate 1 — 107.45 g / 3h30m</sub></td>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate3_upper.png" width="380"><br><sub>Plate 3 — 157.66 g / 4h56m</sub></td>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate4_upper.png" width="380"><br><sub>Plate 4 — 217.17 g / 8h19m</sub></td>
  </tr>
</table>

![Support settings — tree auto, 30 degrees](../assets/torso-v4-3pieces/support_settings.png)

Screenshot paths are reserved for PNG uploads. Physical printing, assembly and durability remain unverified.

### Combined upper shells — Plate 5

| Plate | Model (g) | Support (g) | Total (g) | Length (m) | Total time | Estimated cost |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 5 — Both upper shells | 294.27 | 81.06 | 375.33 | 123.84 | 13h13m | 6.00 |
| Plate 1 — Lower | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| **Total** | **395.40** | **87.38** | **482.78** | **159.29** | **16h43m** | **7.72** |

December 3 preview: preparation 5m25s, model printing 13h8m, displayed total 13h13m. The screenshot confirms H2S, PLA Basic, 0.4 mm nozzle, 0.20 mm Standard, Tree (auto) / Default, 30° threshold, all three support restrictions off, raft 0, initial layer density 90% and initial layer expansion -1 mm. The 8 mm brim cannot be independently verified from this screenshot.

![Plate 5 — Both upper shells on one plate](../assets/torso-v4-3pieces/plate5_upper_combined.png)

Screenshot upload pending.

### Complete print layout comparison

| Metric | Two-piece (1+2) | Three-piece separate (1+3+4) | Three-piece combined upper (1+5) |
| --- | ---: | ---: | ---: |
| Plates | 2 | 3 | 2 |
| Model filament | 385.62 g | 395.56 g | 395.40 g |
| Support filament | 65.01 g | 86.73 g | 87.38 g |
| Total filament | **450.63 g** | **482.28 g** | **482.78 g** |
| Filament length | 148.69 m | 159.13 m | 159.29 m |
| Support share | 14.4% | 18.0% | 18.1% |
| Total time | **14h42m** | **16h45m** | **16h43m** |
| Estimated cost | 7.21 | 7.71 | 7.72 |

- Separate three-piece vs. two-piece: +9.94 g model, +21.72 g support, +31.65 g total (+7.0%), +10.44 m, +3.6 percentage points support share, +2h03m (+13.9%), +0.50 cost (+6.9%). Extra support accounts for about 68.6% of additional total material.
- Combined vs. separate upper shells: one fewer plate, 2 minutes saved, +0.50 g filament and +0.01 cost.
- Combined three-piece vs. two-piece: +32.15 g (+7.1%) and +2h01m (+13.7%).

All layouts reuse Plate 1, assuming identical lower slicing settings. The three-piece design may improve packaging and internal support access; physical removal, fit, packaging and durability remain unverified. Combined printing reduces starts and plate changes but may increase the impact of a single failure affecting both tall shells. Inspect first-layer adhesion and supports. All figures are sequential slicing estimates, not measured results.

[Two-piece upper screenshot and details](TORSO_V4.md#bambu-studio-two-piece-slicing-record--2026-12-03)

## Version relationships

- [Two-piece V4](../grasshopper/TrachPal_Torso_V4.ghx): confirmed to run, retained unchanged.
- [Three-piece V4](../grasshopper/TrachPal_Torso_V4_3Pieces.ghx): assemble upper front/back first, then waist.
- The four-piece packaging study and twelve planar junction coupons are separate experiments, not replacements for this interface.
