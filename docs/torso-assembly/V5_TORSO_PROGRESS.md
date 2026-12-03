# V5 Torso: Scaling, Site Remapping and Waist Seam

Updated: 2026-12-03 (America/New_York). This document tracks the V5 torso branch; it does not extend or renumber mold/funnel iterations V5.0–V5.3.

## Three-piece continuation: split the upper torso only

The designer confirmed that two-piece V4 runs in Rhino. [Torso V4 3Pieces](../../grasshopper/TrachPal_Torso_V4_3Pieces.ghx) is saved separately. The first three stage scripts remain unchanged; stage 4 splits the upper torso along both sides into front and back shells, passing through the lower torso unchanged.

**Assemble upper front and back first, then join the lower torso.** Each side uses two original V4/R2-style flexible latches and one optional short guide. The waist interface remains unchanged. New latches avoid seam intersections and search for suitable side walls; failure does not automatically move the split plane.

[Usage and slicing record](../TORSO_V4_3PIECES.md) · [Independent checks](validation/Torso_V4_3Pieces.json). Independent checks passed and December 3 slicing previews are available. Full Rhino validation, physical assembly and repeated disassembly remain unconfirmed.

## Integrated two-piece workflow: Torso V4

[TrachPal_Torso_V4.ghx](../../grasshopper/TrachPal_Torso_V4.ghx) connects three stages: **original hollow torso + two original points → overall/Y-depth customization (default 0.88) → fixed-mm automatic openings → R2 FIX1 seam based on the actual outer G-tube edge**.

`Seam Offset ABOVE GTUBE TOP` defaults to **25 mm**, adjustable from **10–50 mm**. No manual upper-edge point is needed. Opening diameters, latches and offset are not scaled with the torso. The input must already have hollow wall thickness; the definition does not hollow or restore constant thickness. Outputs remain two complete halves with default MODE=2 and a separately displayed TEST pair to the right.

[Usage](../TORSO_V4.md) · [Three-stage source](../../grasshopper/torso-assembly/source/torso_v4/) · [Independent checks](validation/Torso_V4.json)

Seven scale/offset combinations passed independent checks; wiring was inspected. The designer subsequently confirmed Rhino execution and supplied slicing previews. Physical fit remains pending. Standalone Customization V1 and waist seam R1 are retained separately.

The standalone-stage interface contract and historical decisions below remain relevant for traceability; V4 automates their connections.

## Design decisions

- The designer selected the repaired **R2 FIX1 direct flexible snap interface**, rather than the R6 double-rim/rear-screw design.
- The standalone continuation retains two halves and lowers the horizontal seam to **25 mm above the highest point of the G-tube opening edge**.
- Four original flexible latches, four optional short guides, default dimensions and curved-wall root sampling are retained. Features are regenerated at the new section instead of translating old latches.
- **Scale before generating the seam.** Overall scaling, anterior–posterior Y-depth adjustment and trach/G-tube site remapping occur upstream.
- The four-piece shipping concept remains separate. The designer sent three sets of twelve R7A cross-junction coupons for printing; assembly results and a final four-piece interface selection are not yet documented.

## CAD sequence and interface contract

1. Start with the reference torso and original trach/G-tube sites.
2. **Upstream scaling:** adjust overall size and front-to-back depth (default 0.88); remap sites to the resized torso. Do not generate seams yet.
3. **Walls and openings:** generate or check final wall thickness and trach/G-tube openings. A center point cannot substitute for an upper edge; complete openings if the upstream torso is uncut.
4. **Seam stage:** provide the complete, final pre-opened hollow mesh to `TorsoIn` and its actual G-tube opening upper-edge highest point to `GTubeUpperEdge`.
5. Keep `SeamOffset=25` mm and generate `UpperTorso / LowerTorso`; default `Mode=2`. Exclude TEST from FULL exports.
6. Bake both FULL outputs → STL → Bambu Studio slicing/printing.

The upstream [TrachPal_Torso_Customization_V1.ghx](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) was archived separately in commit `3cb0d90`. Initially only the interface contract was recorded; Torso V4 now automates the connection. Its script outputs `ScaledTorso`, `TrachPoint` and `GTubePoint`; the latter two are center points, not opening upper-edge references. Standalone stages can be connected in the same Grasshopper document or transferred through Bake and Set Mesh/Set Point. V4 reuses the unchanged customization script.

