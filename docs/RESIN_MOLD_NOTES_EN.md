# Resin Mold Notes

[中文版](RESIN_MOLD_NOTES.md) | English

> Scope: Experience using resin 3D printing to make silicone casting molds during TrachPal V4.
> Status: Process notes for a research prototype, **not a validated standard procedure**. Items marked “to be confirmed” have not been documented and need further testing or comparison with the resin manufacturer's instructions.

![Resin mold workflow|700](../assets/diagrams/resin_workflow.svg)

## Materials and equipment

| Item | Details | Notes |
| --- | --- | --- |
| Printer | Formlabs **Form 4** | |
| Resin | Formlabs **Clear Resin V5** | |
| Washing time | **5 minutes** | Alcohol |
| Post-curing | **5 minutes, without heating** | |
| Slicer | Formlabs PreForm | Layer height, orientation, and support settings to be confirmed |

> Washing and curing times are recalled by the operator and have not been checked against Formlabs' official instructions. Remove this note after verification.

## 1. Why switch to resin molds?

| Aspect | V1–V3 PLA (FDM) molds | V4 resin molds |
| --- | --- | --- |
| Visibility during casting | Opaque; silicone filling cannot be seen | Transparent; filling, bubbles, and unfilled areas can be observed directly |
| Stiffness | More flexible; held closed by hand or rubber bands | Intended to be stiffer and closed with clamps; adequacy still needs validation |
| Surface | Visible layer lines; silicone tends to stick | Finer surface, but sanding and coating are still needed |
| Post-processing | Limited | More steps: washing, curing, support removal, sanding, and coating |

**Key point:** Resin molds address visibility and stiffness. They do **not** establish that the casting process works reliably. Demolding, leakage, and broken alignment features still need separate tests.

## 2. Process and practical notes

### 2.1 Modeling and print preparation

- Molds are generated in Rhino + Grasshopper and include A/B cavity halves, a core, alignment pins/holes, a pouring inlet, vents, and engraved dates/tube models (see the [Grasshopper organization notes, in Chinese](TrachPal_GHX_整理说明.md)).
- Set the orientation and generate supports in Formlabs PreForm. Internal cavity surfaces and mold mating faces are critical; avoid support marks on these surfaces where possible. Current orientation angles: to be confirmed.
- STL files do not encode units. Confirm dimensions in **mm** before printing.

![Resin molds on the build platform](../assets/v4_resin-molds_on-build-platform.jpg)
*Molds hanging from the build platform with their supports.*

### 2.2 Washing and post-curing

- Wash after printing to remove uncured surface resin, then UV post-cure. Curing inadequately washed resin molds can leave sticky or whitish residue on the surface.
- Recorded Clear V5 settings: **5-minute wash**; **5-minute UV post-cure without heating**.
- The washing solvent (to be confirmed) and other parameters should follow **Formlabs' official instructions**.

![Molds in the wash basket](../assets/v4_resin-molds_wash-basket.jpg)
*Molds and funnel in the wash basket. Attached support bases and lettering are visible.*

![UV post-curing](../assets/v4_resin-molds_uv-postcure.jpg)
*Molds and funnel in the UV curing chamber.*

### 2.3 Support removal and sanding

- Remove supports, then sand from coarse to fine grit, focusing on mating faces and the pouring inlet.
- Mating faces must be **flat**: uneven faces can leak silicone, while excessive sanding changes cavity dimensions and alignment fits.
- Sandpaper grit sequence: to be confirmed. The photo shows three different grades.

![Sandpaper](../assets/v4_resin-post_sandpaper-grit.jpg)
*Sandpaper progressing from coarse to fine.*

### 2.4 Shellac coating

- Apply shellac after sanding to make the surface smoother and clearer and improve the surface for demolding.
- Coating adds thickness and may affect alignment pin/hole and mating-face fits. Check assembly again after coating.
- Whether shellac causes cure inhibition or adhesion problems with the silicone used: to be confirmed. Test a small sample first.

