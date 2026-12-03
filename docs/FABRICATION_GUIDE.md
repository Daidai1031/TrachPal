# TrachPal — Customization and Fabrication Guide

Rhino 8 + Grasshopper + Bambu Studio | December 2026 | Dingran Dai

## Overview

Customize and fabricate two parts of TrachPal:
- Part A: Silicone inserts and casting molds.
- Part B: Three-piece torso.

Training prototype only. Confirm tube specifications and placement with clinical collaborators.

## Download the base model

[Download the basic Rhino model (Scale 1.0)](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/models/torso_scale_1.0.3dm)

Open the .3dm file in Rhino 8. It includes the original torso and trach/G-tube center points. Work in millimeters.

![Open the base model in Rhino](../assets/guide/open%20the%20base%20model.png)

Type `Grasshopper` in the Rhino command line to launch Grasshopper.

![Launch Grasshopper](../assets/guide/open%20grasshopper.png)

## Supplies and software

Rhino 8, Grasshopper, Bambu Studio, FDM printer, PLA, two-part silicone, mixing cups, stirring sticks, compatible mold release, clamps and PPE. For resin molds, use PreForm and follow the resin manufacturer's instructions.

## Estimated materials and cost per kit

One kit: one torso, one trach insert and one G-tube insert. PLA: $15/kg; silicone: assumed $76/L; clear resin: assumed $100/L.

| Material / part | Quantity | Est. cost (USD) |
| --- | ---: | ---: |
| Trach silicone (net) | 2.21–2.55 mL | $0.17–0.19 |
| G-tube silicone (net) | ~6.9–7.42 mL | $0.52–0.56 |
| Mixed silicone (+10–15%) | ~10–11.5 mL | $0.76–0.87 |
| Three-piece torso (PLA) | 482.78 g | $7.24 |
| Trach mold set (PLA) | 15.28 g | $0.23 |
| G-tube mold set (PLA) | 27.47 g | $0.41 |
| Total PLA, new PLA molds | 525.53 g | $7.88 |
| Resin mold set (alternative) | 76.62 mL | $7.66 |

| Fabrication method | Est. cost per kit (USD) |
| --- | ---: |
| PLA torso + new PLA molds + silicone | $8.64–8.76 |
| PLA torso + new resin molds + silicone | $15.66–15.78 |
| PLA torso + reused molds + silicone | $8.00–8.12 |

**Material choice:** Consider clear resin molds for repeated casting: smoother, transparent surfaces may help inspection and demolding, increase usable mold cycles and reduce casting failures. These advantages still require repeat-use testing.

Preparation allowance: 12 mL mixed silicone; 550–600 g PLA if printing both PLA molds.

*Planning estimates only. Resin volume is from a historical V4 PreForm plate, not a confirmed V5.3 pair. Silicone assumes a 15 mm tract; 24 Fr is extrapolated. Costs exclude tubes, equipment, labor, electricity and failed prints.*

# Part A — Silicone Inserts and Casting Molds

## A1. Open the insert definition

[Download the Insert & Mold Grasshopper file](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_V5_3_External_Collar_1202.ghx)

Open the GHX. The definition generates both the silicone insert (reference) and its casting mold (printable parts).

![Insert and mold definition](../assets/guide/Open%20the%20insert%20definition.png)

## A2. Select the tube size

**Trach:** Use the Tube Model dropdown: Shiley 4.0 PEF, 4.5 PEF, 5.0 PEF or 6.0 PELF. Select 5.0 for this example.

![Select the trach tube model](../assets/guide/Trach%20dropdown.png)

**G-tube:** Adjust the G Tube Fr integer slider (12–24 Fr). Set it to 12 Fr for this example. Verify the actual tube dimensions before fabrication.

![Adjust the G-tube French size slider](../assets/guide/G-tube%20slider.png)

## A3. Bake the trach insert and mold

Create a Rhino layer for the selected size, e.g. `trach_5.0`. Hide the original torso and unrelated layers.

![Create the trach 5.0 layer](../assets/guide/new%20layer%20for%20trach5.0.png)

Bake the Silicone Insert output for reference if needed. Keep it separate from the printable mold geometry.

Right-click **Mold A - Final V5.3** → Bake.

![Bake Mold A; repeat for Mold B](../assets/guide/bake%20trach%20part%20A%28left%29same%20for%20B.png)

In the Attributes dialog, select the corresponding Rhino layer and click OK. Repeat for Mold B.

