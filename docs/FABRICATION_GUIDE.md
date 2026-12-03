# TrachPal — Customization and Fabrication Guide

Rhino 8 + Grasshopper + Bambu Studio | December 2026 | Research prototype

## Before you start: Download the base model

[Download the basic Rhino model (Scale 1.0)](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/models/torso_scale_1.0.3dm)

Open the downloaded .3dm file in Rhino 8 before starting the tutorial. It contains the original torso and two reference points for the tracheostomy and G-tube locations. Keep the original geometry and points unchanged for the Grasshopper inputs. Confirm the model units are millimeters.

## Overview

This guide covers two independent fabrication workflows: silicone inserts and their casting molds (Part A), and the customized three-piece torso (Part B). The silicone inserts sit directly in the torso openings. This is a training-model prototype, not a clinically validated medical device. Confirm tube specifications and placement with clinical collaborators.

## Supplies and software

Rhino 8 with Grasshopper; Bambu Studio; FDM printer and PLA; two-part casting silicone; mixing cups, stirring sticks, suitable mold release, clamps and protective equipment. For optional clear resin molds, use Formlabs PreForm and follow the resin manufacturer's processing instructions.

Repository: https://github.com/Daidai1031/TrachPal

# Part A — Silicone Inserts and Casting Molds

## A1. Open the insert definition

[Download the Insert & Mold Grasshopper file](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_V5_3_External_Collar_1202.ghx). Open Rhino in millimeters, launch Grasshopper, and open the GHX. Locate the input presets, silicone insert reference geometry, and final mold outputs. Check for errors before baking.

[Figure A1 — Full Grasshopper canvas with input and final output groups]

## A2. Select the tube size

Use the tube size dropdown to select a preset. The documented tracheostomy options are 4.0, 4.5, 5.0 and 6.0; the G-tube options are 12, 14, 16, 18 and 20 Fr (14 Fr default). These are CAD presets, not independently validated compatibility specifications. Verify the exact tube model and external dimensions. Demonstrate one trach size (e.g., 5.0) and one G-tube size (e.g., 14 Fr); repeat the same workflow for other sizes.

[Figure A2a — Trach dropdown and regenerated insert]
[Figure A2b — G-tube dropdown and regenerated insert]

## A3. Bake insert references and final mold parts

Create separate Rhino layers for each tube type and size, with two sublayers: Insert and Mold. For example:
- Trach_5.0::Insert and Trach_5.0::Mold
- GTube_14Fr::Insert and GTube_14Fr::Mold

Right-click the silicone insert output and select Bake into the Insert layer. This represents the final cast shape for inspection, not a rigid part to print. Separately bake the final manufacturing outputs into the Mold layer:

Trach: Mold A - Final V5.3, Mold B - Final V5.3, Core Pin, TRACH Funnel + Bridge (two separate parts).
G-tube: G Mold A - Final V5.3, G Mold B - Final V5.3, G Removable Core - Pull from Front, G-TUBE Funnel + Bridge (two separate parts).

Do not bake cutters or intermediate construction geometry for printing. Hide the previous size layers before changing the dropdown; baked objects do not update automatically. Check each result for closed valid geometry, correct dimensions, clear vents and matching labels.

[Figure A3a — Insert and mold output groups]
[Figure A3b — Bake dialog and Rhino layers for one trach and one G-tube]

## A4. Export individual STL files

In Rhino, hide reference inserts and other layers. Select one final mold component at a time, run ExportSelected, and choose STL. Use binary STL and verify the mesh and millimeter dimensions. Name files by type, size and component, e.g., Trach_5.0_Mold_A.stl. Repeat for both halves, core, funnel and bridge for each selected configuration.

[Figure A4 — Select one component, ExportSelected and STL options]

## A5. Prepare and print in Bambu Studio

Import the individual STL files. Select the actual printer, nozzle and material. Orient parts so critical mating faces and cavity surfaces remain clean and vents stay open. Check support placement and bed adhesion. Slice Plate, inspect Preview for gaps, unsupported areas and blocked channels, save the editable 3MF project, and send the sliced job to the printer. Do not assume previous mold settings are validated for V5.3.

[Figure A5a — Mold parts arranged on the plate]
[Figure A5b — Slice preview and estimated material/time]

## A6. Silicone casting

Adapted from the existing [resin mold process notes](RESIN_MOLD_NOTES_EN.md) and [V5 mold development](INSERT_AND_FUNNEL_PROGRESS.md). The older photos show V4 hardware; the V5.3 funnel uses an external bridge and collar instead of the earlier twist-lock.

