# TrachPal V5 — Insert, mold and pouring assembly development

Updated: 2026-12-02

Scope: V5 product development after Freda's November 24 visit. Small removable panels are demonstration/selection samples, not the final product architecture. The final direction is silicone inserts fitted directly into customized torso openings. Product-facing mold iterations use V5.0–V5.3; original GHX engineering filenames are retained for traceability.

## Product versions and CAD aliases

| Product version | Original CAD definition | Status |
| --- | --- | --- |
| V5 development baseline | [Insert Only 1202](../grasshopper/TrachPal_Insert_Only_1202.ghx) | Archived standalone baseline with fourth tube preset |
| V5 abandoned experiment | [Reinforced socket](../grasshopper/TrachPal_Insert_Only_Funnel_V2_1202.ghx) | Vent interference; superseded |
| V5.0 | [External bridge (engineering V3)](../grasshopper/TrachPal_Insert_Only_Funnel_V3_Bridge_1202.ghx) | Printed bridge reported to lack longitudinal positioning |
| V5.1 development | [Locating groove (engineering V3.1)](../grasshopper/TrachPal_Insert_Only_Funnel_V3_1_Locating_Groove_1202.ghx) | Add locating rails and anti-spill interface |
| V5.1 development | [Clamp clearance (engineering V3.2)](../grasshopper/TrachPal_Insert_Only_Funnel_V3_2_Clamp_Clearance_1202.ghx) | Shorten legs and rails; restore mesh initialization |
| V5.2 | [Flat print faces (engineering V3.3)](../grasshopper/TrachPal_Insert_Only_Funnel_V3_3_Flat_Print_Faces_1202.ghx) | Printed; funnel did not fit over inner ring |
| V5.3 | [External collar](../grasshopper/TrachPal_V5_3_External_Collar_1202.ghx) | Latest candidate; reverse ring/nozzle interface; pending fit and casting tests |

The mapping follows the chronological design sequence and the user's slicer labels. Exact STL-to-GHX provenance for the three screenshot plates is not independently confirmed.

## Bambu Studio slicing records

| Plate label | Model mass | Support mass | Total mass | Estimated total duration | Estimated material cost |
| --- | ---: | ---: | ---: | --- | ---: |
| V5.0 | 15.69 g | No separate support listed | 15.69 g | 42m 11s | 0.25 |
| V5.1 | 15.81 g | 0.09 g | 15.91 g | 50m 35s | 0.25 |
| V5.2 | 15.66 g | No separate support listed | 15.66 g | 42m 49s | 0.25 |

Values transcribed from user-provided screenshots; slicer rounding explains the displayed mass totals. Currency is not identified in the screenshot. These are estimates, not measured print or casting results.

## December 2 session: decisions and debugging

1. The older Full definition reported `V1 panel pin: topologically integrated shoulder is not a valid closed mesh` and `V1 frame socket at (0.00,20.25): no safe shoulder patch fits` (required boundary 1.62–2.60 mm). These are panel connection errors, not proof that the original silicone insert geometry failed.
2. The standalone definition removes the problematic magnetic-panel dependency chain while retaining the insert, mold, core and engraving workflows.
3. Add a fourth dropdown entry: Shiley 6.0 PELF, alongside 4.0, 4.5 and 5.0 PEF. The new CAD preset uses nominal 6.0 mm ID, 8.5 mm OD and 54 mm length. These are values entered in the definition, not independently validated clinical compatibility; verify against the exact tube manufacturer's specification and physical sample before fabrication. Use OD and the original fit logic for the insert passage, not nominal ID alone. Update the size engraving lookup and date (20261202).
4. The user reported that the original twist-lock funnel was unstable and prone to breaking. Its small lug and shallow engagement motivated V2: a raised socket (7.5 mm ID, 11 mm OD, 3.5 mm engagement) and a wider funnel base.
5. V2 produced `Vent is too close to the funnel neck; relocate vent before printing`, followed by `No Brep geometry could be reconstructed`. The second message is consistent with missing upstream geometry. Do not bypass clearance checks to force a print.
6. User selected option C, an external bridge rather than further enlarging the socket or moving the vents. V3 removes roof-collar and seat-cutter dependencies from the final Trach mold path and removes the corresponding G-tube collar/seat operations. The original inlet and vent geometry are retained. Trach and G-tube have separate parametric bridge/funnel generators.