![Select the trach 5.0 layer](../assets/guide/bake%20trach%20part%20a%28left%29%20to%20corresponding%20layer.png)

Bake **Core Pin**.

![Bake the removable trach core](../assets/guide/bake%20trach%20core.png)

Bake **TRACH Funnel + Bridge (2 parts)**. Keep both parts.

![Bake the trach funnel and bridge](../assets/guide/bake%20the%20funnel.png)

## A4. Bake the G-tube insert and mold

Hide the trach layer. Create and activate `G_12fr`.

![Switch to the G-tube 12 Fr layer](../assets/guide/finish%20trach%20close%20other%20layers%20and%20open%20g_12fr%20layer.png)

Bake **G Silicone Insert - Button Pocket** for reference if needed. Bake **G Mold A - Final V5.3**, **G Mold B - Final V5.3**, and **G Removable Core - Pull from Front** into the G-tube layer.

![Bake G-tube mold halves and core](../assets/guide/bake%20g%20mold%20simlilar%20to%20trach.png)

Bake **G-TUBE Funnel + Bridge (2 parts)**.

![Bake the G-tube funnel and bridge](../assets/guide/bake%20g%20tube%20funnel.png)

Repeat for other tube sizes using new layers. Baked geometry does not update when inputs change.

## A5. Export individual STL files

Hide Grasshopper previews and unrelated layers. Select one baked mold part at a time and run `ExportSelected`.

![Export each baked part individually](../assets/guide/export%20one%20by%20one.png)

Choose STL and name each file by tube size and part, e.g. G12_left.stl.

![Choose STL for the left mold half](../assets/guide/name%20g12%20left%20and%20output%20format%20stl.png)

Repeat for the right half, core, funnel and bridge. Verify closed geometry and millimeter dimensions. Do not export the silicone reference as a rigid print.

![Name the right mold half](../assets/guide/name%20g12%20right.png)

## A6. Prepare and print the molds

Drag the STL files into Bambu Studio. Select your actual printer, nozzle and filament.

![Import mold STL files](../assets/guide/drag%20stl%20files%20into%20bambustudio.png)

Use Auto Orient and Arrange; check the mating surfaces, vents and bed contact manually.

![Orient and arrange mold components](../assets/guide/auto%20orient%20and%20arrange.png)

Click Slice Plate and inspect Preview. Check support requirements; avoid blocking the vents or marking mating faces.

![Inspect the sliced mold plate](../assets/guide/slice.png)

Save the editable .3mf project if needed. Choose Export plate sliced file to save the printer-specific .gcode.3mf, or send the job directly to the printer.

![Export the sliced mold plate](../assets/guide/export%20the%20plate.png)

## A7. Silicone casting

Optional resin mold preparation: import the STL files into Formlabs PreForm, orient the parts and generate supports. Keep cavity and mating surfaces clear of support marks where possible.

![Resin mold preparation in PreForm](../assets/v4_resin_software.png)

*Historical V4 resin mold preparation in PreForm.*

1. Prepare the mold. Remove supports and check the mating faces, core and vents. For resin molds, wash and post-cure as directed by the resin manufacturer.

![Resin mold washing](../assets/v4_resin-molds_wash-basket.jpg)
![UV post-curing](../assets/v4_resin-molds_uv-postcure.jpg)

*Resin molds: washing and UV post-curing (V4).*

2. Finish the mold surfaces. Sand from coarse to fine grit. For clear resin molds, shellac was tested to improve visibility. Check coating compatibility with silicone before use; keep mating faces flat.

![Sandpaper grades](../assets/v4_resin-post_sandpaper-grit.jpg)
![Shellac coating](../assets/v4_resin-post_shellac.jpg)

*Sandpaper and shellac used for resin mold finishing.*

![Rough versus finely sanded and coated resin mold](../assets/v4_resin-mold_sanded-vs-polished-halves.jpg)
![Finished resin mold components](../assets/v4_resin-mold_sanded-parts-set.jpg)

*Rough vs. finished resin surfaces; prepared mold components (V4).*

3. Assemble the mold. Apply compatible mold release as needed. Insert the core, align the halves and clamp them together. Fit the V5.3 bridge and funnel; keep vents open.

4. Mix silicone according to the manufacturer's ratio and working time. Prepare 10–15% extra.

5. Fill slowly through the funnel, or test a suitable wide-tip syringe as an alternative. Watch for leaks, bubbles and incomplete filling.

![Clamped silicone casting test](../assets/v4_resin-mold_cast-test_clamped.jpg)