**The 25 mm offset, latch dimensions and fit clearances are defined in final millimeters.** Scaling after connector generation would alter offsets, opening sizes, wall thickness and clearances. Regenerate openings, edge reference and seam whenever upstream geometry changes.

| Stage input/output | Requirement |
| --- | --- |
| `TorsoIn` | Complete, unsplit, pre-opened hollow mesh with existing walls and no old interfaces; upright World +Z, mm |
| `GTubeUpperEdge` | Highest point of actual opening edge on the final model; not its center or a point from another scale/translation |
| `SeamOffset` | Default 25 mm along World +Z |
| `UpperTorso / LowerTorso` | Final halves with original R2 FIX1 interface; Bake/export |
| `TestUpper / TestLower` | Original local test coupons; exclude from full exports |

## Files and branches

| Scope | File / record | Status |
| --- | --- | --- |
| Integrated workflow | [Torso V4](../../grasshopper/TrachPal_Torso_V4.ghx) | Connected customization, openings and seam; independent checks, Rhino execution and slicing previews; physical testing pending |
| Standalone seam | [R2 FIX1 Waist +25 mm GHX](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx) | Delivered and archived; independent geometry checks passed; actual mesh, Rhino host, slicing and physical testing of standalone stage pending |
| Usage and validation | [Waist seam guide](R2_FIX1_WAIST_GTubeTop25_R1.md) | Parameters, procedure and limits |
| Source review | [Embedded Python](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) | Exact copy of embedded GHX script |
| Upstream scaling and mapping | [Customization V1](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) | Opened and visually tested in Rhino 8; default depth 0.88; [details](../TORSO_CUSTOMIZATION.md) |
| Historical flexible latch basis | [Original R2 FIX1](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2_FIX1.ghx) | Original bytes retained |
| Historical screw design | [R6 double-rim](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx) | Comparison only; not the selected interface basis |

![Lowered seam on reference torso](../../assets/insert-v5/torso/R2_FIX1_Waist_Preview.png)

The illustration uses the repository reference torso and diagnostic holes reconstructed from historical parameters, not the designer's current model or a verified scaling output. Actual seam height follows the current input edge.

## Upstream loading checks

Reading `grasshopper/TrachPal_Torso_Customization_V1.ghx` at commit `3cb0d90d0dcc05e508e4b8d50fbe2dfee374014f` produced XML error `mismatched tag: line 802, column 2` due to mismatched closing tags. The separate customization session repaired it in commit `d1c592f795df16cc400705d6df79b1a423d9769a`; the re-read passed XML checks. The seam revision did not rewrite it. The designer subsequently opened it in Rhino 8 and previewed the scaled torso and mapped sites, preferring 0.88 after comparing 0.86 (commit `7ec6df1`). Standalone visual testing is complete; clinical site verification remains outstanding. See [Torso Customization](../TORSO_CUSTOMIZATION.md).

## Validation and next steps

[Independent checks JSON](validation/R2_FIX1_Waist_GTubeTop25_R1.json) · [Source comparison](validation/R2_FIX1_Waist_GTubeTop25_R1_source_comparison.json) · [Manifest](../../grasshopper/torso-assembly/manifest_waist_R1.json)

Independent checks cover closure/connectivity, STL round-trip, rhino3dm conversion, final assembly interference, original shoulder retention, surface preservation outside the seam, translation consistency and comparison with original outputs at the old height. Standalone R1 checks did not cover integration. V4 wiring and independent geometry checks are now complete, and the designer later confirmed two-piece Rhino execution and provided slicing previews; actual physical assembly/disassembly and fatigue remain unverified.

- [x] Recheck repaired upstream GHX XML (`d1c592f`).
- [x] Complete standalone Rhino visual test of scaling and site remapping (preferred 0.88).
- [x] Connect scaling, automatic openings, actual outer upper edge and seam in V4; adjustable default 25 mm.
- [ ] Verify final wall thickness, hole diameters and automatic edge on actual input; validate complete workflow.
- [ ] Measure the actual seam offset and confirm complete output without red components on the intended production input.
- [ ] Document physical print orientation, support removal, fit and disassembly results. Slicing settings and estimates are recorded in the two-piece and three-piece guides.
- [ ] Use physical results from the twelve coupons to decide the four-piece design and curved seam intersections.
