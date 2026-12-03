# TrachPal

**Customizable pediatric tracheostomy and feeding-tube caregiver training kit**

Research prototype | Cornell Tech MakerLAB · Weill Cornell Medicine / NewYork-Presbyterian

## Overview

TrachPal supports repeated caregiver practice at the bedside and at home after discharge.

- **Customized torso:** parametric size, chest depth and tube placement.
- **Silicone inserts:** tracheostomy and gastrostomy (G-tube) training regions.
- **Reusable molds:** PLA or clear resin.
- **Current design:** inserts seat directly in the torso; removable panels are demonstration samples only.

> Research prototype, not a clinically validated medical device or substitute for professional training. Clinical collaborators must confirm tube specifications, placement and training suitability.

## Get started

**[Fabrication Guide — step-by-step instructions with screenshots](docs/FABRICATION_GUIDE.md)**

| Download | Purpose |
| --- | --- |
| [Basic Rhino model](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/models/torso_scale_1.0.3dm) | Original torso and two center points |
| [Insert & Mold GHX](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_V5_3_External_Collar_1202.ghx) | Generate silicone reference and V5.3 molds (verified) |
| [Three-Piece Torso GHX](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_Torso_V4_3Pieces.ghx) | Generate openings and three final shells (verified) |

**Workflow:** Configure → confirm tube locations → generate CAD → bake → export STL → slice → print → cast silicone → assemble.

The two GHX files above are the verified versions. Other GHX files in `grasshopper/` are kept as iteration history.

Tools: Rhino 8 + Grasshopper, Bambu Studio (PLA), Formlabs PreForm (resin). Use millimeters.

## Prototype evolution

| Version | Main development | Key learning |
| --- | --- | --- |
| V1 | Trach silicone insert and PLA mold | Improve filling, leakage and fragile connections |
| V2 | Cropped torso, printed funnel | Stabilize the funnel and mold closure |
| V3 | Magnetic removable panels | Retention and demolding need improvement |
| V4 | Clear resin molds, G-tube, full torso | Improve mold visibility, seam fit and locking features |
| V5 (current) | Direct inserts, customizable torso, revised casting molds | Simplify assembly and improve repeatability |

<table>
<tr>
<td width="33%"><img src="assets/v1.jpg" alt="V1 silicone insert and PLA mold"><br><sub>V1 — Initial casting</sub></td>
<td width="33%"><img src="assets/v2.jpg" alt="V2 cropped torso and funnel"><br><sub>V2 — Improved pouring</sub></td>
<td width="33%"><img src="assets/v3.jpg" alt="V3 modular panel experiment"><br><sub>V3 — Magnetic panels</sub></td>
</tr>
<tr>
<td><img src="assets/v1_torso(replaceble panel).jpg" alt="V4 torso with removable panels"><br><sub>V4 — Removable panels</sub></td>
<td><img src="assets/v2_torso(no screw-laydown).jpg" alt="V4 direct insert torso"><br><sub>V4 — Direct inserts</sub></td>
<td><img src="assets/v3_torso(have screw).jpg" alt="V4 torso with screw"><br><sub>V4 — Screw assembly</sub></td>
</tr>
</table>

[Full development history, clinical feedback and design decisions](docs/PROTOTYPE_DEVELOPMENT_HISTORY.md)

## Current design — V5

### 1. Torso customization and assembly

| Parameter | Default / current setting |
| --- | --- |
| Overall scale | 1.00 |
| Chest depth scale (front to back) | 0.88 |
| Waist seam | 25 mm above G-tube opening upper edge |
| Upper side split ratio | 0.50 |
| Final configuration | Upper front + upper back + lower |

<table>
<tr>
<td width="50%"><img src="assets/torso-v4/torso_depth_overlay_086.png" alt="Original and scaled torso overlay"><br><sub>Depth comparison (0.86 intermediate test)</sub></td>
<td width="50%"><img src="assets/torso-v4/torso_depth_preview_086.png" alt="Scaled torso and reference points"><br><sub>Customized torso and mapped points</sub></td>
</tr>
</table>

<img src="assets/guide/bake%20back.png" alt="Baking the upper back shell in Grasshopper" width="720">

*Three-piece torso: baking the upper back shell.*

- Two-piece V4 runs in Rhino; three-piece V4 uses an additional upper front/back split.
- Assemble the upper shells first, then attach the lower torso.
- Three-piece slicing is documented; physical fit and durability still require validation.

[Customization details](docs/TORSO_CUSTOMIZATION.md) · [Two-piece torso](docs/TORSO_V4.md) · [Three-piece torso](docs/TORSO_V4_3PIECES.md) · [Seam development](docs/torso-assembly/V5_TORSO_PROGRESS.md)

### 2. Silicone inserts and molds

| Input | Available settings |
| --- | --- |
| Trach Tube Model dropdown | Shiley 4.0, 4.5, 5.0 PEF; 6.0 PELF |
| G-tube size slider | 12–24 Fr |
| G-tube tract length | Default 15 mm |
| Mold components | Two halves, removable core, funnel and bridge |