*Historical V4 casting test with clamps. V5.3 uses a different funnel and bridge.*

6. Cure as directed. Open the mold, remove the core and inspect the silicone insert.

Mixed silicone estimates (including extra): Trach 5.0: 2.63–2.75 mL; G-tube 12 Fr: 8.17–8.54 mL.

See [resin mold notes](RESIN_MOLD_NOTES_EN.md) for post-processing and [mold development](INSERT_AND_FUNNEL_PROGRESS.md) for V5.3 hardware.

# Part B — Customized Three-Piece Torso

## B1. Open the three-piece definition

Return to the original torso layer. Hide the baked insert and mold layers.

![Return to the original torso layer](../assets/guide/back%20to%20torso%20original%20layer.png)

[Download the Three-Piece Torso Grasshopper file](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_Torso_V4_3Pieces.ghx)

Open the GHX. It includes scaling, openings and seam generation.

![Open the three-piece torso definition](../assets/guide/open%20TrachPal_Torso_V4_3Pieces.png)

## B2. Set the original torso and center points

Keep RUN at 0. Right-click **01 ORIGINAL HOLLOW TORSO** → Set one Mesh. Select the original torso in Rhino.

![Reference the original torso mesh](../assets/guide/right%20click%20and%20set%20original%20torso.png)

Right-click **02 ORIGINAL TRACH CENTRE** → Set one Point. Select the trach center in Rhino. Repeat for **03 ORIGINAL GTUBE CENTRE** using the G-tube center.

![Reference both original center points](../assets/guide/set%20trach%20and%20g%20center.png)

Use the supplied points or clinically confirmed locations on the original torso.

## B3. Customize size and build seams

Adjust **Overall Scale | XYZ** (all dimensions) and **Chest Depth Scale | Y only** (front-to-back thickness). Example: 1.00 overall and 0.88 depth.

![Adjust overall scale and chest depth](../assets/guide/you%20can%20change%20overall%20and%20chest%20depth%20scale%20here.png)

Check the opening diameters against the inserts (defaults: 16.3 mm trach, 24.3 mm G-tube). Set MODE=2 and change RUN from 0 to 1 to generate openings and seams. The default waist offset is 25 mm and upper side split ratio is 0.50.

![Set RUN to 1 to generate openings and seams](../assets/guide/turn%20to%201%20to%20build%20seam.png)

Optional: [Download the standalone customization definition](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_Torso_Customization_V1.ghx) to demonstrate scaling alone. Do not feed its scaled output into the three-piece definition.

## B4. Bake the three final pieces

Create a layer for the customized torso, e.g. `torso_0.88`. Bake only the three FINAL outputs.

Right-click **FINAL 1 | UPPER FRONT** → Bake.

![Bake the upper front shell](../assets/guide/bake%20front.png)

Right-click **FINAL 2 | UPPER BACK** → Bake.

![Bake the upper back shell](../assets/guide/bake%20back.png)

Right-click **FINAL 3 | LOWER unchanged** → Bake.

![Bake the lower torso](../assets/guide/back%20lower.png)

Use the same torso layer or separate part sublayers. Exclude SCALED, OPENED, FULL and TEST outputs.

## B5. Export and print

Hide the original torso layer and Grasshopper previews. Select each final piece and export a separate STL. Do not rescale these STLs.

![Export the three torso parts separately](../assets/guide/export%20torso%20pieces%20one%20by%20one.png)

Drag the STLs into Bambu Studio. Orient the pieces and arrange across plates as needed.

![Import the torso STLs](../assets/guide/drag%20stl%20into%20bambu.png)

Suggested starting settings: PLA, 0.4 mm nozzle, 0.20 mm Standard, Tree (auto) supports at 30°, Outer brim 8 mm (gap 0.1 mm). Select the actual printer profile and inspect the first layer and support coverage.

![Slice the torso pieces and inspect supports](../assets/guide/slice%20torso%20pieces.png)

Export each sliced plate as .gcode.3mf, or send it to the printer. Save the editable .3mf project separately if needed.

![Export the sliced torso plate](../assets/guide/export%20plate%20of%20torso%20pieces.png)

See [three-piece slicing notes](TORSO_V4_3PIECES.md) for material and time estimates.

## B6. Assemble and inspect

Join the upper front and back first, then attach the lower torso. Check seams, latch seating and insert fit. Do not force a poor fit.

V5.3 casting and three-piece physical assembly remain under validation.
