# TrachPal

**A modular, parametric pediatric tracheostomy and feeding-tube caregiver training kit**

## Overview

TrachPal explores how low-cost, reproducible physical models can help caregivers practice pediatric tracheostomy care. The project builds on earlier work with the Cornell Tech MakerLAB and clinicians at Weill Cornell Medicine / NewYork-Presbyterian. The intended experience combines an introduction from clinical staff with opportunities for repeated practice at the bedside and, eventually, at home after discharge.

The current prototype combines a 3D-printed torso or small torso test section with removable panels and cast-silicone inserts. We use **Rhino + Grasshopper** to develop adjustable geometry, and **FDM and resin 3D printing** to prototype parts and silicone molds.

**This repository documents design experiments and fabrication files. TrachPal is a research prototype, not a clinically validated medical device or a substitute for professional training.** Clinical collaborators must review anatomical locations, tube compatibility, training tasks, and any proposed caregiver-facing use.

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

![V1: PLA mold halves, a failed cast, and a cleaner insert](assets/v1.jpg)
*V1: two-part mold (left), a cracked, incompletely filled cast (middle), and a cleaner insert (right).*

### V2 — Small torso test section + improved pour setup

**Built:** A small cropped torso section containing a single panel, rather than printing the entire torso. A printed funnel was added to improve silicone casting. Hot glue sealed leaking seams, and rubber bands held the mold halves together.

**Observed problems:**
- The printed funnel did not stand securely on its own and still needed to be held during pouring.
- The design had not yet established a reliable method for swapping inserts of different configurations or sizes.

**Lesson:** The funnel needs a positive attachment mechanism, and the training insert should be replaceable.

![V2: printed funnel, mold halves, and a cast insert on a torso section](assets/v2.jpg)
*V2: printed funnel, mold halves, and a cast insert on a cropped torso section.*

### V3 — Modular panels + magnetic attachment

**Built:** Replaceable panels on a small torso section, with magnetic attachment experiments. The funnel-to-mold connection was revised with a circumferential collar/lip to improve seating.

**Observed problems:**
- The funnel remained unstable during pouring.
- Magnetic retention was too weak: the small panel could detach when a practice tube was inserted or removed.
- Silicone stuck during demolding and was difficult to release by hand.
- Mold connection features still broke.
- Mold identification became cumbersome; sizes were marked in pencil across many physical parts.

**Lesson:** Retention, positive alignment, mold release, and version identification need to be designed into the system rather than improvised during assembly.

![V3: funnel with collar, mold halves, torso test frame, and cast insert](assets/v3.jpg)
*V3: funnel, mold halves, torso test frame with magnet holes, and a cast insert on its panel.*

### V4 — Resin molds, locking funnel, G-tube module, and full torso trial

**Built / explored:**
- Resin-printed molds to improve visibility into the filling process and investigate greater mold rigidity compared with PLA.
- Resin post-processing: removing supports, sanding with progressively finer grits, and applying shellac.
- Mold-release spray before casting; clamps in place of hand pressure or rubber bands.
- Tapered mold alignment features in place of fragile cylindrical connectors.
- A funnel attachment with an insert-and-twist locking concept.
- A G-tube opening and corresponding casting mold.
- A first full-torso print, split into two sections to address print size, with a perimeter mating lip and a screw for assembly. A full torso is needed, in addition to the small test section, to simulate how a caregiver's hand is placed on the torso during care.
- Engraved dates and relevant dimensions/parameters for part identification.

**Observed problems still unresolved:**
- The front of the two-part torso did not close completely.
- Panel-to-torso retention was still unreliable.
- The small feature on the funnel twist-lock was fragile and could break.
- Mold release and demolding still require consistent testing; a resin mold does not by itself establish a successful casting process.

**Design consideration:** The torso can be assembled by the fabrication/clinical team; caregivers should not need to assemble the torso themselves. Different split and joining strategies may be needed for different configurations.

![V4: full torso printed in two sections with trach and G-tube panels](<assets/v1_torso(replaceble panel).jpg>)
*V4: first full-torso print, split into two sections, with a neck (trach) panel and a G-tube panel.*

### V5 — Connection-method comparison + GitHub workflow (current)

**Current focus:** Use the successful *small torso section + panel* test scale to compare three panel connections before reprinting a complete torso. V1–V3 below are the names of the **connection test variants** (matching the CAD files), not the physical prototype generations above.

