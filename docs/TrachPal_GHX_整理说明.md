# TrachPal Grasshopper Definition Organization Notes

Based on `TrachPal_V1_Magnetic_TestBlocks_FIX7.ghx` (original file retained without overwriting).

## 2026-12-02 update: V5 standalone inserts and mold iterations

The material below documents the early full definition and magnetic panel organization; it is not the current entry point for insert printing. Following Freda's November 24 visit, small panels are retained only as demonstration and selection samples. The intended product uses silicone inserts seated directly in customized torso openings.

- [Latest V5.3 GHX (external anti-spill collar)](../grasshopper/TrachPal_V5_3_External_Collar_1202.ghx)
- [V5.0–V5.3 mold versions, parameters, errors and slicing records](INSERT_AND_FUNNEL_PROGRESS.md)

Historical GHX filenames are retained for traceability; product iterations use V5.0–V5.3. Actual assembly, casting and repeated use of the latest version remain unverified.

## Deliverables (historical organization record)

1. `TrachPal_Organized_FULL_V1_WIP.ghx` — Full-feature definition retaining trach/G-tube silicone inserts, molds, funnels, date engraving, torso geometry and V1 modules. Removes old slide rails and unused duplicate panel test chains.
2. `TrachPal_V1_FOCUS_Clean_WIP.ghx` — Dedicated V1 magnetic test definition containing only the upstream dependencies of the four BAKE outputs, for focused debugging of alignment pins and seating features.

## Main modules

| Module | Purpose | Retained items |
|---|---|---|
| 01 TRACH insert | Generate tracheostomy silicone inserts from tube models and parameters | Stoma, Flange, Rear Lip, Silicone Insert |
| 02 TRACH mold | Two-part tracheostomy mold | A/B cavities, Core, alignment pins/holes, pouring inlet, vents |
| 03 NECK torso | Define Neck/Tracheostomy location from torso | Neck point, tangent plane, trach passage/cutter |
| 04 G-TUBE | G-tube insert and torso opening | G tube insert, G torso cutter, G tube silicone insert |
| 05 TRACH finish | Finished tracheostomy casting components | Bayonet funnel, mold engraving, date/tube model |
| 06 G-TUBE mold | G-tube mold outputs | Button pocket, Mold A/B, removable Core |
| 07 V1 controls | Shared parameters for small test sections | Panel W/H, corner radius, fit clearance, step depth, seat clearance, ledge width |
| 08 V1 active | Neck/G-tube connection structures | Round magnet pockets, alignment pins, seating ledge, trach/G-tube openings |
| 08 BAKE | Current small-scale print candidates | Neck frame, Trach panel, G-tube frame, G-tube panel |
| 09 Full torso | Entry point for future full-torso printing | Optional complete torso output, not currently intended for Bake |

## Explicitly removed legacy components

- `ARCHIVE V0 | OLD slide-lock meshes | DO NOT BAKE`: not referenced by any current component.
- Duplicate manual stepped-panel / frame + rectangle cutter test branches (including Front Layer 2mm, Direct Stepped Panel and old Test Frame); their outputs did not feed V1 or the molds.
- Unused `Shell Thickness` slider.
- Five pre-existing invalid Group ID references (group metadata, not wires).

A total of **86** legacy components were removed. V1 parameter sliders still in use were retained even where their old test branches were deleted.

## Current V1 data flow

```text
Torso source mesh ----+--> Neck / trach cutter  --+
                      |                            |
                      +--> G-tube point & cutter --|--------------------------+
                      |                            |                          |
Module W/H, radius, fit clearance, seat/step depth, ledge width               |
                 +--------------------+-------------+                         |
                 v                    v                                       |
            V1 NECK Script        V1 G-TUBE Script                             |
                |       \            |      \                                 |
                v        v           v       v                                |
         Neck frame  Trach-panel  G frame  G-panel                             |
         BAKE 01     BAKE 02      BAKE 03  BAKE 04                              |
```

Each panel also has its trach/G-tube passage subtracted through the `V1 NECK / G-TUBE | subtract passage` node.

## Outstanding issues (not ready to print)

Both V1 Python components still report insufficient clearance at the alignment-pin shoulder patch boundary:

- One local boundary is **1.181 mm** away, with a pin radius of **1.250 mm**.
- Another local boundary is **1.320 mm** away, with a pin radius of **1.250 mm**. Mesh connection clearance is required; exceeding the radius alone does not establish validity.

**This revision only organizes files, removes independent legacy branches and adjusts groups and canvas layout; it does not change the geometry-generation algorithm.** These issues require separate fixes, and mesh operations have not been executed in Rhino 8. Do not Bake/print outputs from red V1 components.

## Suggested opening sequence

1. Open **V1 FOCUS** first and inspect the two V1 Scripts and four Bake nodes to understand the magnetic connection chain.
2. After addressing the pin algorithm, Closed Mesh validity and panel flatness, open **FULL** to check compatibility with trach/G-tube inserts and molds.
3. Both files preserve the original Rhino/Grasshopper data relationships. Renaming is for organization, not proof of successful Boolean operations. The new filenames are independent and do not overwrite the original FIX7.
