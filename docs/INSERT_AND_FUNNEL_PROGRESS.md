# TrachPal — Insert and casting funnel development

Updated: 2026-12-02

Scope: standalone tracheostomy and G-tube silicone inserts, casting molds, removable cores, and pouring hardware. Funnel V1–V3 are independent of the panel V1–V3 tests, overall prototype V1–V5 history, and torso assembly R1–R6.

## Current CAD files

| Definition | Change | Status |
| --- | --- | --- |
| [Insert Only 1202](../grasshopper/TrachPal_Insert_Only_1202.ghx) | Isolate insert/mold workflow from magnetic panel scripts; add 6.0 tube preset | Archived baseline; 280 objects |
| [Funnel V2 — reinforced socket](../grasshopper/TrachPal_Insert_Only_Funnel_V2_1202.ghx) | Raised slip-fit socket, no twist-lock lug | Superseded after user-reported vent interference |
| [Funnel V3 — external bridge](../grasshopper/TrachPal_Insert_Only_Funnel_V3_Bridge_1202.ghx) | Separate funnel and removable external bridge for each mold type | Latest candidate; 278 objects; Rhino and physical validation pending |

V3 commit: [7ae22b3](https://github.com/Daidai1031/TrachPal/commit/7ae22b3afc3c48d3a55c74195333d5acdc41ba33). Earlier files are preserved.

## December 2 session: decisions and debugging

1. The older Full definition reported `V1 panel pin: topologically integrated shoulder is not a valid closed mesh` and `V1 frame socket at (0.00,20.25): no safe shoulder patch fits` (required boundary 1.62–2.60 mm). These are panel connection errors, not proof that the original silicone insert geometry failed.
2. The standalone definition removes the problematic magnetic-panel dependency chain while retaining the insert, mold, core and engraving workflows.
3. Add a fourth dropdown entry: Shiley 6.0 PELF, alongside 4.0, 4.5 and 5.0 PEF. The new CAD preset uses nominal 6.0 mm ID, 8.5 mm OD and 54 mm length. These are values entered in the definition, not independently validated clinical compatibility; verify against the exact tube manufacturer's specification and physical sample before fabrication. Use OD and the original fit logic for the insert passage, not nominal ID alone. Update the size engraving lookup and date (20261202).
4. The user reported that the original twist-lock funnel was unstable and prone to breaking. Its small lug and shallow engagement motivated V2: a raised socket (7.5 mm ID, 11 mm OD, 3.5 mm engagement) and a wider funnel base.
5. V2 produced `Vent is too close to the funnel neck; relocate vent before printing`, followed by `No Brep geometry could be reconstructed`. The second message is consistent with missing upstream geometry. Do not bypass clearance checks to force a print.
6. User selected option C, an external bridge rather than further enlarging the socket or moving the vents. V3 removes roof-collar and seat-cutter dependencies from the final Trach mold path and removes the corresponding G-tube collar/seat operations. The original inlet and vent geometry are retained. Trach and G-tube have separate parametric bridge/funnel generators.

## V3 design and fabrication intent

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

## Final output guide

| Output | Fabricate? |
| --- | --- |
| TRACH Funnel + Bridge (2 parts) | Yes, two separate parts |
| Mold A - Final / Mold B - Final | Yes, both final engraved Trach mold halves |
| Core Pin | Yes, removable channel former |
| G-TUBE Funnel + Bridge (2 parts) | Yes for G-tube; separate parts |
| G Mold A - Pins / G Mold B - Sockets | Yes for G-tube |
| G Removable Core - Pull from Front | Yes for G-tube |
| Core Seat Cutter, other cutters, Silicone Insert reference | No; auxiliary or cast-result geometry |

Bake only final outputs. The cast silicone insert itself is not a rigid printed mold part.

## Validation checklist (pending)

- [ ] Open V3 in Rhino 8 / Grasshopper; verify each tube preset, including 6.0, and both mold types without red components.
- [ ] Verify final engraving, closed Breps / meshes, normals, nonmanifold edges and actual dimensions in mm.
- [ ] Inspect assembled section: nozzle-to-inlet alignment, open vents, core removal path, bridge support and leg clearance.
- [ ] Print only the funnel, bridge and a representative roof coupon first; test seating, rocking, insertion/removal, sliding and clamp compatibility.
- [ ] Test silicone pouring for leaks, trapped air, fill completeness and repeat-use damage before committing to a full mold print.
- [ ] Record material, printer, orientation, gap, actual dimensions and results.

Repository upload and static source-reference checks do not establish Rhino execution, mesh validity at runtime, print success, physical fit, or clinical readiness. No successful V3 casting test has been recorded in this session. Research/training prototype only; clinical review remains required.
