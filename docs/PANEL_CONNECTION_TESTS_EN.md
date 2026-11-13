# TrachPal | Panel Connection Tests (V1 / V2 / V3)

[中文版](PANEL_CONNECTION_TESTS.md) | English

> Updated: 2026-11-12  
> Scope: **Connections between replaceable panels and local torso test frames**, excluding the silicone mold iterations also named V1–V5 elsewhere in the project's history.  
> Status: All three connection concepts have Grasshopper models, but **physical comparisons under matching conditions are incomplete**. Error-free CAD, closed meshes, successful printing, successful assembly, and reliable use are separate validation stages; none alone establishes completion.

## 1. Goals and observed problems

Continue testing connections using the **small torso sections + replaceable panels** that have already been printed successfully. Select a reliable connection before transferring it to the full torso, rather than reprinting the entire body for every latch change.

**Why a full torso is still needed:** Small sections test only the panel connection. One purpose of a full torso is to simulate **where caregivers place their hands during care**, such as supporting the body or working near the tracheostomy/G-tube site. Hand position and loading may move or dislodge a panel, so the selected connection must also be evaluated at full-torso scale. Specific hand positions and actions remain to be confirmed with clinical collaborators.

This round of connection testing addresses:

1. Previous magnetic retention was too weak; inserting or removing a training tube could pull the panel out. Magnets were attached with a **hot glue gun** and were not secure. Loosening or shifting may also have contributed to weak retention, although this has not been tested separately. **Starting with V5, magnets will be secured with 2-part epoxy**; see the V1 section.
2. Panels may sink into the opening, with a **gap especially at the top**. The panel should fit the torso opening and sit as flush as possible.
3. The old magnetic/slide mechanism included **blocks and hooks with no function**. Ineffective geometry should be removed.
4. The torso opening must match the panel; it must not be extended indefinitely to accommodate sliding travel.
5. Connections should tolerate repeated assembly/disassembly without breaking and support straightforward FDM printing, inspection, and maintenance.

The comparison covers **three actual modeled designs**, replacing the older hypothetical “magnetic / battery-cover snap / direct press-in snap” comparison.

### 1.1 Design question: distinguish the users before deciding who needs removability

Goal 5 above assumes everyone needs frequent panel replacement. In practice, these are **two different needs** that should not be forced into one mechanism:

|                                         | Clinicians / trainers                                                               | Caregivers (parents and other carers)                                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Why replace panels?                     | Switch scenarios, cases, or skin conditions during training, or replace worn panels | Usually unnecessary(?); the supplied insert is generally already configured and only needs installation                                 |
| Replacement frequency                   | High; potentially several times per training session                                | Low; typically initial installation, with occasional replacement for damage or a different version                                      |
| Connection needs                        | **Quick, repeatable removal**, durability, and a clear, simple release action       | **Secure retention that resists tube handling**; easy removal is less important, and unintended removal is worse than difficult removal |
| Candidate direction, pending validation | Small removable modules; releasable mechanisms such as V2 snaps or V3 slide locks   | Insert placed directly into position; tighter fits, stronger retention, or even semi-permanent attachment may be acceptable             |

**Implications—all are unvalidated design hypotheses:**

1. **Removable small modules primarily serve clinical/training settings.** If caregivers do not need replacements, hooks, flexible arms, and keyhole slots may add unnecessary complexity and potential breakage, mesh errors, or wear.
2. **Caregiver criteria should emphasize security over easy removal.** Resistance to accidental release, stability during tube insertion/removal, and a flush surface matter more than assembly-cycle count. Simpler options—tight fit + seating ledge + alignment pins, or an insert fixed in the torso—deserve separate evaluation.
3. **The same tests cannot be applied unchanged to both groups.** Durability under repeated assembly and normal release force in section 4 mainly address clinician use. Accidental-release resistance and stability during tube handling matter to both, but the caregiver version should use stricter thresholds.
4. **The result may be two product configurations.** A clinician version might use the better releasable mechanism (V2 or V3), while a caregiver version uses a simpler, more secure attachment. Confirm with clinical collaborators whether caregivers replace panels, who would perform replacements, and whether a non-replaceable design is acceptable for safety and use.

**Questions for clinicians and users:**

- Do caregivers truly never replace inserts, or do cleaning, damage, or changes in training content require replacement?
- How quickly and frequently must clinicians replace panels? Must replacement be possible without tools?
- If the caregiver version uses a fixed insert, can magnets, clips, and other small parts be fully enclosed to reduce ingestion/detachment risks? Pediatric scenarios especially require safety assessment.

## 2. The three actual designs

