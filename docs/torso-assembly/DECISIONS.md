# Torso Seam | Decisions and Constraints

Session dates: November 17–18, 2026 (America/New_York). R6 was the latest deliverable discussed during this session.

## Objectives and original problems

Original physical feedback from the designer (translated):

> Without a screw, the torso comes apart easily. After tightening the rear screw, the front lifts when the model is laid flat.

This exploration focused on a torso intended for caregivers to practice with after hospital discharge, using directly seated silicone inserts rather than interchangeable small panels. This intended use is a design requirement, not evidence of clinical or home-use validation.

Earlier session checks reported closed meshes for both halves and no detected overlap in computation. At that point, the physical lifting problem could not be attributed definitively to CAD interference, warping, fit tolerances or concentrated loading from the single rear screw.

## Confirmed decisions

| ID | Decision | Rationale and implementation status |
| --- | --- | --- |
| D01 | No interchangeable panels in this iteration | The designer requires only trach/G-tube openings with directly seated silicone inserts; historical panel comparisons are a separate workflow. |
| D02 | Seam-only processing from R2 | An already-opened torso exists. The GHX accepts Set one Mesh without repeating openings or hollowing. |
| D03 | No long flexible snap arms | The designer explicitly worried about fracture; the R1/R2 cantilever snap approach was excluded from the selection made in this session. |
| D04 | Rear screw only | Front/side screws compromise appearance. The intermediate multiple-visible-screw concept was not adopted as the final deliverable. |
| D05 | Reduce internal mechanism size | R3 had an approximately 45 mm wide receiver and 8 mm slide travel, judged too large; R4 introduced shallow rings and smaller local features. |
| D06 | Improve front alignment | Six short pins: three front, one on each side and one rear. Pins provide alignment, not axial locking. |
| D07 | Select B; no standalone final A GHX delivered | The designer initially requested A and then switched to B. A comprises ring, pins and rear screw; B adds rigid front retention shoulders. |
| D08 | B uses rigid short-travel sliding assembly | R4–R6 default to offsetting 1.5 mm toward the back, seating, sliding forward into alignment and tightening the rear screw; this is not a flexible press-fit snap. |
| D09 | Locating holes accommodate B's slide travel | Six tight circular holes would prevent assembly. Short guide slots use a primary end seat, additional transverse relief at a secondary point and slightly looser remaining slots. |
| D10 | Print the upper torso with the cut plane as the base | From R5, internal and external base-contact surfaces are coplanar. The lower internal seat is relieved by 0.20 mm so the shell seam determines seating. |
| D11 | Reduce unsupported internal flat roofs | From R5, pin holes and retention slots use sloped roofs; the rear screw hole has a peaked profile. Slicing checks remain necessary. |
| D12 | Add an inner perimeter rim to the upper torso | R6 uses an upper outer rim, lower mating rim and additional upper inner rim to form a double-rim receiver; the new rim defaults to 1.6 mm thickness. |
| D13 | Align the inner rim with the print cut plane and provide mating relief | R6 recuts relief around locating holes, front shoulders and the rear seat while preserving short slide travel and ring-top clearance. |
| D14 | Output both complete halves by default | R2 MODE=1 previously displayed only TEST. Subsequent versions default to MODE=2, with FULL at its original location and TEST offset along +X. |
| D15 | Use input cleanup and Manifold3D operations | R1 Rhino mesh/Brep fallback repeatedly failed and stalled; R2 changed the computation path, and FIX1 addressed degenerate faces. |

## Option A versus B

| Option | Structure and assembly | Front lift prevention |
| --- | --- | --- |
| A | Shallow mating ring, short locating pins and rear screw; primarily vertical seating | Ring and pins support and align the parts; without independent positive retention, separation under upward loading cannot be ruled out. |
| **B (final selection in this session)** | Compact A layout plus two small rigid front shoulders; requires short slide travel | Geometric engagement between the head and slot shoulder restricts vertical lift, and the rear screw restricts reverse sliding. |

During discussion of A, the proposed locating principle was one circular datum, a second hole relieved in one direction and slightly looser remaining holes. After switching to B, the implementation used short travel slots. The six current holes must not be described as six tight circular locating holes.

## Rejected or intermediate concepts

- **Repeated opening generation/hollowing:** R1 used a complete direct-opening workflow; it was discontinued because the designer already had an opened mesh and experienced computation stalls.
- **Four long flexible snaps plus four guides:** the designer explicitly opposed the potentially fragile structure.
- **Multiple front/side screws:** considered to prevent lifting, but the designer requested a rear-only screw; not saved as the current GHX.
- **R3 large rigid T-head/long slide rail:** although rigid and rear-screw-only, its internal volume was rejected.
- **Tight full-perimeter press fit:** not adopted; previous deep perimeter mating caused closure problems, so clearance and test coupons are required.
- **Additional pins alone as a cure for front lifting:** no such guarantee was made; B's front shoulders provide independent retention.

## Validation terminology

- **Designer-reported observations:** the old torso was loose and lifted at the front; R1 repeatedly errored and stalled; R2 FIX1 TEST displayed normally without red components; the designer later reported that components no longer turned red.
- **Independent geometry checks during the session:** closure, normals/edge topology, connected-component counts, overlap at assembly and several positions along the assembly path. R5/R6 additionally underwent base-contact checks.
- **Not documented:** complete Rhino execution of R6 on the actual input mesh, physical full assembly, seam-gap measurements, load/fatigue tests, support-free slicing or clinical approval.

The source code includes numerical fragment cleanup under strict limits: only extremely small negative-volume fragments are removed, not positive-volume solids. See [validation notes](PRINT_AND_VALIDATION.md#independent-checks-and-limitations). This must not be described as general automatic repair or strength validation.
