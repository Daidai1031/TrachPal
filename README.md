# TrachPal

**A modular, parametric pediatric tracheostomy and feeding-tube caregiver training kit**  
*Prototype development · Digital fabrication · Work in progress*

## Overview

TrachPal explores how low-cost, reproducible physical models can help caregivers practice pediatric tracheostomy care. The project builds on earlier work with the Cornell Tech MakerLAB and clinicians at Weill Cornell Medicine / NewYork-Presbyterian. The intended experience combines an introduction from clinical staff with opportunities for repeated practice at the bedside and, eventually, at home after discharge.

The current prototype combines a 3D-printed torso or small torso test section with removable panels and cast-silicone inserts. We use **Rhino + Grasshopper** to develop adjustable geometry, and **FDM and resin 3D printing** to prototype parts and silicone molds.

**This repository documents design experiments and fabrication files. TrachPal is a research prototype, not a clinically validated medical device or a substitute for professional training.** Clinical collaborators must review anatomical locations, tube compatibility, training tasks, and any proposed caregiver-facing use.

## 2026-12-02 — Standalone inserts and external bridge funnel

The current insert/mold fabrication track is independent of the panel connection tests and the full torso assembly. The standalone definition adds the Shiley 6.0 PELF preset alongside the previous 4.0/4.5/5.0 PEF entries. The original twist-lock was reported unstable and fragile; the raised socket V2 encountered vent interference in Grasshopper. The selected V3 uses a separate external bridge and funnel for each mold type, preserving the pour and vent layout without a roof collar.

- [Latest insert and bridge funnel GHX](grasshopper/TrachPal_Insert_Only_Funnel_V3_Bridge_1202.ghx)
- [Insert and funnel progress, version history and print checklist](docs/INSERT_AND_FUNNEL_PROGRESS.md)

V3 is committed to GitHub but still requires Rhino execution and physical casting tests. The older definitions remain available. Funnel version numbers are separate from panel and overall prototype version numbers.

## 2026-11-17–18 — Full torso assembly session

A separate full-torso prototype track now uses an already-opened hollow torso mesh, direct silicone inserts, compact mating rings, six locator pins, small rigid front stops, and one rear screw/nut. The latest archived definition is **R6**; the upper half has coplanar print footprints and a second inner receiving rim.

- [Torso assembly documentation and latest GHX](docs/torso-assembly/README.md)
- [Conversation record](docs/torso-assembly/SESSION_2026-11-17_18.md) · [Decisions](docs/torso-assembly/DECISIONS.md) · [Version history](docs/torso-assembly/VERSION_HISTORY.md)
- [Printing, operation, and validation limits](docs/torso-assembly/PRINT_AND_VALIDATION.md)

These **R1–R6 torso assembly revisions are distinct from the V1–V5 project history and the V1/V2/V3 panel tests below**. Early failed or superseded GHX files are retained for traceability. Independent mesh checks and the user's reports of no red components do not establish physical fit, strength, or clinical readiness. The existing modular-panel experiments and Markdown records remain available.

## Design goals

- **Repeatable practice:** provide a tactile training surface that supports repeated tube-handling exercises.
- **Modularity:** replace tracheostomy and, where appropriate, gastrostomy (G-tube) training modules without reprinting an entire torso.
- **Reliable fabrication:** reduce silicone leaks, incomplete fills, broken mold connectors, and difficult demolding.
- **Robust assembly:** secure panels against movement during insertion and removal of practice tubing, while keeping the panel flush with the torso.
- **Traceability:** engrave relevant dimensions and fabrication dates on molds/models and track digital changes in GitHub.
- **Parametric customization:** eventually generate supported configurations from clinically confirmed locations, device specifications, and fabrication parameters.

## Prototype evolution

The versions below describe **physical design iterations**, not software releases or validated milestones.

### V1 — Silicone insert + PLA mold (tracheostomy only)

**Built:** An initial tracheostomy-region silicone insert cast using a two-part PLA mold.

**Observed problems:**
- Silicone was poured through an improvised plastic-bottle funnel. The setup was messy and prone to leaking.
- Filling often required manually pressing the mold together and tapping the table to help silicone flow; some casts filled only part of the cavity.
- The connecting feature between the left and right mold halves frequently fractured.

