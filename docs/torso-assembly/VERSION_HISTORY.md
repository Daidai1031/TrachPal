# Torso GHX｜版本历史与索引

会话：2026-11-17–18（America/New_York）。这里的 R1–R6 不等于 panel 的 V1/V2/V3 或项目整体 V1–V5。

**最新讨论版本为 R6，不标记为生产/家庭使用已验证。** 十个文件全部保留，不以“最新”覆盖历史文件名。对话详见 [SESSION](SESSION_2026-11-17_18.md)。

| 版本 | GHX | 变化 | 状态 |
| --- | --- | --- | --- |
| R1 WIP | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_WIP.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_WIP.ghx) | 选 torso/两点，直接开孔；4 弹性卡扣＋4 导向 | 用户报告 root+arm 不是有效闭合定向 mesh；停用 |
| R1 FIX1 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX1.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX1.ghx) | 根部/臂及导向直接构成一体 mesh | 用户报告 lower union closed=False，naked=4，nonmanifold=56；停用 |
| R1 FIX2 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX2.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX2.ghx) | 逐连接件、0.001 mm 公差、faceted-solid 回退 | 用户报告 connector 6/8 两条路径失败；停用 |
| R1 FIX3 | [TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX3.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_DirectInserts_SnapAssembly_R1_FIX3.ghx) | 导向错开中线，加长根部，处理转网格接缝 | 用户仍报告卡顿、upper receiver 6/8 失败；停用 |
| R2 | [TrachPal_Torso_SeamOnly_R2.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2.ghx) | 只处理已开孔 hollow mesh；Manifold3D；初始 MODE=1 | 用户报告 duplicate welding 后有退化三角面；已替代 |
| R2 FIX1 | [TrachPal_Torso_SeamOnly_R2_FIX1.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2_FIX1.ghx) | 精确重复点清理、去折叠/重复碎面 | 用户报告 TEST 正常且不再爆红；FULL 未显示是 MODE=1；弹性臂被否决 |
| R3 | [TrachPal_Torso_BackScrew_SlideLock_R3.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_BackScrew_SlideLock_R3.ghx) | 刚性 T 锁，8 mm 滑入，仅背部螺丝；默认 FULL | 用户明确说内部太大、不够精巧；已替代 |
| R4 / B | [TrachPal_Torso_CompactRing_Pins_OptionB_R4.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_CompactRing_Pins_OptionB_R4.ghx) | 浅环＋6 短销＋2 小前肩＋背部螺丝；1.5 mm 行程 | 独立检查有记录；后续要求切面共面打印；无完整实物记录 |
| R5 / B flat | [TrachPal_Torso_OptionB_FlatBase_R5.ghx](../../grasshopper/torso-assembly/archive/TrachPal_Torso_OptionB_FlatBase_R5.ghx) | 上半身共面底，内部下座退让 0.2 mm，斜顶/尖顶孔 | 独立几何/底面检查；后续增加上半身内围边 |
| R6 / B double rim | [TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx) | 上半新增 1.6 mm 内圈，双圈接收下半搭接圈；保持共面底 | 最新讨论版本；独立检查通过，Rhino/实物/切片验证待记录 |

## 完整性索引

以下 SHA-256 用于识别文件字节，不是性能或强度认证。完整文件大小和 Git blob 哈希另见 [manifest.json](../../grasshopper/torso-assembly/manifest.json)。

| 文件 | 字节数 | SHA-256 |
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

## 文件状态说明

- **R1 系列**：保留实际报错链和早期直接开孔工作流，仅作追溯。
- **R2 / FIX1**：记录运算后端与输入清理转折；其弹性卡扣并非最终选型。
- **R3**：记录后侧单螺丝、刚性保持和完整输出默认值的转折；尺寸被用户否决。
- **R4–R6**：B 方案的紧凑化、平底打印和双圈接收槽演进。
- **A 方案**：讨论过且用户短暂要求过，随后改选 B；本会话没有独立 A GHX，不能虚构一个文件。
- 中途考虑过前/侧螺丝，但用户要求只保留背部；本次没有把未交付的中途草稿当成关键 GHX 归档。
- 原仓库 `TrachPal_Full.ghx` 及 panel GHX 保持原位，不把本轮独立接缝定义覆盖到它们上面。

归档中的文件保持原始字节，因此早期文件的画布说明可能仍含其当时的目标和状态；应结合本表与用户实际报错阅读，不能因为画布写有检查通过就忽略之后用户反馈。
