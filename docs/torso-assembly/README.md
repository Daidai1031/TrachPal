# TrachPal | Torso Assembly Records

Scope: November 17–18, 2026 archive and December 3, 2026 V5 waist-seam continuation (America/New_York).

This directory records seam requirements, design selection, GHX debugging, print orientation and key files. **R1–R6 identify full-torso upper/lower assembly revisions**, distinct from overall project V1–V5 and [panel V1/V2/V3 tests](../PANEL_CONNECTION_TESTS.md).

## Current integrated workflow: Torso V4

[**TrachPal_Torso_V4.ghx**](../../grasshopper/TrachPal_Torso_V4.ghx) connects customization of overall size/Y depth, fixed-mm openings, automatic outer G-tube upper-edge detection and the R2 FIX1 seam. Default depth is 0.88; the 25 mm seam offset is adjustable from 10–50 mm. It outputs two halves.

[Two-piece guide](../TORSO_V4.md) · [Three-piece guide and slicing comparison](../TORSO_V4_3PIECES.md) · [V5 progress](V5_TORSO_PROGRESS.md) · [Validation](validation/Torso_V4.json)

The standalone seam and historical records below are retained for traceability, not as the current integrated entry point.

## Standalone stage: R2 FIX1 waist seam

**File: [TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx)**

On December 3 the designer explicitly selected the original R2 FIX1 flexible snap interface. It retains four latches and four optional short guides, relocating the seam to 25 mm above the actual G-tube opening upper edge. It still outputs two halves. First scale the torso, remap sites and finalize walls/openings; then provide the complete pre-opened mesh and upper-edge point in the same coordinates. The upstream [customization GHX](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) was archived separately; repaired snapshot `d1c592f` passed XML structure checks. This standalone revision did not modify or integrate it; see V5 progress for details.

[V5 workflow](V5_TORSO_PROGRESS.md) · [Usage and parameters](R2_FIX1_WAIST_GTubeTop25_R1.md) · [Source](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) · [Checks](validation/R2_FIX1_Waist_GTubeTop25_R1.json)

Independent geometry checks passed. Actual mesh, Rhino host execution, slicing and physical fit of this standalone revision remain unverified. Original R2 FIX1 is retained unchanged; the December selection is not retroactively attributed to the November session.

## Historical R6 branch (November 18)

**Latest revision discussed then: [TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx)**

- Input a complete hollow torso mesh with existing wall thickness and openings.
- Upper outer rim, lower mating rim and additional upper inner rim form the interface.
- Six short locating pins: three front, one per side, one rear.
- Two small rigid front retention shoulders; one rear M3 screw and hex nut.
- Upper rims, locating-hole seats, retention-slot seats and rear seat have coplanar bases at the cut plane.
- Option B requires about 1.5 mm slide travel; it is not a flexible press-in snap.

**Status: structural prototype.** Independent test-model geometry checks exist, but no Rhino execution on the actual R6 input, independent verification of the final user mesh, physical fit/load/durability or home-use validation is documented. The designer reported no red components in an intermediate revision; this does not validate all subsequent revisions.

## Documentation index

| Document | Contents |
| --- | --- |
| [V5_TORSO_PROGRESS.md](V5_TORSO_PROGRESS.md) | V5 waist seam and upstream scaling interface contract |
| [R2_FIX1_WAIST_GTubeTop25_R1.md](R2_FIX1_WAIST_GTubeTop25_R1.md) | Standalone usage, parameters and validation limits |
| [SESSION_2026-11-17_18.md](SESSION_2026-11-17_18.md) | Chronological designer feedback, assistant responses, errors and outcomes; session notes, not a verbatim platform export |
| [DECISIONS.md](DECISIONS.md) | Requirements, decisions, rejected concepts and rationale |
| [VERSION_HISTORY.md](VERSION_HISTORY.md) | Ten historical GHX files, revisions and status |
| [PRINT_AND_VALIDATION.md](PRINT_AND_VALIDATION.md) | R6 usage, parameters, assembly, orientation, Bambu support troubleshooting and validation limits |
| [validation/](validation/) | Nine original independent-check JSON records from the session |
| [manifest.json](../../grasshopper/torso-assembly/manifest.json) | GHX sizes, SHA-256, Git blob hashes and structure checks |

## File organization

```text
grasshopper/torso-assembly/
  TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx  # V5 continuation
  TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx # historical branch
  archive/       # R1 WIP/FIX1/FIX2/FIX3, R2/FIX1, R3, R4, R5
  source/        # original embedded R6 Python extracted for review
  manifest.json
docs/torso-assembly/
  README.md
  SESSION_2026-11-17_18.md
  DECISIONS.md
  VERSION_HISTORY.md
  PRINT_AND_VALIDATION.md
  validation/
```

Historical GHX filenames and bytes are preserved. **The archive includes revisions with reported errors or stalls; do not treat them as recommended print files.** The original archival work did not remove or overwrite panel test documents, existing GHX or models; it added an entry point in the root README.

## Next steps for the standalone continuation

1. Complete torso scaling and site remapping; check final wall thickness and openings.
2. Provide the complete opened torso and actual G-tube upper-edge point to the waist-seam definition; default MODE=2.
3. Validate seam height, snap fit and release in Rhino and physically before evaluating the four-piece packaging study.

## Outstanding historical R6 tests

1. Run R6 in Rhino with the actual pre-opened torso; record parameters, input provenance and outputs.
2. Inspect and print TEST coupons first to verify 1.5 mm slide travel and pin/hole clearances.
3. Check support for double-rim slot roofs, holes, retention slots and nut pocket in slicing preview. Coplanar bases do not imply support-free printing.
4. Record maximum seam gap, front lift, actual screw/nut dimensions and assembly damage before further CAD revisions.
