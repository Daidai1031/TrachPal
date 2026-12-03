# TrachPal｜Torso 上下分体连接记录

记录范围：2026-11-17 至 2026-11-18，America/New_York。

本目录记录这次会话中 torso 接缝的需求、方案选择、GHX 调试、打印方向修改及关键文件。这里的 **R1–R6 是完整 torso 上下两半的装配修订**，与项目整体 V1–V5、以及 [panel V1/V2/V3 连接测试](../PANEL_CONNECTION_TESTS.md) 是不同命名体系。

## 当前文件

**最新讨论版本：[TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx)**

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
| [SESSION_2026-11-17_18.md](SESSION_2026-11-17_18.md) | 按顺序记录用户原话、助手答复要点、错误信息和处理结果；是对话纪要，不是平台逐字导出 |
| [DECISIONS.md](DECISIONS.md) | 需求、最终决定、被否决的设计及选择原因 |
| [VERSION_HISTORY.md](VERSION_HISTORY.md) | 本次十个 GHX 文件、各版变化和已知状态 |
| [PRINT_AND_VALIDATION.md](PRINT_AND_VALIDATION.md) | R6 使用方法、参数、装配与打印方向、Bambu 支撑排查及验证边界 |
| [validation/](validation/) | 本次会话遗留的九份独立检查 JSON 原样存档 |
| [manifest.json](../../grasshopper/torso-assembly/manifest.json) | GHX 文件大小、SHA-256、Git blob 哈希和结构检查记录 |

## 文件组织

```text
grasshopper/torso-assembly/
  TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx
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

## 继续工作

1. 用实际已开孔 torso 在 Rhino 中运行 R6，记录参数、输入 mesh 来源和最终输出。
2. 先检查并打印 TEST 试件，确认 1.5 mm 滑入动作与销/孔间隙。
3. 在切片预览中检查双圈槽顶部、孔顶、止退槽和螺母仓的支撑；不要把“共面底面”理解为“整件完全免支撑”。
4. 记录完整两半的最大接缝、前侧抬起、螺丝/螺母实际尺寸及装拆损伤，再决定下一次 CAD 修改。