1. Clean printed parts and remove supports. Check that mating faces are flat, the core seats correctly, and vents are unobstructed. If using resin, wash and cure according to the manufacturer, then progressively sand and coat only as appropriate; test coating and release compatibility with the silicone.
2. Apply a compatible mold release if required. Install the removable core, align the two mold halves and clamp them together.
3. Seat the bridge and funnel. Verify that the nozzle aligns with the inlet, vents remain open and the assembly is stable. The collar is not a proven liquid seal.
4. Measure and mix the two-part silicone according to its manufacturer's ratio, working time and safety instructions. Prepare 10–15% extra mixed volume for the pouring path and container losses.
5. Pour slowly and observe filling and air release. With clear molds, inspect for trapped bubbles and incomplete fill. Keep the assembly secure; gentle rocking was used in earlier trials, but its repeatability is not established.
6. Allow the silicone to cure for the manufacturer's specified time. Remove the funnel and bridge, release clamps, separate the mold halves and withdraw the core carefully. Inspect the insert for tears, bubbles, incomplete fill and dimensional fit.

Example mixed silicone estimates: Trach 5.0: net 2.39 mL, prepare 2.63–2.75 mL; G-tube 14 Fr: net 7.36 mL, prepare 8.10–8.47 mL. These are calculated estimates, not measured consumption. See the repository README for all sizes.

![Historical V4 mold casting test with clamps](../assets/v4_resin-mold_cast-test_clamped.jpg)

[Figure A6 — Current V5.3 mold assembly, pouring and finished inserts]

# Part B — Customized Three-Piece Torso

## B1. Demonstrate overall scale and chest depth

[Download the Torso Customization Grasshopper file](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_Torso_Customization_V1.ghx). Reference the original torso and the two original trach/G-tube site points. Overall Scale changes all dimensions uniformly; Chest Depth Scale changes front-to-back thickness along World Y, not height or width. At Overall Scale 1.00, a depth factor of 0.88 reduces depth by 12%. The reference points move with the torso. Compare original and customized geometry.

[Figure B1a — Original torso and customization inputs]
[Figure B1b — Overall scale and depth slider comparison]

## B2. Generate the three-piece torso

[Download the Three-Piece Torso Grasshopper file](https://github.com/Daidai1031/TrachPal/raw/refs/heads/main/grasshopper/TrachPal_Torso_V4_3Pieces.ghx). This definition already includes customization: use the original uncut hollow torso and original site points, not the previously scaled output. With RUN=0, set the mesh and both points, enter the chosen Overall Scale and Chest Depth Scale, and verify opening diameters against the inserts. The default opening diameters are 16.3 and 24.3 mm; these are not nominal tube IDs. The waist seam defaults to 25 mm above the upper edge of the G-tube opening, and Upper SIDE Split Ratio defaults to 0.50. Set MODE=2 and RUN=1. Inspect all three parts and check the openings, walls and seams.

[Figure B2a — Three-piece definition inputs and stages]
[Figure B2b — Upper front, upper back and lower torso preview]

## B3. Bake and export the three final pieces

Bake only FINAL 1 UPPER FRONT, FINAL 2 UPPER BACK and FINAL 3 LOWER. Use separate Rhino layers for each part and keep intermediate SCALED, OPENED, FULL and TEST outputs out of production exports. Export each final part separately using ExportSelected to STL, as in A4. Do not resize the final STLs in the slicer; openings and connection dimensions were generated in final millimeters.

[Figure B3 — Final output components and three baked parts]

## B4. Prepare and print the torso

Import the three STLs into Bambu Studio. The recorded starting profile is Bambu Lab H2S, PLA Basic, 0.4 mm nozzle, 0.20 mm Standard, Tree (auto) supports at 30°, outer brim 8 mm and brim-object gap 0.1 mm. Inspect orientation, first-layer contact and support coverage for each shell; the brim does not replace supports. Slice, inspect and save the 3MF project before printing.

The recorded separate-plate estimate is 482.28 g and 16 h 45 min; the two upper shells together plus the lower plate estimate is 482.78 g and 16 h 43 min. These are estimates, not measured print results. See [three-piece slicing notes](TORSO_V4_3PIECES.md).

[Figure B4a — Three-piece print orientations]
[Figure B4b — Support and brim settings, sliced preview]

## B5. Assemble and inspect

Join upper front and back along Y first; then join the assembled upper to the lower torso along Z. Check latch seating, seam gaps, insert fit and retention with training tubes. Do not force a poor fit. Physical durability and clinical suitability require further validation.

[Figure B5 — Assembly sequence and completed torso]

## References and status

V5.3 fit and casting, all tube presets, and the three-piece torso's physical assembly are not yet fully validated in the repository records. This guide is a draft with screenshot placeholders; update it after demonstration and physical testing. Earlier casting photos are historical, not evidence of V5.3 success.
