# TrachPal｜Torso 上下分体连接记录

记录范围：2026-11-17–18 的原始归档，以及 2026-12-03 的 V5 腰部接缝续作（America/New_York）。

本目录记录这次会话中 torso 接缝的需求、方案选择、GHX 调试、打印方向修改及关键文件。这里的 **R1–R6 是完整 torso 上下两半的装配修订**，与项目整体 V1–V5、以及 [panel V1/V2/V3 连接测试](../PANEL_CONNECTION_TESTS.md) 是不同命名体系。

## 当前集成版：Torso V4

[**TrachPal_Torso_V4.ghx**](../../grasshopper/TrachPal_Torso_V4.ghx) 已串联定制尺寸／Y深度、固定毫米开孔、自动 G-tube 外侧上缘与 R2 FIX1 接缝。默认深度0.88，距孔25 mm可用slider调10–50 mm，仍输出上下两片。

[V4 使用说明](../TORSO_V4.md) · [V5 进度](V5_TORSO_PROGRESS.md) · [检查记录](validation/Torso_V4.json)

以下保留独立接缝阶段与历史记录；它们不再是当前的一体化入口。

## 独立阶段：R2 FIX1 腰部接缝

**当前文件：[TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx)**

用户于 2026-12-03 明确选择 R2 FIX1 的原弹性卡入接口。本版保留 4 个卡扣与可选 4 段短导向，只把接缝下移到当前 G-tube 开口上缘 +25 mm；仍为上下两片。先完成上游 torso 缩放、点位重映射及最终壁厚／开孔，再输入完整已开孔 mesh 与同坐标系上缘点。上游 [缩放 GHX](../../grasshopper/TrachPal_Torso_Customization_V1.ghx) 已由另一会话归档，修复后的 `d1c592f` 快照 XML 结构检查已通过；本提交未改写或集成它，检查记录见 V5 记录。

[V5 工作流与进度](V5_TORSO_PROGRESS.md) · [本版使用说明](R2_FIX1_WAIST_GTubeTop25_R1.md) · [源码](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) · [检查记录](validation/R2_FIX1_Waist_GTubeTop25_R1.json)

独立几何检查通过；实际 mesh、Rhino 主程序、切片和实物配合待验证。原 R2 FIX1 文件原样保留；不把本次选择改写成此前就已选定。

## 历史 R6 分支（11 月 18 日）

**当时最新讨论版本：[TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx)**

- 直接输入在 Rhino 中已开孔、已有壁厚的完整 hollow torso mesh。
- 上半身外圈、下半身搭接圈、上半身新增内圈形成配合。
- 六个短定位销：前侧三个、左右各一个、后侧一个。
- 前侧两处小型刚性止退肩；仅背部一颗 M3 螺丝＋六角螺母。
- 上半身内外圈、定位孔座、止退槽座和背部座的底面位于切面，可将切面作为打印底面。
- B 方案需要约 1.5 mm 的短距离滑入；不是直接按压的弹性卡扣。

**状态：结构原型。** 已有独立测试模型上的几何检查；没有本次 R6 的 Rhino 实测、最终用户 mesh 的独立核对、实物配合/力学/耐久或出院带回家使用验证记录。用户曾报告中间版本“不爆红”，不能据此把之后每个修订都标为验证完成。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [V5_TORSO_PROGRESS.md](V5_TORSO_PROGRESS.md) | 当前 V5 腰部接缝与上游缩放连接契约 |
| [R2_FIX1_WAIST_GTubeTop25_R1.md](R2_FIX1_WAIST_GTubeTop25_R1.md) | 当前版使用、参数和检查边界 |
| [SESSION_2026-11-17_18.md](SESSION_2026-11-17_18.md) | 按顺序记录用户原话、助手答复要点、错误信息和处理结果；是对话纪要，不是平台逐字导出 |
| [DECISIONS.md](DECISIONS.md) | 需求、最终决定、被否决的设计及选择原因 |
| [VERSION_HISTORY.md](VERSION_HISTORY.md) | 本次十个 GHX 文件、各版变化和已知状态 |
| [PRINT_AND_VALIDATION.md](PRINT_AND_VALIDATION.md) | R6 使用方法、参数、装配与打印方向、Bambu 支撑排查及验证边界 |
| [validation/](validation/) | 本次会话遗留的九份独立检查 JSON 原样存档 |
| [manifest.json](../../grasshopper/torso-assembly/manifest.json) | GHX 文件大小、SHA-256、Git blob 哈希和结构检查记录 |

## 文件组织

```text
grasshopper/torso-assembly/
  TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx  # 当前 V5 续作
  TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx # 历史分支
  archive/       # R1 WIP/FIX1/FIX2/FIX3，R2/FIX1，R3，R4，R5
  source/        # 从 R6 原样解出的嵌入式 Python，供代码审阅
  manifest.json
docs/torso-assembly/
  README.md
  SESSION_2026-11-17_18.md
  DECISIONS.md
  VERSION_HISTORY.md
  PRINT_AND_VALIDATION.md
  validation/
```

历史 GHX 保留原始文件名与原始字节，方便对比；**archive 中包含用户已报告报错/卡顿的版本，不应直接当成推荐打印文件。**

本次归档没有删除或改写原来的 panel 测试 Markdown、原有 GHX 或模型。仓库根 README 只增加了本次记录的入口。

## 当前续作的下一步

1. 先完成独立的 torso 缩放及点位重映射，核对最终壁厚与开口。
2. 将最终完整已开孔 torso 和实际 G-tube 开口上缘点输入腰部接缝版；默认 MODE=2。
3. 在 Rhino 与实物中验证切缝高度、卡扣配合与拆卸，再评估四片包装方案。

## 历史 R6 待验证事项

1. 用实际已开孔 torso 在 Rhino 中运行 R6，记录参数、输入 mesh 来源和最终输出。
2. 先检查并打印 TEST 试件，确认 1.5 mm 滑入动作与销/孔间隙。
3. 在切片预览中检查双圈槽顶部、孔顶、止退槽和螺母仓的支撑；不要把“共面底面”理解为“整件完全免支撑”。
4. 记录完整两半的最大接缝、前侧抬起、螺丝/螺母实际尺寸及装拆损伤，再决定下一次 CAD 修改。


