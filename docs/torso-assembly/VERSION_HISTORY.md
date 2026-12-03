# Torso GHX | Revision History and Index

Session: November 17–18, 2026 (America/New_York). R1–R6 are distinct from panel V1/V2/V3 and overall project V1–V5.

**R6 was the final archived November revision; on December 3 the designer chose R2 FIX1 as the basis for the V5 continuation.** All ten original files remain unchanged. The waist-seam continuation is not mold V5.4. See [session notes](SESSION_2026-11-17_18.md) and [V5 progress](V5_TORSO_PROGRESS.md).

| Revision | GHX | Changes | Status |
| --- | --- | --- | --- |
| R1 WIP | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_WIP.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_WIP.ghx) | Select torso and two points, cut openings directly; four flexible latches and four guides | Designer reported root+arm was not a valid closed oriented mesh; discontinued |
| R1 FIX1 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX1.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX1.ghx) | Integrate roots, arms and guides into meshes directly | Reported lower union closed=False, naked=4, nonmanifold=56; discontinued |
| R1 FIX2 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX2.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX2.ghx) | Per-connector operations, 0.001 mm tolerance, faceted-solid fallback | Both paths failed at connector 6/8; discontinued |
| R1 FIX3 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX3.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX3.ghx) | Offset guides from centerline, extend roots, handle meshing seams | Stalls and upper receiver 6/8 failure persisted; discontinued |
| R2 | [TrachPal_Torso_SeamOnly_R2.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2.ghx) | Seam-only processing of pre-opened hollow mesh; Manifold3D; initial MODE=1 | Degenerate triangles after duplicate welding; superseded |
| R2 FIX1 | [TrachPal_Torso_SeamOnly_R2_FIX1.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2_FIX1.ghx) | Exact duplicate-point cleanup; remove folded and duplicate fragments | TEST displayed without red components; FULL absent because MODE=1. Flexible arms rejected then; designer reselected this revision on December 3 |
| R3 | [TrachPal_Torso_BackScrew_SlideLock_R3.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_BackScrew_SlideLock_R3.ghx) | Rigid T-lock, 8 mm slide, rear screw only; FULL by default | Internal mechanism judged too large; superseded |
| R4 / B | [TrachPal_Torso_CompactRing_Pins_OptionB_R4.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_CompactRing_Pins_OptionB_R4.ghx) | Shallow ring, six short pins, two small front shoulders, rear screw; 1.5 mm travel | Independent checks recorded; subsequent request for coplanar print base; no full physical record |
| R5 / B flat | [TrachPal_Torso_OptionB_FlatBase_R5.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_OptionB_FlatBase_R5.ghx) | Coplanar upper base, 0.2 mm lower internal seat relief, sloped/peaked hole roofs | Independent geometry/base checks; later added upper inner rim |
| R6 / B double rim | [TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx) | Additional 1.6 mm upper inner rim; double-rim receiver for lower mating ring; coplanar base retained | Final November 18 revision; independent checks passed, Rhino/physical/slicing validation pending; historical branch |

## December 3, 2026: V5 waist-seam continuation

| Engineering revision | GHX | Changes | Status |
| --- | --- | --- | --- |
| R2 FIX1 Waist GTubeTop25 R1 | [Waist seam](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx) | Original four flexible latches and four optional guides; seam at G-tube opening upper edge +25 mm; resample at new section; MODE=2 default | Independent checks passed; integration, actual mesh, Rhino, slicing and physical verification pending at this stage |

Workflow: scale torso and remap sites → finalize walls and openings → generate seam → Bake/slice. See [revision manifest](../../grasshopper/torso-assembly/manifest_waist_R1.json) for source and hashes. The original ten-file integrity index follows.

## Torso V4: Integrated workflow

| File version | GHX | Changes | Status |
| --- | --- | --- | --- |
| Torso V4 | [TrachPal_Torso_V4.ghx](../../grasshopper/TrachPal_Torso_V4.ghx) | Tested customization script → fixed-mm automatic openings → actual outer G-tube edge → R2 FIX1 seam; default offset 25 mm, range 10–50 mm; default Y depth 0.88 | Wiring and seven independent geometry combinations passed; later designer confirmation of Rhino execution and slicing previews; physical verification pending |

Torso V4 identifies the integrated GHX, not historical seam R4 or overall project V4. Standalone customization, standalone seam and historical files remain available.

## Integrity index

SHA-256 identifies file bytes, not performance or strength certification. Full file sizes and Git blob hashes are in [manifest.json](../../grasshopper/torso-assembly/manifest.json).

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| TrachPal_Torso_DirectInserts_SnapAssembly_R1_WIP.ghx | 137227 | `f936aa959e1875f92187bc3037eec268201b9ce8751ab75bd3b33322fa026ae9` |
| TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX1.ghx | 139202 | `3f1181dcb45058860e032d9f2d86b609552cbecd4fc7be6e75173d674127bc85` |
| TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX2.ghx | 143783 | `c4c53527c48784044c716c5481380a97aeafc80aa7f620ff245f1609ace40827` |
| TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX3.ghx | 145234 | `0db51fa1eee7c046fca5337c2eb8ce394d7e9bb4089b245f7ebe5e65f81a76c4` |
| TrachPal_Torso_SeamOnly_R2.ghx | 119865 | `dd0046e1453a7b2b6f05df7adeb044e6fa73b21374b76197735229af08515cea` |
| TrachPal_Torso_SeamOnly_R2_FIX1.ghx | 123476 | `1f6e37b5979474b849c3737ee76cd8633a2bd5c301af93a50dced6b80dcf97a4` |
| TrachPal_Torso_BackScrew_SlideLock_R3.ghx | 122925 | `307bbde563ba055dc6415cbae50a1ef11ccedffa220c05a1c4acce0dbe42aeb8` |
| TrachPal_Torso_CompactRing_Pins_OptionB_R4.ghx | 151241 | `9ddbaadef3cd53752d9c5f68220a43e0428d178ea888c8578d37f4956ff74820` |
| TrachPal_Torso_OptionB_FlatBase_R5.ghx | 154977 | `6aa2783daa8db2746e5b2add9a667f1885ad28a998f2cba6a1a261dafdf5b7ad` |
| TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx | 163430 | `8049b40becb15e340846222bb58f7d501b5920689800fd06d0f5aac384d51851` |

## Status notes

- **R1 series:** preserves actual error history and early direct-opening workflow for traceability only.
- **R2 / FIX1:** records the computation backend and input cleanup transition. Not selected at the end of the November session; reselected December 3 for the current waist seam.
- **R3:** introduced a single rear screw, rigid retention and complete outputs by default; dimensions were rejected.
- **R4–R6:** compact Option B, flat print base and double-rim receiver evolution.
- **Option A:** discussed and briefly requested before switching to B. No standalone A GHX was delivered.
- Front/side screws were considered but rejected in favor of rear-only fastening. Undelivered intermediate drafts were not archived as key GHX files.
- Original `TrachPal_Full.ghx` and panel GHX files remain in place; the seam definitions do not overwrite them.

Archived files retain their original bytes. Early canvas notes may describe goals or status at the time; read them alongside this table and subsequent designer-reported errors rather than treating canvas validation claims as final.