| Test version | Structure | Installation / removal | Main source of retention | Current status |
| --- | --- | --- | --- | --- |
| **V1 — Magnetic + Alignment Pins** | Four circular magnet pocket pairs, two alignment pins and matching holes, and a seating ledge; no old slide rails or nonfunctional blocks | Align and press in; pull straight out | Magnets; pins prevent in-plane movement, and the ledge controls depth | Early physical feedback found **insufficient magnetic retention**. A GHX with stacked torso-side magnets was subsequently made, but **complete physical test results are not recorded** |
| **V2 — Battery-Cover Snap Fit** | **Two fixed hooks** on one side and **one releasable flexible arm** on the other, with matching torso slots; an inverted-U spring variant also exists | Engage fixed hooks first, then press to latch; press the release end to remove | Mechanical snap | A user reported no red Rhino components for the straight-arm version; **Rhino/physical validation of the inverted-U variant is incomplete**. Assembly-cycle results are not recorded |
| **V3 — Slide Lock + Magnets** | **Four mushroom-head studs / four keyhole slots**, plus four magnet pocket pairs; panel seats against an internal torso ledge | Align with the +V entries, press in, then slide **2.4 mm along local −V** to lock; reverse the slide to remove | Mechanical slide lock, assisted by magnets | GHX generated; keyhole mesh booleans repeatedly produced non-manifold errors. **The latest revision has not been confirmed to pass in Rhino and must not be treated as printable** |

**Note:** V2 is the *Battery-Cover Snap Fit*; V3 is the *Slide Lock + Magnets*. V3 is not a direct press-in flexible snap-fit.

### V1: Magnets + alignment pins + seating ledge

![V1 magnets and alignment pins reference](../tests/test/v1.png)

*V1 modeling/testing reference; this image does not establish print, mechanical, or clinical validation.*

- Two magnet positions at the top and two at the bottom: **4 pairs in total**, with matching panel and torso pockets.
- **2 alignment pins** position the panel and restrict lateral movement; the **step / seating ledge** controls seating depth.
- No long upper hook, nonfunctional rectangular blocks, or old slide rails are needed.
- A **stacked torso-magnet version** exists: three magnets per torso pocket and one per panel pocket. These are **target capacities in a specific branch**, not verified assembled quantities.
- Compare installation/removal forces, loosening during tube handling, and pin/hole wear after repeated assembly.
- **Magnet attachment:** Hot glue was previously used and did not secure magnets well. V5 will use **2-part epoxy**. This proposed method has not been validated in the project; adhesive product, mixing ratio, cure time, magnet polarity, and application locations remain to be confirmed. Test only after full adhesive cure and record the cure time. V3 also retains magnet pockets and should use the same attachment method.

