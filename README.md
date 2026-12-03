# TrachPal

**A customizable, parametric pediatric tracheostomy and feeding-tube caregiver training kit**  
*Prototype development · Digital fabrication · Work in progress*

## Overview

TrachPal explores how low-cost, reproducible physical models can help caregivers practice pediatric tracheostomy care. The project builds on earlier work with the Cornell Tech MakerLAB and clinicians at Weill Cornell Medicine / NewYork-Presbyterian. The intended experience combines an introduction from clinical staff with opportunities for repeated practice at the bedside and, eventually, at home after discharge.

The current product direction combines a customized 3D-printed torso with cast-silicone inserts seated directly in its openings. Small removable-panel prototypes are retained as demonstration and selection samples, rather than the intended final product. We use **Rhino + Grasshopper** to develop adjustable geometry, and **FDM and resin 3D printing** to prototype parts and silicone molds.

**This repository documents design experiments and fabrication files. TrachPal is a research prototype, not a clinically validated medical device or a substitute for professional training.** Clinical collaborators must review anatomical locations, tube compatibility, training tasks, and any proposed caregiver-facing use.

## Design goals

- **Repeatable practice:** provide a tactile training surface that supports repeated tube-handling exercises.
- **Customization:** select the appropriate tracheostomy and/or gastrostomy (G-tube) configuration and fabricate a matching torso and silicone inserts.
- **Reliable fabrication:** reduce silicone leaks, incomplete fills, broken mold connectors, and difficult demolding.
- **Robust assembly:** retain silicone inserts directly in the torso openings and provide a stable, compact torso assembly.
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
- A first full-torso print, split into two sections to address print size, with a perimeter mating lip and a screw for assembly.
- Engraved dates and relevant dimensions/parameters for part identification.

**Observed problems still unresolved:**
- The front of the two-part torso did not close completely.
- Panel-to-torso retention was still unreliable.
- The small feature on the funnel twist-lock was fragile and could break.
- Mold release and demolding still require consistent testing; a resin mold does not by itself establish a successful casting process.

**Design consideration:** The torso can be assembled by the fabrication/clinical team; caregivers should not need to assemble the torso themselves. Different split and joining strategies may be needed for different configurations.

<table>
  <tr>
    <td align="center" valign="bottom"><img src="assets/v1_torso(replaceble panel).jpg" alt="V4 torso with replaceable panels" width="250"><br><sub>With replaceable panels (trach and G-tube)</sub></td>
    <td align="center" valign="bottom"><img src="assets/v2_torso(no screw-laydown).jpg" alt="V4 torso without panel or screw" width="250"><br><sub>No panel, no screw</sub></td>
    <td align="center" valign="bottom"><img src="assets/v3_torso(have screw).jpg" alt="V4 torso without panel, with screw" width="190"><br><sub>No panel, with screw</sub></td>
  </tr>
</table>

*V4: first full-torso prints, each split into two sections. Left: neck (trach) and G-tube replaceable panels. Middle and right: no panel, with the silicone insert fitted directly in the opening, assembled without and with a screw.*

**Panel decision:** We first planned to give caregivers a torso without panels, and to give trainers a torso with swappable panels so that sizes could be changed during teaching. In testing, inserting and removing a tube takes enough force to pull the panel out of the torso, which makes it hard to practise the real feel of the procedure. The V4 torsos above were all made in this stage.

### V5 — Customized full torso and improved silicone casting (current)

#### Early V5 — Panel connection studies

Small torso sections and removable panels were used to compare magnetic retention, battery-cover snap fits, and slide locks with magnets. These experiments informed alignment, seating depth and resistance to dislodgement, but are no longer the intended final product architecture.

[Panel connection experiments and historical CAD](docs/PANEL_CONNECTION_TESTS.md)

**V5 decision:** Because panels are too easily pulled out during tube handling, V5 no longer pursues the removable-panel approach. Panels remain only as small samples for demonstration and configuration selection. The V5 torso has not been fabricated yet; the torso photos above are V4.

![Panel connection tests: V1 magnetic, V2 snap fit, V3 slide lock|700](assets/diagrams/connection_concepts.svg)

#### Full torso assembly — November 17–18

The full torso prototype uses an already-opened hollow torso, compact mating rings, six locating pins, rigid front stops and one rear screw/nut. The R6 revision includes coplanar upper-half print footprints and a second inner receiving rim.

[Full torso assembly: latest CAD, decisions and validation](docs/torso-assembly/README.md)

#### Product direction — November 24, Freda's Visit