| Test | Connection concept | Main evaluation questions |
| --- | --- | --- |
| **V1 — Magnetic + alignment pins** | Four magnet pockets, two locating pins, seating ledge (a variant stacks more magnets on the torso side) | Does the panel stay flush and resist tube insertion/removal? Early test: magnet pull was too weak. |
| **V2 — Battery-cover snap fit** | Two fixed hooks on one side and a flexible release arm on the other (straight cantilever and inverted-U clip variants) | Can it be assembled and released reliably without broken clips? |
| **V3 — Slide lock + magnets** | Four mushroom-head pins on the panel enter keyhole slots in the torso, then slide 2.4 mm to lock; magnets assist | Does it lock firmly, release by sliding back, and avoid visible gaps or thin-wall failures? |

**Shared requirements:** The panel perimeter and torso opening must match; the panel must not sink or leave a pronounced upper gap; alignment and depth stops must be independent of the retaining mechanism.

**Design question — who needs to remove the panel?** Clinicians/trainers may swap panels often and need a quick, repeatable release. Caregivers usually do not swap and benefit more from a stable, hard-to-dislodge fit. These may end up as two configurations rather than one mechanism (see [Panel connection tests](docs/PANEL_CONNECTION_TESTS.md), section 1.1). This is a hypothesis to confirm with clinical collaborators.

![Panel connection tests: V1 magnetic, V2 snap fit, V3 slide lock|700](assets/diagrams/connection_concepts.svg)

![V1 torso test with replaceable panel](<assets/v1_torso(replaceble panel).jpg>)

*V1 (magnetic): torso test section with a replaceable panel.*

![V2 torso test without screw, laid down](<assets/v2_torso(no screw-laydown).jpg>)

*V2 (snap fit): torso test section without a screw, laid down.*

![V3 torso test with screw](<assets/v3_torso(have screw).jpg>)

*V3 (slide lock): torso test section with screw.*

**Known modeling blockers:** The V3 keyhole-slot cuts have repeatedly produced non-manifold mesh errors, and the V3 frame (48 × 48) does not yet match the V1-reinforced/V2 frame (48 × 78). The earlier V1 locating-pin patch error (`patch boundary too close to the feature`) should be re-checked in Rhino against the latest definition. No test part is **print-ready** until closed meshes, alignment, assembly clearance, and flush seating are verified in Rhino.

## Detailed notes

- Resin mold notes ([English](docs/RESIN_MOLD_NOTES_EN.md) · [中文](docs/RESIN_MOLD_NOTES.md)) — V4 resin printing, post-processing, coating, and casting observations.
- Panel connection tests ([English](docs/PANEL_CONNECTION_TESTS_EN.md) · [中文](docs/PANEL_CONNECTION_TESTS.md)) — V1 magnetic vs. V2 battery-cover snap vs. V3 slide-lock comparison plan.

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
│   └── TrachPal_V1_Magnetic.ghx
├── models/
│   ├── torso_basic.stl
│   ├── trach_center.3dm
│   └── gtube_center.3dm
├── docs/
│   ├── TrachPal_GHX_整理说明.md
│   ├── TrachPal_CLEANUP_AUDIT.json
│   ├── DEBUG_LOG.md                 # planned
│   └── CHANGELOG.md                 # planned
└── tests/                            # planned: print/fit logs
```

The tree describes the **intended layout**; some files may still be in the repository root until reorganized. The `TrachPal_Full.ghx` definition retains more of the torso, mold, and insert workflow; the `TrachPal_V1_Magnetic.ghx` definition isolates the V1 magnetic-panel test. Both are works in progress. `.ghx` is Grasshopper's XML format and is convenient for reviewing code and component changes; `.gh` is its binary alternative.

## Configurator web prototype

A frontend-only kit configurator (see [web/](web/)) walks through five stages: Project, Model, Placement, Kit, and Review. It previews the torso, tube sites, and silicone mold reference meshes in 3D. It is a research prototype: the geometry is illustrative, not anatomically accurate, and it does not generate CAD.

![TrachPal kit configurator: Stage 01 Create project](<assets/customize platform.png>)

*Configurator, Stage 01 (Create project): 3D torso preview with trach and G-tube sites.*

## Development priorities

- [ ] Resolve the V3 keyhole-slot mesh errors and re-check the V1 locating-pin patch in Rhino.
- [ ] Verify a closed, printable torso test section and matching flush panel, with no vertical sinking.
- [ ] Print and evaluate the V1 magnetic, V2 snap-fit, and V3 slide-lock variants under the same test conditions.
- [ ] Measure assembly force, resistance to dislodging, repeated-use wear, visible gaps, and part failures.
- [ ] Strengthen the funnel twist-lock and confirm that it can stay attached during silicone pouring.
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
