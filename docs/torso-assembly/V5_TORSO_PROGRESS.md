# V5 Torso：缩放、点位重映射与腰部接缝

更新：2026-12-03（America/New_York）。本页记录 V5 的 torso 分支，不给模具／漏斗 V5.0–V5.3 追加或重排版本号。

## 三片续作：仅上半身分前后

用户确认原两片 V4 在 Rhino 正常运行。本轮另存 [Torso V4 3Pieces](../../grasshopper/TrachPal_Torso_V4_3Pieces.ghx)，保留两片版。前三阶段脚本不变，新增第四阶段：上半身沿左右身侧分成上前、上后，下半身原样传递。

顺序明确为**先合上前＋上后，再与下半身合拢**。左右侧各两处原 V4/R2 形式弹性卡扣，及一处可选短导向；腰部接口保持。新增卡扣避开交点并寻找合适侧壁，切面不因接口失败而自动移动。

[使用说明](../TORSO_V4_3PIECES.md) · [独立检查](validation/Torso_V4_3Pieces.json)。三片版独立检查通过；实际 Rhino 运行、切片、装配和耐拆仍待验证。

## 两片集成版：Torso V4

新增 [TrachPal_Torso_V4.ghx](../../grasshopper/TrachPal_Torso_V4.ghx)，把三个已连线的阶段放在同一文档：**原始 hollow torso＋原始两点 → 定制尺寸／Y深度（默认0.88）→ 固定毫米自动开孔 → 根据真实 G-tube 外侧孔缘生成 R2 FIX1 接缝**。

`Seam Offset ABOVE GTUBE TOP` 默认 **25 mm**，slider 可调 **10–50 mm**。不再手动指定上缘点；不把孔径、卡扣和距孔距离随整体 torso 一起缩放。输入须已有中空壁厚；本版不重新掏空或恢复恒定壁厚。输出仍是完整上下两片，`MODE=2` 默认；右侧 TEST 对独立显示。

[使用说明](../TORSO_V4.md) · [三阶段源码](../../grasshopper/torso-assembly/source/torso_v4/) · [独立检查](validation/Torso_V4.json)

七组比例／距离组合通过独立检查，GHX 连线已检查；集成版 Rhino 主程序运行、切片和实物配合尚待验证。独立 Customization V1 和腰部接缝 R1 都保留，不覆盖单独展示文件。

以下保留独立阶段的接口契约和此前决定，V4 负责自动完成阶段之间的传递。

## 当前决定

- 用户明确选择已修好的 **R2 FIX1 直接弹性卡入接口** 作为本轮基础，而非 R6 的双圈／背部螺丝方案。
- 本轮仍为上下两片，只把水平接缝下移到 **G-tube 开口上缘最高点向上 25 mm**。
- 原 4 个弹性卡扣、4 段可选短导向、默认尺寸和曲面根部采样方法保留；在腰部新截面重新生成，不把旧卡扣整体平移。
- **torso 缩放先于接缝生成。** 整体缩放、前胸至后背厚度（Y 轴）调整以及 trach／G-tube 点位重映射在独立的上游 GHX 中处理，之后再接入本定义。
- 四片邮寄结构继续单独探索。用户已将 R7A 三组十二片交叉接缝小样送去打印；尚无本轮装拆结果，也没有据此选定完整四片 torso 接口。

## CAD 顺序和接口契约

1. 参考 torso 与原始 trach／G-tube 点位。
2. **上游缩放阶段**：完成整体尺寸和前后厚度调整（默认 0.88），把点位重新映射到调整后的 torso；此阶段不生成接缝。
3. **壁厚与开孔阶段**：按最终几何生成／核对壁厚和 trach／G-tube 开口。中心点不能代替开口上缘；若上游只输出未开孔 torso，需先完成这一步。
4. **本接缝阶段**：将最终、完整、已开孔且有壁厚的 hollow torso mesh 输入 `TorsoIn`；将同一最终模型的 G-tube 开口上缘最高点输入 `GTubeUpperEdge`。
5. 保持 `SeamOffset=25` mm，生成完整 `UpperTorso / LowerTorso`。默认 `Mode=2`；辅助 TEST 输出不与 FULL 混合导出。
6. Bake 两个 FULL 输出 → STL → Bambu Studio 切片／打印。

上游 [TrachPal_Torso_Customization_V1.ghx](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) 已在另一会话的提交 `3cb0d90` 中归档；此前只记录连接契约；现已由 Torso V4 自动串联，主程序运行仍待验证。其脚本声明输出 `ScaledTorso`、`TrachPoint`、`GTubePoint`，后两者是中心点，不能直接当作本阶段的开口上缘点。可在同一个 Grasshopper 文档里把上游输出连入本组件，也可先 Bake 上游结果再 Set Mesh／Set Point。独立缩放定义保持原位，V4 复用相同的定制脚本。