Related CAD:
[Base V1 (main)](../grasshopper/TrachPal_V1_Magnetic.ghx) ·
[Triple-magnet V1 (feature branch)](https://github.com/Daidai1031/TrachPal/blob/feature/v1-torso-triple-magnet-stack/grasshopper/TrachPal_V1_Magnetic.ghx)

### V2: Battery-cover fixed hooks + release snap

![V2 battery-cover fixed hooks and release snap reference](../tests/test/v2.png)

*V2 modeling/testing reference; this image does not establish print, mechanical, or clinical validation.*

- **2 fixed hooks + 1 flexible release end** retain the panel mechanically.
- The straight-arm version uses a cantilever with space for pressing the release.
- The alternate spring has an **inverted-U side profile**, intended to allow more elastic deflection. It remains an additional modeling test version.
- Inspect print-layer direction, arm roots, access to the release end, and cracking or whitening of the snap.

Related CAD:
[Straight-arm V2](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_SnapFit.ghx) ·
[Inverted-U V2](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_UClipSnapFit.ghx) ·
[V2-specific test notes](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/docs/V2_SnapFit_Variant_Print_Test.md)

### V3: Downward slide lock + magnets

![V3 downward slide lock and magnets reference](../tests/test/v3.png)

*V3 modeling/testing reference; this image does not establish print, mechanical, or clinical validation.*

- Retains **four magnet pocket pairs**, but magnetic force alone must not be relied on to prevent panel release during training-tube insertion/removal.
- The panel back carries **4 mushroom-head studs**; the torso has matching **circular entries, narrow-neck slots, and clearance for the heads**.
- Designed travel is **2.4 mm**, using **Module Plane local coordinates**. Before assembly, confirm that −V matches the intended direction on the body.
- In the latest GHX, target head diameter is approximately **3.10 mm**, entry/head-clearance diameter **3.50 mm**, and neck diameter **1.90 mm**. These are modeling parameters; **fit tolerances have not been measured physically**.
- Target torso magnet pocket depth is approximately **2.20 mm** (for two magnets about 1 mm thick each); panel pocket depth is approximately **1.10 mm** (one magnet). Verify actual magnet dimensions and remaining wall thickness.
- An attempt to hide V3 slots enlarged the panel face and frame opening; the design later returned to the base V1 opening. **A gap-free top edge or flush fit cannot currently be claimed**. Check both the locked position and the entire sliding path.
- Main technical risks remain slot-cutting mesh booleans, thin residual walls, stud installation/removal direction, and interference among the four keyholes.

Related CAD: [V3 Grasshopper (main)](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V3_SlideLock.ghx)

## 3. Dimensions and remaining differences

These are **dimensions in the existing GHX code**, not physical measurements. All dimensions are in mm.

| Parameter | Base V1 (main) | Triple-magnet V1 (feature) | Straight-arm / inverted-U V2 (feature) | Current V3 (main) |
| --- | --- | --- | --- | --- |
| Neck panel | 34 × 34 | 34 × 34 | 34 × 34 | 34 × 34 |
| G-tube panel | 46 × 46 | 46 × 46 | 46 × 46 | 46 × 46 |
| Neck test frame exterior | **48 × 48** | **48 × 78** | **48 × 78** | **48 × 48** |
| G-tube test frame exterior | **60 × 60** | **60 × 90** | **60 × 90** | **60 × 60** |
| Base fit clearance | 0.30 | 0.30 | 0.30 | 0.30 |
| Base step depth / seat clearance / ledge width | 2.0 / 0.2 / 5.5 | Same | Same | Same |
| Retention | Magnets + pins | Stacked magnets + pins | Hooks + flexible arm | Sliding studs + magnets |

**Unresolved difference:** The strengthened V1 and V2 test frames are **extended by 30 mm along Module Plane local Y** (for example, 48 × 78 for Neck), while current V3 retains the base V1 48 × 48 exterior. Users have reported that V3 does not match the other test pieces. **Do not document identical frames until the CAD is actually aligned.**

For the next CAD revision, confirm the frame exterior against the **physical comparison baseline**. If using strengthened V1/V2, this means Neck 48 × 78 and G-tube 60 × 90. Preserve the 34 × 34 / 46 × 46 panel faces, tube openings, module locations, and assembly references. Accommodate V3's 2.4 mm travel **internally where possible**, rather than simply elongating the visible panel-to-torso opening.

## 4. Validation before printing / testing

**CAD checks** (check Neck and G-tube separately):

- [ ] No red Grasshopper components; all **final outputs** intended for Bake have been generated, beyond upstream previews.
- [ ] Use Rhino `_Check`; inspect mesh closure, normals, and non-manifold/naked edge counts.
- [ ] Bake only the four final objects: Neck frame, Trach panel with tube passage subtracted, G-tube frame, and G-tube panel with tube passage subtracted. Do not print Trim/cutter helpers.
- [ ] Verify frame exteriors and panel face dimensions against the shared baseline; **resolve the exterior-size difference between V3 and strengthened V1/V2**.
- [ ] Check assembly height, top/side gaps, panel sinking, and tilt in section views.
- [ ] V1: Pins/holes do not intersect magnet pockets; verify polarity, adhesive layer, and remaining backing thickness.
- [ ] V2: Both fixed hooks and the release spring have adequate deflection/release space; inspect snap roots, thin walls, and print orientation.
- [ ] V3: All four studs match their slots; pressing in, sliding, locking, and reverse unlocking are interference-free. Assembly must not depend on forced elastic deformation.
- [ ] Use mm for STL dimensions; inspect thin walls, overhangs, supports, and magnet pocket integrity in the slicer.

**Physical comparison tests** (leave unchecked until measurements are recorded):

| Item | Method | Record |
| --- | --- | --- |
| Assembly / release | Use each design's intended action; do not pull snaps apart forcibly | Smoothness, tool requirements, failure locations |
| Panel flushness / gaps | Check top, sides, bottom, and corners separately | Maximum gap and height offset (mm) |
| Stability during tube handling | Repeatedly insert/remove the same tube with similar angles and technique | Lifting, sliding, release, or cracking |
| Resistance to unintended release | Apply external loads in the same direction while locked | Load (N), displacement, and failure |
| Normal release force | Pull out V1; press to release V2; reverse-slide V3 | Each release action and force; **vertical pull force alone cannot compare ease of removal** |
| Durability | Repeat assembly/disassembly; inspect wear and snap deformation each cycle | Cycle count, damage type, performance changes |
| Manufacturing repeatability | Print multiple copies with identical material and settings | Dimensional variation, success rate, post-processing effort |

**Consistent conditions:** Record printer, material (PLA/PETG, etc.), layer height, wall count, orientation, common tube model, magnet specifications, and assembly method. Fatigue performance cannot be compared directly across different materials. Cycle counts, acceptable gaps, and retention thresholds require physical testing and clinical-team confirmation; **do not assume they are already met**.

### Test log (to be completed)

| Date | Version / GHX commit | Part | Material / print settings | CAD / print status | Maximum gap, mm | Load / release force | Assembly cycles | Issues |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | V1 | Neck / G-tube | — | Early feedback: weak magnetic retention; strengthened version awaiting testing | — | — | — | — |
| — | V2 Straight | Neck / G-tube | — | No red Rhino components reported; no quantified physical results | — | — | — | — |
| — | V2 U-Clip | Neck / G-tube | — | Rhino / print validation incomplete | — | — | — | — |
| — | V3 | Neck / G-tube | — | Repeated non-manifold keyhole errors; revised GHX awaiting revalidation | — | — | — | — |

## 5. Specific issues and status

| Design | Known issue | Current status |
| --- | --- | --- |
| Old magnetic-only module | Weak magnet retention; panel may come out during tube handling | Stacked-magnet version designed; **effectiveness awaits physical comparison** |
| V1 alignment-pin shoulder mesh | Historical `patch boundary too close to the feature` error | Subsequent revisions exist; recheck the corresponding GHX in Rhino rather than treating an old error as the current result |
| V2 flexible hook | Potential thin walls or breakage at cantilever roots / receiving slots | Repeated-cycle testing needed; U-Clip still requires Rhino validation |
| V3 keyhole slots | Repeated `naked/nonmanifold edges`; recent user reports included 7 anomalous edges at `(-14.55,-7.00)` and 4 at `(20.55,13.00)` | Cutting dimensions and meshing strategy recently updated; **no user confirmation of a pass** |
| V3 frame size | Current 48 × 48 / 60 × 60 differs from strengthened V1/V2 at 48 × 78 / 60 × 90 | **Unresolved: requires GHX changes, not only documentation edits** |
| Panel top gap | Sinking or exposed top opening after sliding | Constraint remains; no passing measurements recorded |

## 6. Files and images

CAD versions are distributed across branches. These links point to the **actual branches** containing the files:

- [Base magnetic V1 (main)](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V1_Magnetic.ghx)
- [Triple torso-magnet V1 (feature/v1-torso-triple-magnet-stack)](https://github.com/Daidai1031/TrachPal/blob/feature/v1-torso-triple-magnet-stack/grasshopper/TrachPal_V1_Magnetic.ghx)
- [Straight-arm V2 (feature/v2-battery-cover-snap-fit)](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_SnapFit.ghx)
- [Inverted-U V2 (same branch)](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_UClipSnapFit.ghx)
- [Downward slide-lock + magnets V3 (main)](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V3_SlideLock.ghx)
- [Full TrachPal GHX (main)](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_Full.ghx)

Existing V1/V2/V3 test images are in [tests/test](https://github.com/Daidai1031/TrachPal/tree/fix/v1-magnetic-shoulder-resolution/tests/test). **Images document modeling/testing activity; they do not establish mechanical, print, or clinical validation.** `assets/diagrams/connection_concepts.svg` now illustrates V1 magnets + pins / V2 battery-cover snap / V3 slide lock + magnets. It is a conceptual illustration, not to scale and not validated.

## 7. Next steps

0. **Confirm the user groups first** (section 1.1): Ask clinical collaborators whether caregivers need to replace inserts. If not, separately assess simpler, more secure caregiver attachments, with V2/V3 releasable mechanisms considered for clinicians/trainers.
1. **Standardize test frame exteriors:** Confirm whether the longer strengthened V1/V2 frames are the final baseline, then align V3 without changing panels or tube openings.
2. Validate final Neck/G-tube meshes in Rhino 8 for strengthened V1, V2 Straight/U-Clip, and V3; ensure no non-manifold edges.
3. Prioritize thin edges around V3 slots, the locking path, and top-edge gaps; confirm that printed parts can actually be assembled and removed.
4. Under matching print/test conditions, record forces, gaps, stability, and damage from repeated use before choosing a full-torso mechanism.
5. Secure and enclose all small magnets and detachable parts, with safety assessment by clinical collaborators. **TrachPal remains a research prototype and must not be treated as ready for pediatric care training on this basis.**