![Shellac](../assets/v4_resin-post_shellac.jpg)
*Shellac container and a small part awaiting coating.*

#### Sanding comparison: rough sanding vs. progressively finer sanding + shellac

![Rough sanding compared with progressively finer sanding and shellac](../assets/v4_resin-mold_sanded-vs-polished-halves.jpg)
*Left: rough sanding leaves a frosted, whitish, opaque surface. Right: progressively finer sanding plus shellac produces a clear surface through which the cavity is visible.*

| | Rough sanding (left) | Progressively finer sanding + shellac (right) |
| --- | --- | --- |
| Method | One sanding pass after support removal | Progressively finer grits, followed by shellac; grit sequence to be confirmed |
| Appearance | Frosted, whitish, opaque | Clear |
| Casting visibility | Filling inside the cavity is difficult to see | Filling and bubbles can be observed directly |
| Surface | Scratches remain; silicone may grip the surface | Smoother; expected to aid demolding, pending casting validation |
| Tradeoff | Quick | More steps and time; coating adds thickness, requiring fit checks |

**Key point:** The visibility advantage of these clear resin molds emerges after progressive sanding and coating; rough sanding leaves the surface opaque. Easier demolding is an expectation only—no comparative casting data yet confirms it.

![Mold parts after sanding and shellac](../assets/v4_resin-mold_sanded-parts-set.jpg)
*Mold components after sanding and shellac coating.*

### 2.5 Mold assembly and casting tests

- Spray mold release before casting.
- Use clamps instead of holding the mold closed by hand. **Tapered alignment features** replace the cylindrical connections that broke easily in V1–V3.
- The funnel attaches through an “insert and rotate” bayonet fitting. Its small features are currently brittle and may break.
- After pouring silicone, **manually rock/shake the mold** for two purposes:
  1. Help silicone flow throughout the cavity and avoid incomplete filling.
  2. Release air bubbles trapped in the cavity.
- Through the clear mold, observe bubble movement and the advancing silicone front to assess filling and air release.
- Keep the mold clamped and the funnel secured while rocking/shaking to prevent leaks or bayonet disengagement. Motion amplitude, direction, and duration: to be confirmed.

![Assembled funnel and mold](../assets/v4_resin-mold_funnel-assembled.jpg.jpg)
*Funnel mounted on the closed mold.*

![Casting test with the mold clamped](../assets/v4_resin-mold_cast-test_clamped.jpg)
*Clamps and rubber bands hold the mold closed as blue silicone is poured through the funnel. Filling is visible through the clear mold.*

## 3. Known issues as of V4

- The front of the two-piece torso does not close completely (see below).
- Small features on the funnel bayonet fitting break easily.
- Demolding and mold-release application are not yet stable, repeatable processes.
- The effect of coating thickness on fit has not been quantified.

![Two-piece torso](../assets/v4_full-torso_two-part-split.jpg)
*First V4 full-torso print, split into two sections with an overlapping lip at the join.*

## 4. Next steps

- [ ] Record PreForm settings (layer height, orientation, supports) and washing solvent; verify the 5-minute wash / 5-minute cure against official instructions.
- [ ] Standardize orientation and support placement to avoid marks on cavity and mating surfaces.
- [ ] Specify the sanding grit sequence and coating thickness, then recheck alignment fits.
- [ ] Run a small silicone + shellac + mold-release compatibility test.
- [ ] Strengthen the funnel bayonet features.
- [ ] Record effective rocking/shaking amplitude, direction, and duration so the manual process is repeatable.
- [ ] For each casting, record leaks, incomplete filling, bubbles, demolding difficulty, and mold damage in a log under `tests/`.

## 5. Safety and compliance notes

- Use gloves and ventilation when handling uncured resin, washing solvent, and shellac solvent; follow laboratory rules.
- Resin molds are used only to make training models; they are **not clinical device components**. Suitability of the silicone castings for skin contact or any clinical use requires confirmation with clinical collaborators and the material documentation.