**Lesson:** A controlled filling path and stronger, repeatable mold assembly are essential.

### V2 — Small torso test section + improved pour setup

**Built:** A small cropped torso section containing a single panel, rather than printing the entire torso. A printed funnel was added to improve silicone casting. Hot glue sealed leaking seams, and rubber bands held the mold halves together.

**Observed problems:**
- The printed funnel did not stand securely on its own and still needed to be held during pouring.
- The design had not yet established a reliable method for swapping inserts of different configurations or sizes.

**Lesson:** The funnel needs a positive attachment mechanism, and the training insert should be replaceable.

### V3 — Modular panels + magnetic attachment

**Built:** Replaceable panels on a small torso section, with magnetic attachment experiments. The funnel-to-mold connection was revised with a circumferential collar/lip to improve seating.

**Observed problems:**
- The funnel remained unstable during pouring.
- Magnetic retention was too weak: the small panel could detach when a practice tube was inserted or removed.
- Silicone stuck during demolding and was difficult to release by hand.
- Mold connection features still broke.
- Mold identification became cumbersome; sizes were marked in pencil across many physical parts.

**Lesson:** Retention, positive alignment, mold release, and version identification need to be designed into the system rather than improvised during assembly.

### V4 — Resin molds, locking funnel, G-tube module, and full torso trial

**Built / explored:**
- Resin-printed molds to improve visibility into the filling process and investigate greater mold rigidity compared with PLA.
- Resin post-processing: removing supports, sanding with progressively finer grits, and applying shellac.
- Mold-release spray before casting; clamps in place of hand pressure or rubber bands.
- Tapered mold alignment features in place of fragile cylindrical connectors.
- A funnel attachment with an insert-and-twist locking concept.
- A G-tube opening and corresponding casting mold.
- A first full-torso print, split into two sections to address print size, with a perimeter mating lip and a screw for assembly.
- Engraved dates and relevant dimensions/parameters for part identification.

**Observed problems still unresolved:**
- The front of the two-part torso did not close completely.
- Panel-to-torso retention was still unreliable.
- The small feature on the funnel twist-lock was fragile and could break.
- Mold release and demolding still require consistent testing; a resin mold does not by itself establish a successful casting process.

**Design consideration:** The torso can be assembled by the fabrication/clinical team; caregivers should not need to assemble the torso themselves. Different split and joining strategies may be needed for different configurations.

### V5 — Connection-method comparison + GitHub workflow (historical panel track)

**Focus at that stage:** Use the successful *small torso section + panel* test scale to compare three connections before reprinting a complete torso.

| Test | Connection concept | Main evaluation questions |
| --- | --- | --- |
| **A — Magnetic** | Round magnet pockets + locating pins + seating ledge | Does the panel stay flush and resist tube insertion/removal without slipping or detaching? |
| **B — Battery-cover snap** | Fixed hooks on one side + releasable flexible latch on the other | Can it be assembled and released reliably without broken clips? |
| **C — Slide lock + magnets** | Mushroom-head pins and keyhole slots with magnetic assistance | Does the panel remain flush and resist dislodgement while allowing release? |

**Shared requirements:** The panel perimeter and torso opening must match; the panel must not sink or leave a pronounced upper gap; alignment and depth stops must be independent of the retaining mechanism.

**Known modeling blocker:** The V1 magnetic Grasshopper definition currently reports errors when constructing the locating-pin mesh patch (`patch boundary too close to the feature`). The test parts are **not yet print-ready**. The error must be fixed, and closed meshes, socket alignment, assembly clearance, and flush seating must be checked in Rhino before printing.

See [actual panel test designs and unresolved issues](docs/PANEL_CONNECTION_TESTS.md) for the detailed history.

## Current CAD and fabrication workflow

