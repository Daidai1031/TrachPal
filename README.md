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

The November 17–18 R6 branch uses an already-opened hollow torso, compact mating rings, six locating pins, rigid front stops and one rear screw/nut. R6 remains archived; the December 3 continuation below returns to the user's selected R2 FIX1 elastic snap interface.

[Full torso assembly: latest CAD, decisions and validation](docs/torso-assembly/README.md)

#### Product direction — November 24, Freda's Visit

Following [Freda's visit on November 24](https://drive.google.com/drive/folders/1ALIB0cXzcmaz_qWTBq2KKIiyFqhWOT_Y), the team decided not to develop small removable panels as the final product. Small samples remain useful for demonstrating options and helping prospective users or purchasers choose configurations. The intended final kit uses silicone inserts fitted directly into the corresponding openings of the customized torso, without an intermediate removable panel.

#### Hands-on feedback after Freda's demonstration

After a hands-on trial of the torso, further problems were identified. They are listed in the planned order of work.

1. **Lower the upper/lower split line.** The current split sits too high, so pressing on the torso during practice can push it apart into two halves. The line should move down, to about 2.5 cm above the upper edge of the G-tube opening.
2. **Add side split lines for packaging.** The kit may ship as a small box that users assemble. Cutting along the sides turns the two-piece torso into four pieces, which is easier to pack and hand out. This will be tested together with an alternative that relies on the lowered split line: the lower part slides directly into the upper torso. Both options will be kept and compared.
3. **Adjust chest depth.** The customization direction was clarified on December 3: reduce the front-to-back thickness of the torso, not its vertical height or left-to-right width.
4. **Simulate the airway.** A transparent tube could connect to the back of the tracheostomy insert to represent the airway, so that a caregiver practising suction can see how deep the catheter should go.

These items began as design intentions from the trial. Standalone torso customization and lowered-seam definitions are now available below; airway integration remains a future task. Four-piece junction coupons have been sent for printing, with assembly results pending. Final proportions, split positions and tube dimensions still require review.

#### Parametric torso customization — December 3

A standalone Rhino 8 / Grasshopper definition independently controls overall torso size and anterior–posterior depth before generating openings, wall thickness or assembly seams. The original tracheostomy and G-tube reference points are mapped onto the resized torso using the same geometric transformation.

| Parameter | Preferred default | Effect |
| --- | --- | --- |
| Overall Scale | 1.00 | Uniform XYZ scaling |
| Chest Depth Scale | **0.88** | World Y (front-to-back) depth only; 12% reduction at overall scale 1.00 |

The initial depth factor was 0.78. After visual testing in Rhino, the designer preferred 0.88 for a more natural silhouette. The two screenshots below document an intermediate test at 0.86, not the final default.

<table>
  <tr>
    <td align="center"><img src="assets/torso-v4/torso_depth_overlay_086.png" alt="Original and resized torso overlay" width="440"><br><sub>Original vs. scaled torso — 0.86</sub></td>
    <td align="center"><img src="assets/torso-v4/torso_depth_preview_086.png" alt="Customized torso and mapped reference points" width="440"><br><sub>Customized torso and mapped points — 0.86</sub></td>
  </tr>
</table>

- [Standalone Torso Customization GHX](grasshopper/TrachPal_Torso_Customization_V1.ghx)
- [Customization parameters, visual tests and standalone demo](docs/TORSO_CUSTOMIZATION.md)

The module has been opened and visually tested in Rhino 8. Screenshot uploads are pending. Clinical placement, downstream integration and physical fabrication remain unverified.

#### Lowered snap seam — December 3

The user selected the previously fixed **R2 FIX1 elastic snap interface** for this V5 torso continuation. The new definition keeps its four snap latches and optional four short guides, and regenerates them at a split **25 mm above the upper edge of the G-tube opening**. It still produces two torso halves; the separate four-piece packaging study has not been adopted as the final interface.

**Pipeline order:** torso scaling and trach/G-tube point remapping → final wall/opening generation or verification → lowered-seam definition → Bake/export → slicing. The separate [upstream customization GHX](grasshopper/TrachPal_Torso_Customization_V1.ghx) has been opened and visually tested in Rhino 8, with a preferred depth factor of 0.88. It outputs a scaled torso and remapped centre points; the connected Torso V4 definition is now available below; Rhino execution of the integrated workflow remains pending. The seam definition takes the final complete, pre-opened hollow mesh and a G-tube opening upper-edge point in the same coordinates. A scaled raw torso or a remapped centre point alone is not its complete input. Generate the seam after scaling so that the 25 mm offset, latch dimensions and fit clearances remain in final millimetres.

- [Current lowered R2 FIX1 torso GHX](grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx)
- [V5 torso progress and upstream/downstream contract](docs/torso-assembly/V5_TORSO_PROGRESS.md)
- [Usage and validation notes](docs/torso-assembly/R2_FIX1_WAIST_GTubeTop25_R1.md)

Standalone geometry checks passed on a repository-derived diagnostic model. Rhino host execution of the seam definition, the current actual torso mesh in that definition, upstream scaling integration, slicing and physical fit remain unverified. The original R2 FIX1 and historical R6 files are retained.

#### Torso V4 — Integrated customization, openings and lowered seam

[**TrachPal_Torso_V4.ghx**](grasshopper/TrachPal_Torso_V4.ghx) connects the completed customization module **before** opening and seam generation in one Grasshopper document. Inputs are an original uncut hollow torso and the original trach/G-tube site points. Default Overall Scale is 1.00 and Y Chest Depth Scale is **0.88**. The next stage makes fixed-mm openings, computes the actual **outer** G-tube opening upper edge, and sends it to the preserved R2 FIX1 snap interface.

The **Seam Offset ABOVE GTUBE TOP** slider defaults to **25 mm** and adjusts from **10 to 50 mm**. Opening diameters and connector sizes are applied after scaling. This is a two-piece torso; the four-piece packaging study remains separate. Existing hollow wall thickness is transformed with the mesh rather than regenerated, so local wall checks remain necessary.

- [Torso V4 usage, parameters and validation](docs/TORSO_V4.md)
- [V5 torso progress](docs/torso-assembly/V5_TORSO_PROGRESS.md)

The three stages are wired and seven parameter combinations passed standalone geometry checks. Rhino/Grasshopper execution of the integrated definition, slicing and physical fit remain pending. The standalone customization GHX remains available for its separate demonstration.

#### Torso V4 — Three-piece upper front/back variant

The designer confirmed that the two-piece V4 runs in Rhino. It is retained unchanged. [**Torso V4 3Pieces**](grasshopper/TrachPal_Torso_V4_3Pieces.ghx) adds an upper-only split along the two body sides: upper front, upper back and the original lower torso. Assemble the upper front/back along Y first, then join the complete upper to lower along Z. Original-style R2 side latches and short guides stay away from the waist junction; the lower mesh and waist connection remain as in V4.

[Three-piece use and validation notes](docs/TORSO_V4_3PIECES.md). Independent geometry checks passed. Three-piece slicing previews are now available; full Rhino host validation and physical fit remain pending.

#### Torso V4 — Bambu Studio slicing note (December 3)

- **Observed:** The two-piece upper STL (`torsov4_2pieces_upper_0.88d.stl`) triggered an unsupported-overhang warning for five regions. The three-piece upper shell was also reviewed for print orientation and its limited bed-contact area.
- **User-confirmed adjustment:** Add a **brim with an 8 mm width** in Bambu Studio. This helped with the slicing/setup issue reported during the torso print preparation.
- Recommended starting point for thin, upright torso shells: use an outer brim, 8 mm wide, and inspect the first layer and support coverage in Preview. A brim improves bed adhesion; it does not replace overhang supports.
- December 3 three-piece slicing previews confirm Outer brim (8 mm), brim-object gap 0.1 mm, Tree (auto) support at 30°, and PLA Basic on a Bambu Lab H2S with a 0.4 mm nozzle and 0.20 mm Standard profile. Physical print completion and elimination of every overhang warning remain unconfirmed.

| Three-piece print plate | Total filament | Support filament | Estimated time |
| --- | ---: | ---: | --- |
| Plate 1 — Lower | 107.45 g | 6.32 g | 3h30m |
| Plate 3 — Upper shell | 157.66 g | 26.86 g | 4h56m |
| Plate 4 — Upper shell | 217.17 g | 53.55 g | 8h19m |
| **Total** | **482.28 g** | **86.73 g** | **16h45m** |

[Full slicing parameters, material breakdown and screenshot references](docs/TORSO_V4_3PIECES.md#bambu-studio-slicing-record--2026-12-03). Upper front/back plate mapping is not yet confirmed. These figures are slicer estimates, not measured fabrication results.

**Two-piece vs. three-piece slicing comparison (shared lower torso):**

| Metric | Two-piece | Three-piece | Three-piece increase |
| --- | ---: | ---: | ---: |
| Model filament | 385.62 g | 395.56 g | 9.94 g |
| Support filament | 65.01 g | 86.73 g | 21.72 g |
| Total filament | **450.63 g** | **482.28 g** | **31.65 g (+7.0%)** |
| Filament length | 148.69 m | 159.13 m | 10.44 m |
| Estimated print time | **14h42m** | **16h45m** | **2h03m (+13.9%)** |
| Estimated cost (currency unspecified) | 7.21 | 7.71 | 0.50 (+6.9%) |

Plate 2 (complete upper, two-piece variant): 343.18 g total, including 58.69 g support, 11h12m estimated time. Both totals reuse Plate 1 because the three-piece GHX passes through the original lower torso; identical lower slicing settings are assumed. Most of the additional material is support. Packaging benefits and physical assembly remain to be tested.

![Two-piece upper slicing preview](assets/torso-v4-3pieces/plate2_upper_2pieces.png)

[Two-piece detailed slicing record and comparison](docs/TORSO_V4.md#bambu-studio-two-piece-slicing-record--2026-12-03). Screenshot upload pending.

**Alternative: three-piece upper shells printed together (Plate 5).** The December 3 preview estimates 375.33 g (294.27 g model + 81.06 g support), 123.84 m, 13h13m and cost 6.00 for both upper shells on one plate.

| Complete torso metric | Two-piece (1+2) | Three-piece separate (1+3+4) | Three-piece combined upper (1+5) |
| --- | ---: | ---: | ---: |
| Plates | 2 | 3 | 2 |
| Model filament | 385.62 g | 395.56 g | 395.40 g |
| Support filament | 65.01 g | 86.73 g | 87.38 g |
| Total filament | **450.63 g** | **482.28 g** | **482.78 g** |
| Filament length | 148.69 m | 159.13 m | 159.29 m |
| Estimated time | **14h42m** | **16h45m** | **16h43m** |
| Estimated cost (currency unspecified) | 7.21 | 7.71 | 7.72 |

Combined upper printing saves one plate and 2 minutes versus separate upper printing, at 0.50 g additional filament. Compared with the two-piece torso it adds 32.15 g (7.1%) and 2h01m (13.7%). The primary benefit is fewer print starts and plate changes, not a substantial material or time saving. These are slicer estimates using the same lower plate; physical reliability remains unverified.

![Plate 5 — Both upper shells on one plate](assets/torso-v4-3pieces/plate5_upper_combined.png)

Screenshot upload pending. [Detailed Plate 5 settings and comparison](docs/TORSO_V4_3PIECES.md).

#### Mold and funnel iterations — December 2

The standalone Grasshopper definition isolates silicone insert and mold fabrication from the historical panel experiments. A fourth tracheostomy tube preset (6.0) was added alongside 4.0, 4.5 and 5.0. The earlier twist-lock funnel was fragile; a raised socket experiment was abandoned after vent interference. The subsequent iterations change both the mold and the pouring assembly, so they are numbered as V5 product subversions rather than separate funnel releases.

| Product version | Main changes | Bambu Studio estimate |
| --- | --- | --- |
| **V5.0** | External removable bridge replaces fragile twist-lock; separate funnel, core and two mold halves. | 42m 11s; 15.69 g |
| **V5.1** | Add bridge locating stops and a shallow anti-spill ring with matching funnel recess; shorten bridge legs and stops to accommodate external clamps. | 50m 35s; 15.91 g including 0.09 g support |
| **V5.2** | Move four locating stops to the mold roof, keeping outer print faces flush; retain short bridge legs, anti-spill interface and clamp access. | 42m 49s; 15.66 g |
| **V5.3** | Reverse the anti-spill interface: a thin raised collar surrounds the funnel nozzle, with increased slip clearance and local vent relief. | 42m 1s; 15.28 g |

The estimates are from the four user-provided Bambu Studio previews, not measured print results. The association of V5.1 with the intermediate locating-stop/short-leg CAD revisions and V5.2 with the roof-stop revision follows the design sequence; the exact exported STL provenance has not been independently confirmed.

<table>
  <tr>
    <td align="center"><img src="assets/insert-v5/v5.0_bambu-slicing.png" alt="V5.0 Bambu Studio slicing preview" width="200"><br><sub>V5.0 — 42m 11s; 15.69 g</sub></td>
    <td align="center"><img src="assets/insert-v5/v5.1_bambu-slicing.png" alt="V5.1 Bambu Studio slicing preview" width="200"><br><sub>V5.1 — 50m 35s; 15.91 g</sub></td>
    <td align="center"><img src="assets/insert-v5/v5.2_bambu-slicing.png" alt="V5.2 Bambu Studio slicing preview" width="200"><br><sub>V5.2 — 42m 49s; 15.66 g</sub></td>
    <td align="center"><img src="assets/insert-v5/v5.3_bambu-slicing.png" alt="V5.3 Bambu Studio slicing preview" width="200"><br><sub>V5.3 — 42m 1s; 15.28 g</sub></td>
  </tr>
</table>

- [Latest V5.3 mold and pouring assembly GHX](grasshopper/TrachPal_V5_3_External_Collar_1202.ghx)
- [V5 mold development: CAD aliases, debugging, slicing and validation](docs/INSERT_AND_FUNNEL_PROGRESS.md)

The bridge prototype was physically printed and its lack of longitudinal positioning was reported. V5.2 was also printed; the user reported that printing tolerances prevented the funnel from fitting over the inner ring. V5.3 reverses the interface to an external collar; fit and casting remain unverified. The latest designs have slicing-preview evidence, but complete Rhino checks across presets, fit, leakage and repeat-use casting remain to be verified.

#### Future casting method — Direct syringe injection (December 3)

- Instructor feedback: use a wide-tip, needleless syringe to inject mixed silicone directly into the mold instead of relying on a funnel.
- Current status: a suitable syringe is not yet available, so the current fabrication iteration retains the revised funnel. No further funnel redesign is planned for now.
- [ ] Obtain a wide-tip syringe and check compatibility with the existing fill port.
- [ ] Test slow injection with the mold halves securely clamped and vents open; evaluate leakage, trapped air, fill completeness and demolding. Do not force injection against resistance.
- [ ] If successful, simplify or remove the funnel assembly in a future revision and reassess silicone preparation allowance for syringe dead volume.

#### V5.3 — Silicone volume per insert

Prepare **10–15% extra mixed silicone** to allow for pouring channels and material left in the funnel or mixing container.

| Insert size | Net silicone volume (mL) | Prepare +10% (mL) | Prepare +15% (mL) |
| --- | ---: | ---: | ---: |
| Trach 4.0 | 2.55 | 2.81 | 2.94 |
| Trach 4.5 | 2.47 | 2.72 | 2.84 |
| Trach 5.0 | 2.39 | 2.63 | 2.75 |
| Trach 6.0 | 2.21 | 2.43 | 2.54 |
| G-tube 12 Fr | 7.42 | 8.17 | 8.54 |
| G-tube 14 Fr (default) | 7.36 | 8.10 | 8.47 |
| G-tube 16 Fr | 7.29 | 8.02 | 8.39 |
| G-tube 18 Fr | 7.21 | 7.93 | 8.29 |
| G-tube 20 Fr | 7.12 | 7.83 | 8.19 |

Volumes are per insert, calculated analytically from V5.3 geometry (including the G-tube button pocket at a fixed 15 mm tract length). The preparation columns are estimates, not measured casting consumption; verify against Rhino Volume and physical casting tests.

## Detailed notes

### Torso design and fabrication

| Document | Contents |
| --- | --- |
| [Torso customization](docs/TORSO_CUSTOMIZATION.md) | Overall scale, chest depth (0.88), and site remapping |
| [Torso V4 — Two-piece](docs/TORSO_V4.md) | Integrated customization, automatic openings, waist seam, and slicing |
| [Torso V4 — Three-piece](docs/TORSO_V4_3PIECES.md) | Upper front/back split, assembly, print settings, and three-layout comparison |
| [V5 torso progress](docs/torso-assembly/V5_TORSO_PROGRESS.md) | Design decisions, CAD workflow, and validation status |
| [Standalone lowered waist seam](docs/torso-assembly/R2_FIX1_WAIST_GTubeTop25_R1.md) | R2 FIX1 snap interface, 25 mm offset, and parameters |

### Silicone inserts and casting

| Document | Contents |
| --- | --- |
| [Insert and funnel development](docs/INSERT_AND_FUNNEL_PROGRESS.md) | V5.0–V5.3 molds, funnel revisions, tube presets, and slicing estimates |
| [Resin mold notes](docs/RESIN_MOLD_NOTES.md) | Resin printing, post-processing, coating, and casting observations |

### Historical experiments and engineering records

| Document | Contents |
| --- | --- |
| [Panel connection tests](docs/PANEL_CONNECTION_TESTS.md) | Magnetic, snap-fit, and slide-lock samples |
| [Grasshopper organization](docs/TrachPal_GHX_整理说明.md) | Early component layout, data flow, and legacy cleanup |
| [Torso assembly archive](docs/torso-assembly/README.md) | Historical R1–R6 definitions and documentation index |
| [Design decisions](docs/torso-assembly/DECISIONS.md) | Requirements, rejected concepts, and rationale |
| [Revision history](docs/torso-assembly/VERSION_HISTORY.md) | GHX revisions, status, and file hashes |
| [Printing and validation](docs/torso-assembly/PRINT_AND_VALIDATION.md) | Historical R6 assembly, orientation, support troubleshooting, and checks |
| [November 17–18 session notes](docs/torso-assembly/SESSION_2026-11-17_18.md) | Chronological design discussion and debugging record |

## Current CAD and fabrication workflow

1. Start with an appropriate torso reference and define the tracheostomy and/or G-tube training regions. Complete torso scaling and remap the site points before adding assembly features.
2. Generate or verify final wall thickness, direct insert openings and matching insert/mold geometry in **Rhino + Grasshopper**. Pass the final pre-opened torso and its G-tube opening upper-edge point to the lowered-seam definition; use cropped samples only for demonstration or testing.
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
| [Torso customization](docs/TORSO_CUSTOMIZATION.md) | Overall size, chest depth, point remapping and standalone visual test |
| [Torso assembly](docs/torso-assembly/README.md) | Historical R1–R6 revisions and current V5 lowered R2 FIX1 continuation |
| [Panel connection tests](docs/PANEL_CONNECTION_TESTS.md) | Historical sample and mechanism studies |
| [GHX organization](docs/TrachPal_GHX_整理说明.md) | Historical Grasshopper component organization |

Original GHX filenames retain their engineering revision identifiers for traceability; V5.0–V5.3 are the product-facing mold iteration labels.

## Configurator web prototype

A frontend-only kit configurator (see [web/](web/)) walks through five stages: Project, Model, Placement, Kit, and Review. It previews the torso, tube sites, and silicone mold reference meshes in 3D. It is a research prototype: the geometry is illustrative, not anatomically accurate, and it does not generate CAD.

![TrachPal kit configurator: Stage 01 Create project](<assets/customize platform.png>)

*Configurator, Stage 01 (Create project): 3D torso preview with trach and G-tube sites.*

## Development priorities

- [ ] Verify direct silicone insert fit and retention in the customized torso openings.
- [ ] Verify the current lowered R2 FIX1 waist seam on the final scaled, pre-opened torso; retain R6 as a historical comparison.
- [ ] Validate the implemented split 25 mm above the G-tube opening upper edge in Rhino and physical tests; confirm that pressing does not separate the halves.
- [ ] Add side split lines (four-piece torso) for boxed packaging, and test the lowered-split option where the lower part slides into the upper torso.
- [x] Complete the standalone overall/Y-depth customization and point mapping; preferred depth factor 0.88.
- [ ] Run and physically verify the connected Torso V4 customization → openings → adjustable lowered seam workflow.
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