## V5.0 bridge design and fabrication intent

| Feature | CAD target |
| --- | --- |
| Bridge beam thickness | 4 mm |
| External leg thickness | 3.5 mm |
| Leg engagement below mold roof | 10 mm |
| Open height under beam | 5 mm |
| Bearing ledge on each mold edge | 3 mm |
| Funnel upper wall | 2 mm |
| Fit gap | Existing Funnel Fit Gap control, minimum 0.2 mm diametral; half applied per side |
| Span and beam width | Calculated from mold bounds and funnel opening |

The bridge rests on outer roof edges, with external legs limiting lateral movement; the funnel shoulder rests on the bridge and the nozzle meets the pour opening. No fragile locking lug. The bridge is removable and is not a replacement for mold clamps or a verified liquid seal. The nozzle retains an explicit vent-clearance check. Check access around the actual vents and removable core, including under the beam, and verify that the bridge cannot slide along the mold or lift during pouring. The two mold types need not share identical bridge dimensions.

## V5.1 and V5.2 changes

- V5.1: add four stops to locate the bridge longitudinally, and a 1.2 mm raised anti-spill ring with matching funnel recess (0.15 mm radial clearance). Shorten bridge legs from 10 to 4 mm and side rails from 10.85 to 4.35 mm for clamp access.
- V5.2: relocate four stops to the mold roof, 2.5 mm above the roof and 3 mm inward from the outer faces. Their outer faces are coplanar with the original printing faces. Keep the 4 mm bridge legs and anti-spill ring.
- External clamps compress the mold halves; the bridge supports the funnel. Neither the ring nor the bridge is a validated liquid seal.
- The user reported physical bridge instability and the need for clamp access and flat print faces. Full casting performance remains unverified.

## V5.3 — External anti-spill collar

Physical feedback: V5.2 was printed, but its inner male ring was too large for the funnel recess after fabrication. The selected V5.3 reverses the fit: a thin external mold collar receives a straight funnel nozzle. The collar is 1.8 mm high, 0.8 mm thick, with radial clearance at least 0.4 mm (diametral at least 0.8 mm). The nozzle wall is at least 0.8 mm; its bottom is chamfered and nominally 0.10 mm above the roof. The script attempts local collar relief at nearby vents and rejects nozzle interference. Four roof stops, flat printing faces and 4 mm bridge legs are retained. This is a design target, not a tested liquid seal. Both mold types have been updated; Rhino execution, slicing and physical fit are pending.

<img src="../models/mold_v5/mold_v5.3_casting.jpg" alt="V5.3 casting preparation materials" width="620">

*V5.3 casting preparation materials.*

## Final output guide

| Output | Fabricate? |
| --- | --- |
| TRACH Funnel + Bridge (2 parts) | Yes, two separate parts |
| Mold A - Final V5.3 / Mold B - Final V5.3 | Yes, both final engraved Trach mold halves |
| Core Pin | Yes, removable channel former |
| G-TUBE Funnel + Bridge (2 parts) | Yes for G-tube; separate parts |
| G Mold A - Final V5.3 / G Mold B - Final V5.3 | Yes for G-tube |
| G Removable Core - Pull from Front | Yes for G-tube |
| Core Seat Cutter, other cutters, Silicone Insert reference | No; auxiliary or cast-result geometry |

Bake only final outputs. The cast silicone insert itself is not a rigid printed mold part.

## Validation checklist (pending)

- [ ] Open latest V5.3 in Rhino 8 / Grasshopper; verify each tube preset, including 6.0, and both mold types without red components.
- [ ] Verify final engraving, closed Breps / meshes, normals, nonmanifold edges and actual dimensions in mm.
- [ ] Inspect assembled section: nozzle-to-inlet alignment, open vents, core removal path, bridge support and leg clearance.
- [ ] Print only the funnel, bridge and a representative roof coupon first; test seating, rocking, insertion/removal, sliding and clamp compatibility.
- [ ] Test silicone pouring for leaks, trapped air, fill completeness and repeat-use damage before committing to a full mold print.
- [ ] Record material, printer, orientation, gap, actual dimensions and results.

Repository upload and static source-reference checks do not establish Rhino execution, mesh validity at runtime, print success, physical fit, or clinical readiness. No successful V5.3 casting test has been recorded in this session. Research/training prototype only; clinical review remains required.