1. Start with an appropriate torso reference and define the tracheostomy and/or G-tube training regions.
2. Generate a cropped test section or full torso, panel openings, matching panels, and insert/mold geometry in **Rhino + Grasshopper**.
3. Add the selected connection mechanism, mold alignment, pouring features, and engraved fabrication identifiers.
4. Check dimensional fit, minimum wall thickness, mesh closure, part interference, and print orientation.
5. Export STL files and prepare them in **Bambu Studio** (FDM) or **Formlabs PreForm** (resin), as appropriate.
6. Print, post-process, cast silicone with a suitable release process, then document assembly and repeat-use testing.
7. Record defects and changes before moving to the next iteration.

STL does not encode units: **all model dimensions should be checked in millimeters** before fabrication. Each design change should be verified physically rather than assumed to transfer between PLA, other FDM materials, and resin.

## Repository contents

Initial files being organized for version control:

```text
TrachPal/
├── README.md
├── grasshopper/
│   ├── TrachPal_Full.ghx
│   ├── TrachPal_Insert_Only_1202.ghx
│   ├── TrachPal_Insert_Only_Funnel_V2_1202.ghx
│   ├── TrachPal_Insert_Only_Funnel_V3_Bridge_1202.ghx
│   └── TrachPal_V1_Magnetic.ghx
├── models/
│   ├── torso_basic.stl
│   ├── trach_center.3dm
│   └── gtube_center.3dm
├── docs/
│   ├── INSERT_AND_FUNNEL_PROGRESS.md
│   ├── TrachPal_GHX_整理说明.md
│   ├── TrachPal_CLEANUP_AUDIT.json
│   ├── DEBUG_LOG.md                 # planned
│   └── CHANGELOG.md                 # planned
└── tests/                            # planned: print/fit logs
```

The tree describes the **intended layout**; some files may still be in the repository root until reorganized. The `TrachPal_Full.ghx` definition retains more of the torso, mold, and insert workflow; the `TrachPal_V1_Magnetic.ghx` definition isolates the V1 magnetic-panel test. Both are works in progress. `.ghx` is Grasshopper's XML format and is convenient for reviewing code and component changes; `.gh` is its binary alternative.

## Development priorities

- [ ] Resolve the locating-pin mesh-patch errors in the magnetic-panel test definition.
- [ ] Verify a closed, printable torso test section and matching flush panel, with no vertical sinking.
- [ ] Print and evaluate magnetic, battery-cover snap, and slide-lock variants under the same test conditions.
- [ ] Measure assembly force, resistance to dislodging, repeated-use wear, visible gaps, and part failures.
- [ ] Validate the V3 external bridge funnel in Rhino and test stability, vent clearance and leakage during silicone pouring.
- [ ] Improve resin mold demolding and document a repeatable release/coating/clamping process.
- [ ] Revisit the full-torso split and joining mechanism after the panel connection is selected.
- [ ] Define a consistent system for engraved part dates, dimensions, and revision IDs.
- [ ] Explore a clinician-reviewed configuration workflow for supported tracheostomy and G-tube setups.

## Longer-term direction

The proposed workflow is **configure → clinician confirms trach/G-tube locations → generate models and molds → fabricate → introduce the kit in hospital → continue guided practice at home**. Potential future features include a web-based configuration interface and a unique QR code linking each fabricated model to its version and training resources. These are **planned capabilities, not available features**.

NG-tube training has also been discussed as a possible additional configuration, but its training tasks and geometry require separate clinical requirements and are not part of the current validated prototype scope.

## Project references

- [ADAPT — TrachPal FigJam project board](https://www.figma.com/board/WVrQBBYIgrLo1Vak1fo6MR/ADAPT-TrachPal?node-id=1-2)
- [Earlier TrachPal project files and clinical feedback (Google Drive)](https://drive.google.com/drive/folders/1jyOMCNThE_-zcIu-HgztZho-jT1wpwGU)

Some reference materials may require access permission. Review permissions and clinical/project confidentiality before publishing the repository or adding photographs, patient-specific information, or internal documents.

## Acknowledgment and project status

TrachPal builds on earlier pediatric tracheostomy training-model work and ongoing conversations among clinical collaborators and the Cornell Tech MakerLAB. This repository records an evolving design and fabrication process; inclusion of a prototype or experiment does not imply clinical approval, safety validation, or readiness for caregiver distribution.