**25 mm、卡扣尺寸和配合间隙是在最终尺度下定义的毫米尺寸。** 不应先生成接口，再把 torso 连同卡扣整体缩放，否则会同时改变切缝距孔的距离、管孔尺寸、壁厚和配合间隙。改变上游几何后，应更新开口上缘参考并重新生成接缝。

| 本阶段输入／输出 | 要求 |
| --- | --- |
| `TorsoIn` | 完整、未分体、已开孔、有壁厚、无旧接口的 mesh；直立 World +Z，单位 mm |
| `GTubeUpperEdge` | 当前最终模型上 G-tube 开口边缘最高点；不是中心，也不能沿用其他平移／缩放状态下的旧点 |
| `SeamOffset` | 默认 25 mm，沿 World +Z 测量 |
| `UpperTorso / LowerTorso` | 最终两片；保留原 R2 FIX1 接口；用于 Bake／导出 |
| `TestUpper / TestLower` | 原版局部测试输出；不能混入完整模型导出 |

## 文件与分支

| 范围 | 文件／记录 | 状态 |
| --- | --- | --- |
| 当前集成版 | [Torso V4](../../grasshopper/TrachPal_Torso_V4.ghx) | 定制→开孔→接缝已连接；独立检查通过，Rhino运行／切片／实物待验证 |
| 保留的独立接缝阶段 | [R2 FIX1 Waist +25 mm GHX](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx) | 已交付并归档；独立几何检查通过，当前实际 mesh／Rhino 主程序／切片／实物待验证 |
| 使用与验证细节 | [腰部接缝说明](R2_FIX1_WAIST_GTubeTop25_R1.md) | 保留本轮 MD，含参数、操作和边界 |
| 审阅源码 | [嵌入 Python](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) | 与 GHX 内嵌脚本逐字一致 |
| 上游缩放与点位映射 | [Customization V1](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) | 已在 Rhino 8 打开并完成独立视觉测试；默认深度 0.88；串联待验证；[详细记录](../TORSO_CUSTOMIZATION.md) |
| 历史弹性卡扣基础 | [R2 FIX1 原件](../../grasshopper/torso-assembly/archive/TrachPal_Torso_SeamOnly_R2_FIX1.ghx) | 保留原始字节 |
| 历史螺丝方案 | [R6 双圈版](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx) | 保留，供比较，不是本次选定的接口基础 |

![参考模型上的接缝下移](../../assets/v5/torso/R2_FIX1_Waist_Preview.png)

图使用仓库参考 torso 和按历史测试参数重建的诊断孔，不是用户当前模型截图或已验证的缩放结果。实际切缝始终由当前输入上缘点决定。

## 上游加载检查记录

本轮读取提交 `3cb0d90d0dcc05e508e4b8d50fbe2dfee374014f` 中的 `grasshopper/TrachPal_Torso_Customization_V1.ghx` 时，独立 XML 解析报 `mismatched tag: line 802, column 2`，文件尾部存在标签不匹配。缩放会话随后更新至提交 `d1c592f795df16cc400705d6df79b1a423d9769a`，本轮重新读取后的 XML 结构检查已通过。本次没有改写该文件。随后用户在 Rhino 8 成功打开并展示缩放模型与映射点预览，比较 0.86 后选择 0.88 作为更自然的默认深度比例（提交 `7ec6df1`）。独立视觉测试已完成；点位临床核对及与接缝的串联仍待验证。详见 [Torso Customization](../TORSO_CUSTOMIZATION.md)。

## 本轮验证与下一步

[独立检查 JSON](validation/R2_FIX1_Waist_GTubeTop25_R1.json) · [源码比较](validation/R2_FIX1_Waist_GTubeTop25_R1_source_comparison.json) · [文件清单](../../grasshopper/torso-assembly/manifest_waist_R1.json)

独立检查覆盖：闭合和连通、STL 往返、rhino3dm 转换、组装终点干涉、旧挡肩几何阻挡、切缝区域外表面保留、整体平移一致性，以及设回旧高度时与旧脚本的输出对照。独立 R1 的记录未覆盖集成；现 Torso V4 已完成连线和独立几何检查。仍未完成集成 V4 的 Rhino 主程序执行、用户实际 mesh 的本轮生成、切片或实体装拆／疲劳测试。

- [x] 复查缩放会话修复后的上游 GHX XML 结构（`d1c592f`）。
- [x] 在 Rhino 中完成 torso 缩放和点位重映射预览的独立视觉测试（优选 0.88）。
- [x] 在 Torso V4 连接缩放、自动开孔、真实外侧上缘和接缝阶段，距离默认25 mm可调。
- [ ] 在实际输入上核对最终壁厚、孔径和自动上缘，再验证完整流程。
- [ ] 在 Rhino 中确认接缝高于开口上缘 25 mm、完整两半可输出且无红色组件。
- [ ] 记录完整模型的打印方向、支撑、配合与拆卸结果。
- [ ] 根据十二片小样的实际结果，再决定四片方案及曲面交点处理。