| Mold version | Main change |
| --- | --- |
| V5.0 | External bridge replaces fragile twist-lock |
| V5.1 | Locating stops and anti-spill ring |
| V5.2 | Flat outer print faces and improved clamp access |
| V5.3 | External collar and revised funnel clearance |

<img src="models/mold_v5/mold_v5.3_printed.jpg" alt="V5.3 printed mold and pouring assembly" width="620">

*V5.3 printed components and assembled molds.*

**Next test:** direct silicone injection with a wide-tip needleless syringe. Current workflow retains the funnel until injection is tested.

[Mold development and validation](docs/INSERT_AND_FUNNEL_PROGRESS.md) · [Resin mold preparation and casting](docs/RESIN_MOLD_NOTES_EN.md) · [Historical panel tests](docs/PANEL_CONNECTION_TESTS_EN.md)

## Fabrication estimates

### Torso printing

| Layout | PLA | Estimated time |
| --- | ---: | ---: |
| Two-piece | 450.63 g | 14h42m |
| Three-piece, separate upper plates | 482.28 g | 16h45m |
| Three-piece, combined upper plate | 482.78 g | 16h43m |

Recorded H2S settings: PLA Basic, 0.4 mm nozzle, 0.20 mm Standard, Tree (auto) supports at 30°, outer brim 8 mm.

[Full print settings, plate screenshots and comparisons](docs/TORSO_V4_3PIECES.md)

### Material and cost per kit

One kit = one three-piece torso + one trach insert + one G-tube insert.

| Material | Quantity | Estimated cost (USD) |
| --- | ---: | ---: |
| Mixed silicone (+10–15%) | ~10–11.5 mL | $0.76–0.87 |
| Three-piece torso PLA | 482.78 g | $7.24 |
| Both PLA mold sets | 42.75 g | $0.64 |
| Resin mold set (alternative) | 76.62 mL | $7.66 |

| Fabrication method | Estimated cost per kit (USD) |
| --- | ---: |
| PLA torso + new PLA molds + silicone | $8.64–8.76 |
| PLA torso + new resin molds + silicone | $15.66–15.78 |
| PLA torso + reused molds + silicone | $8.00–8.12 |

**Material choice:** Consider clear resin molds for repeated casting. Smoother, transparent surfaces may improve inspection and demolding, increase usable mold cycles and reduce casting failures. Repeat-use testing is still needed.

*Estimates: PLA $15/kg; assumed silicone $76/L and clear resin $100/L. Resin volume is a historical V4 PreForm estimate, not a confirmed V5.3 mold pair. Excludes tubes, equipment, labor, electricity and failed prints.*

[Detailed material estimates and fabrication steps](docs/FABRICATION_GUIDE.md#estimated-materials-and-cost-per-kit) · [Silicone volume by size](docs/PROTOTYPE_DEVELOPMENT_HISTORY.md#v53--silicone-volume-per-insert)

## Configurator prototype

Project → Model → Placement → Kit → Review

![TrachPal configurator](<assets/customize platform.png>)

[Web prototype](web/) — frontend only; illustrative 3D previews, no CAD generation.

## Next steps

- [ ] Confirm anatomical placement, tube fit and insert retention with clinical collaborators.
- [ ] Validate three-piece assembly, seam strength and repeated use.
- [ ] Test V5.3 mold fit, filling, demolding and reuse; compare PLA and resin failure rates.
- [ ] Test syringe injection and transparent airway simulation.
- [ ] Develop a clinician-reviewed configuration and fabrication workflow.

## Documentation

| Topic | Document |
| --- | --- |
| Fabrication tutorial | [Fabrication Guide](docs/FABRICATION_GUIDE.md) |
| Detailed project history | [Prototype Development History](docs/PROTOTYPE_DEVELOPMENT_HISTORY.md) |
| Torso | [Customization](docs/TORSO_CUSTOMIZATION.md) · [Two-piece](docs/TORSO_V4.md) · [Three-piece](docs/TORSO_V4_3PIECES.md) |
| Assembly research | [Torso assembly records](docs/torso-assembly/README.md) |
| Molds and casting | [V5 development](docs/INSERT_AND_FUNNEL_PROGRESS.md) · [Resin notes](docs/RESIN_MOLD_NOTES_EN.md) |
| Historical panel studies | [Connection tests](docs/PANEL_CONNECTION_TESTS_EN.md) |
| CAD organization | [GHX organization](docs/GHX_ORGANIZATION.md) |
| Source files | [Grasshopper](grasshopper/) · [Models](models/) |

## Project references

[ADAPT FigJam board](https://www.figma.com/board/WVrQBBYIgrLo1Vak1fo6MR/ADAPT-TrachPal?node-id=1-2) · [Earlier project files and clinical feedback](https://drive.google.com/drive/folders/1jyOMCNThE_-zcIu-HgztZho-jT1wpwGU)

TrachPal builds on earlier training-model work and ongoing collaboration with clinical partners and Cornell Tech MakerLAB. Review access permissions and project confidentiality before sharing internal materials.
