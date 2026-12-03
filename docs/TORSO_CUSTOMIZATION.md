# TrachPal — Torso Customization V1

**Date:** December 3, 2026  
**Status:** Standalone Grasshopper module; opened and visually tested in Rhino 8 by the designer.  
**Definition:** [TrachPal_Torso_Customization_V1.ghx](../grasshopper/TrachPal_Torso_Customization_V1.ghx)

## Purpose

Customize the overall size and anterior–posterior depth of the pediatric training torso before generating openings, shell thickness, insert interfaces or assembly seams. This separates anatomical customization from fabrication-specific geometry.

## Inputs and controls

| Input | Default | Function |
|---|---|---|
| Original Torso | Referenced mesh | Raw upright torso, in millimeters |
| Tracheostomy Point | Original reference point | Tracheostomy center |
| G-Tube Point | Original reference point | Gastrostomy center |
| Overall Scale | 1.00 | Uniform XYZ scaling |
| Chest Depth Scale | 0.88 | Front-to-back (world Y) scaling only |

Chest Depth Scale is not chest height or left-to-right width. The combined scale factors are X = Overall, Y = Overall × Chest Depth, Z = Overall. The transform is anchored at the bounding-box base center; front and back move toward the mid-depth plane. It affects the entire torso, including the neck.

The original reference points are projected onto the source mesh and transformed using the same affine transformation as the torso. This preserves surface correspondence; placement must still be reviewed before creating openings.

## Visual iteration

- Initial depth factor: 0.78.
- Screenshots below show the intermediate test at Overall Scale = 1.00 and Chest Depth Scale = 0.86.
- After further visual testing, the designer preferred **0.88** for a more natural silhouette (12% depth reduction). This is the new GHX default, not a clinically validated anatomical preset.

### Original / customized overlay (0.86)

![Original and scaled torso overlay](../assets/torso-customization/torso_depth_overlay_086.png)

Original Rhino mesh displayed together with the red Grasshopper preview, allowing comparison of the side profile and reference points.

### Customized torso preview (0.86)

![Scaled torso preview](../assets/torso-customization/torso_depth_preview_086.png)

Original mesh hidden to inspect the customized torso and point previews.

> Screenshot files are pending manual upload to the paths above. The screenshots document 0.86, not the final preferred 0.88.

## Standalone demo

1. Open the GHX in Rhino 8 with a raw torso mesh.
2. Right-click Original Torso → Set one Mesh.
3. Confirm the original tracheostomy and G-tube center points.
4. Set Overall Scale to 1.00 and vary Chest Depth Scale from 1.00 to 0.88.
5. Compare the original and customized side profiles; hide the original for a clean preview.
6. Inspect the mapped points and Report; bake the scaled torso and mapped points if needed.

## Outputs

- Scaled Torso (mesh)
- Mapped Tracheostomy Point
- Mapped G-Tube Point
- Report (depth change and mapping offsets)

## Connected Torso V4

The standalone file remains unchanged for its separate demonstration. [Torso V4](../grasshopper/TrachPal_Torso_V4.ghx) now reuses the same customization script before fixed-mm trach/G-tube opening generation and the lowered R2 FIX1 seam. Seam offset defaults to 25 mm above the actual outer G-tube opening upper edge and is slider-adjustable. See [V4 usage and validation](TORSO_V4.md). Integrated Rhino execution and physical fit are pending.

## Integration and limitations

Raw torso + original points → Torso Customization → opening / shell generation → seam / assembly generation → fabrication export.

This module intentionally does not generate openings, wall thickness, inserts or seams. The separate torso assembly work remains unchanged. Visual testing is complete for the demonstrated workflow; clinical placement, manufacturing fit and downstream integration are not yet validated.