Following [Freda's visit on November 24](https://drive.google.com/drive/folders/1ALIB0cXzcmaz_qWTBq2KKIiyFqhWOT_Y), the team decided not to develop small removable panels as the final product. Small samples remain useful for demonstrating options and helping prospective users or purchasers choose configurations. The intended final kit uses silicone inserts fitted directly into the corresponding openings of the customized torso, without an intermediate removable panel.

#### Hands-on feedback after Freda's demonstration

After a hands-on trial of the torso, further problems were identified. They are listed in the planned order of work.

1. **Lower the upper/lower split line.** The current split sits too high, so pressing on the torso during practice can push it apart into two halves. The line should move down, to about 2.5 cm above the upper edge of the G-tube opening.
2. **Add side split lines for packaging.** The kit may ship as a small box that users assemble. Cutting along the sides turns the two-piece torso into four pieces, which is easier to pack and hand out. This will be tested together with an alternative that relies on the lowered split line: the lower part slides directly into the upper torso. Both options will be kept and compared.
3. **Scale the chest height.** The chest area of the current child model is slightly too tall. It will be scaled down vertically (flattened) to better match a typical child's proportions.
4. **Simulate the airway.** A transparent tube could connect to the back of the tracheostomy insert to represent the airway, so that a caregiver practising suction can see how deep the catheter should go.

All four are design intentions from the trial, not yet modelled or tested. Final proportions, split positions and tube dimensions should be confirmed with clinical collaborators.

#### Mold and funnel iterations — December 2

The standalone Grasshopper definition isolates silicone insert and mold fabrication from the historical panel experiments. A fourth tracheostomy tube preset (6.0) was added alongside 4.0, 4.5 and 5.0. The earlier twist-lock funnel was fragile; a raised socket experiment was abandoned after vent interference. The subsequent iterations change both the mold and the pouring assembly, so they are numbered as V5 product subversions rather than separate funnel releases.

| Product version | Main changes | Bambu Studio estimate |
| --- | --- | --- |
| **V5.0** | External removable bridge replaces fragile twist-lock; separate funnel, core and two mold halves. | 42m 11s; 15.69 g |
| **V5.1** | Add bridge locating stops and a shallow anti-spill ring with matching funnel recess; shorten bridge legs and stops to accommodate external clamps. | 50m 35s; 15.91 g including 0.09 g support |
| **V5.2** | Move four locating stops to the mold roof, keeping outer print faces flush; retain short bridge legs, anti-spill interface and clamp access. | 42m 49s; 15.66 g |
| **V5.3** | Reverse the anti-spill interface: a thin raised collar surrounds the funnel nozzle, with increased slip clearance and local vent relief. | Pending slicing |

The estimates are from the three user-provided Bambu Studio previews, not measured print results. The association of V5.1 with the intermediate locating-stop/short-leg CAD revisions and V5.2 with the roof-stop revision follows the design sequence; the exact exported STL provenance has not been independently confirmed.

<table>
  <tr>
    <td align="center"><img src="assets/v5/v5.0_bambu-slicing.png" alt="V5.0 Bambu Studio slicing preview" width="260"><br><sub>V5.0 — 42m 11s; 15.69 g</sub></td>
    <td align="center"><img src="assets/v5/v5.1_bambu-slicing.png" alt="V5.1 Bambu Studio slicing preview" width="260"><br><sub>V5.1 — 50m 35s; 15.91 g</sub></td>
    <td align="center"><img src="assets/v5/v5.2_bambu-slicing.png" alt="V5.2 Bambu Studio slicing preview" width="260"><br><sub>V5.2 — 42m 49s; 15.66 g</sub></td>
  </tr>
</table>

- [Latest V5.3 mold and pouring assembly GHX](grasshopper/TrachPal_V5_3_External_Collar_1202.ghx)
- [V5 mold development: CAD aliases, debugging, slicing and validation](docs/INSERT_AND_FUNNEL_PROGRESS.md)

The bridge prototype was physically printed and its lack of longitudinal positioning was reported. V5.2 was also printed; the user reported that printing tolerances prevented the funnel from fitting over the inner ring. V5.3 reverses the interface to an external collar; fit and casting remain unverified. The latest designs have slicing-preview evidence, but complete Rhino checks across presets, fit, leakage and repeat-use casting remain to be verified.

## Detailed notes

- Resin mold notes ([English](docs/RESIN_MOLD_NOTES_EN.md) · [中文](docs/RESIN_MOLD_NOTES.md)) — V4 resin printing, post-processing, coating, and casting observations.
- Panel connection tests ([English](docs/PANEL_CONNECTION_TESTS_EN.md) · [中文](docs/PANEL_CONNECTION_TESTS.md)) — V1 magnetic vs. V2 battery-cover snap vs. V3 slide-lock comparison.

## Current CAD and fabrication workflow

1. Start with an appropriate torso reference and define the tracheostomy and/or G-tube training regions.
2. Generate the customized full torso with direct insert openings and matching insert/mold geometry in **Rhino + Grasshopper**; use cropped samples only for demonstration or testing.
3. Add torso assembly features, mold alignment, bridge-supported pouring hardware, and engraved fabrication identifiers.
4. Check dimensional fit, minimum wall thickness, mesh closure, part interference, and print orientation.
5. Export STL files and prepare them in **Bambu Studio** (FDM) or **Formlabs PreForm** (resin), as appropriate.
6. Print, post-process, cast silicone with a suitable release process, then document assembly and repeat-use testing.
7. Record defects and changes before moving to the next iteration.

STL does not encode units: **all model dimensions should be checked in millimeters** before fabrication. Each design change should be verified physically rather than assumed to transfer between PLA, other FDM materials, and resin.

## Repository contents

| Resource | Purpose |
| --- | --- |
| [grasshopper/](grasshopper/) | Parametric CAD definitions, including historical experiments and current V5 mold revisions |
| [models/](models/) | Torso and placement reference geometry |
| [V5 mold progress](docs/INSERT_AND_FUNNEL_PROGRESS.md) | Product subversions, original CAD filenames and fabrication checks |
| [Torso assembly](docs/torso-assembly/README.md) | R1–R6 engineering revisions and assembly records |
| [Panel connection tests](docs/PANEL_CONNECTION_TESTS.md) | Historical sample and mechanism studies |
| [GHX organization](docs/TrachPal_GHX_整理说明.md) | Historical Grasshopper component organization |

Original GHX filenames retain their engineering revision identifiers for traceability; V5.0–V5.3 are the product-facing mold iteration labels.

## Configurator web prototype

A frontend-only kit configurator (see [web/](web/)) walks through five stages: Project, Model, Placement, Kit, and Review. It previews the torso, tube sites, and silicone mold reference meshes in 3D. It is a research prototype: the geometry is illustrative, not anatomically accurate, and it does not generate CAD.

![TrachPal kit configurator: Stage 01 Create project](<assets/customize platform.png>)

*Configurator, Stage 01 (Create project): 3D torso preview with trach and G-tube sites.*

## Development priorities

- [ ] Verify direct silicone insert fit and retention in the customized torso openings.
- [ ] Verify the R6 torso assembly, including flush mating surfaces and rear fastening.
- [ ] Move the upper/lower torso split down, to about 2.5 cm above the upper edge of the G-tube opening, so pressing does not separate the halves.
- [ ] Add side split lines (four-piece torso) for boxed packaging, and test the lowered-split option where the lower part slides into the upper torso.
- [ ] Scale the chest height down to better match a child's proportions.
- [ ] Prototype a transparent airway tube connected to the tracheostomy insert to show suction depth.
- [ ] Validate V5.3 mold, bridge and funnel geometry across supported tube presets.
- [ ] Test bridge positioning, clamp access, vent clearance, injection leakage and demolding.
- [ ] Document repeatable fabrication settings and actual print/casting results.
- [ ] Confirm tube specifications, anatomical placement and configuration with clinical collaborators.
- [ ] Retain small panel samples for demonstration and selection, not as a requirement for the final product.
- [ ] Explore a clinician-reviewed configuration workflow.

## Longer-term direction

The proposed workflow is **configure → clinician confirms trach/G-tube locations → generate models and molds → fabricate → introduce the kit in hospital → continue guided practice at home**. Potential future features include a web-based configuration interface and a unique QR code linking each fabricated model to its version and training resources. These are **planned capabilities, not available features**.

NG-tube training has also been discussed as a possible additional configuration, but its training tasks and geometry require separate clinical requirements and are not part of the current validated prototype scope.

## Project references

- [ADAPT — TrachPal FigJam project board](https://www.figma.com/board/WVrQBBYIgrLo1Vak1fo6MR/ADAPT-TrachPal?node-id=1-2)
- [Earlier TrachPal project files and clinical feedback (Google Drive)](https://drive.google.com/drive/folders/1jyOMCNThE_-zcIu-HgztZho-jT1wpwGU)

Some reference materials may require access permission. Review permissions and clinical/project confidentiality before publishing the repository or adding photographs, patient-specific information, or internal documents.

## Acknowledgment and project status

TrachPal builds on earlier pediatric tracheostomy training-model work and ongoing conversations among clinical collaborators and the Cornell Tech MakerLAB. This repository records an evolving design and fabrication process; inclusion of a prototype or experiment does not imply clinical approval, safety validation, or readiness for caregiver distribution.
