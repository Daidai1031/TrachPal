# TrachPal Torso V4：定制 → 自动开孔 → 腰部接缝

日期：2026-12-03。文件：[TrachPal_Torso_V4.ghx](../grasshopper/TrachPal_Torso_V4.ghx)。

Torso V4 是本次集成 GHX 的版本号，属于项目 V5 的 torso 工作流；不改写项目整体 V4、旧接缝 R4 或模具 V5.0–V5.3 的命名。`models/torso_v4` 现有十二片试样文件保持不变。

## 打开和使用

1. Rhino 8 / Grasshopper，模型单位 **mm**，原始 torso 站立、头朝 **World +Z**。
2. 保持 `RUN=0`，左侧 `01 ORIGINAL HOLLOW TORSO` → Set one Mesh。使用完整、已有中空壁厚、未开 trach／G-tube 孔、无旧接缝或卡扣的原始模型。仓库 `models/torso_basic.stl` 为本轮独立检查的参考输入。
3. `02 ORIGINAL TRACH CENTRE`、`03 ORIGINAL GTUBE CENTRE` → Set one Point，指定原始模型的两个外表面中心参考点，坐标系与原模型一致。**不要输入已经缩放的点或已开孔的 torso。**
4. 整体比例默认 `1.00`，前后深度比例默认 **`0.88`**，对应你在独立模块中选定的视觉结果。
5. 核对两个 Opening DIAMETER（默认 **16.3 /24.3 mm**）。它们是开孔直径，沿用历史 R2 独立测试的起点，可用 slider 调整；不是 trach 4／4.5／5／6 的 nominal ID，也不是已验证的 insert 适配尺寸。按实际硅胶 insert 与接口核对。
6. `Seam Offset ABOVE GTUBE TOP` 默认 **25 mm**，可调 **10–50 mm**，沿 World +Z 测量。
7. 保持 `MODE=2`，把 `RUN=1`。三个阶段已经连好，不用再自己连接两份 GHX，也不用指定 G-tube 上缘点。
8. 只 Bake 最右侧 **FULL UPPER / FULL LOWER**，导出 STL 后切片。隐藏 Rhino 原始模型更容易观察。不要把 SCALED、OPENED、TEST 或参考点一起混入完整打印件。

## 已连接的三个阶段

| 阶段 | 输入 → 输出 | 实现 |
| --- | --- | --- |
| 1 Customize | 原始 torso、原始两点、整体／深度比例 → ScaledTorso、TrachPoint、GTubePoint | 原已测试 Customization V1 脚本保持不变；先在原 mesh 上投影点，再用同一个变换映射 |
| 2 Openings | 缩放结果、映射两点、固定毫米孔径 → OpenedTorso、GTubeUpperEdge | 在缩放后的表面位置／法线方向开两个圆柱孔；自动识别真实 G-tube **外侧**孔缘最高点 |
| 3 Seam | 已开孔 torso、自动上缘点、距离 slider → 完整两半＋局部试件 | 保留 R2 FIX1 卡扣、短导向和曲面根部采样，在腰部新截面重新生成 |

阶段 1 使用 X=`Overall`、Y=`Overall × ChestDepth`、Z=`Overall`，以原 bounding box 的底部中心为缩放基点。0.88 只减少前后厚度，不是减少垂直胸高或左右宽度；它影响整个 torso，包括颈部。

开孔和接口在缩放**之后**生成，孔径、25 mm 距离、卡扣尺寸、咬合及配合间隙均为最终模型的毫米尺寸。不要再整体缩放最终 FULL 输出。

## 自动上缘与切缝高度

`Seam Z = actual outer G-tube opening upper-edge Z + SeamOffset`

G-tube 孔沿局部表面法线开出，倾斜或曲率会改变其外侧边缘。程序从开孔后的真实网格中查找孔壁交点，并对未开孔原壳射线采样，以排除内壁孔缘。**不使用中心 Z＋半径来猜测上缘**，也不使用仓库固定的 Z 坐标。高度始终按当前模型计算。

改深度、整体比例或孔径后，孔和上缘会更新；改 SeamOffset 只需重建下游接缝，开孔阶段会复用未变化的缓存。上下两片始终在输入坐标系，辅助 TEST 对沿 +X 移到右侧，避免和完整模型重叠预览。

## 参数

| Slider | 默认 | 范围／用途 |
| --- | --- | --- |
| Overall Scale | 1.00 | 0.50–1.50，原独立模块范围 |
| Chest Depth Scale | 0.88 | 0.50–1.20，仅 Y 深度 |
| Trach Opening DIAMETER | 16.3 mm | 8–30 mm |
| G-tube Opening DIAMETER | 24.3 mm | 12–45 mm |
| Seam Offset ABOVE GTUBE TOP | 25 mm | 10–50 mm，最终物理距离 |
| MODE | 2 | 2：完整两半＋TEST；1：仅 TEST，FULL 故意为空 |
| Fit Gap | 0.35 mm | 原 R2 FIX1 单边槽间隙 |
| Hook undercut | 0.45 mm | 原 R2 FIX1 咬合 |
| Beam thickness / flexible length | 1.6 /20 mm | 原 R2 FIX1 |
| Guide height | 6 mm | 原四段短导向，可用 Guides 关闭 |

调参数前先 `RUN=0`，完成后 `RUN=1`。阶段 1 可在 RUN=0 时预览定制；中间 SCALED／OPENED mesh 参数默认关闭 Preview，按需开启。最终 FULL 和右侧 TEST 默认显示。

## 输入与制造边界

- **已有中空壁厚**是输入条件。本版不将实心 torso 自动掏空，不重新生成恒定壁厚；整体和 Y 缩放会改变输入壁厚，R2 接口仍检查局部壁厚至少 2.8 mm。
- 缩放 slider 保留原定制模块范围，但其中部分值会因壁厚、孔或接口空间不足而不能通过制造阶段。停止并报告原因优于跳过这些检查。
- 自动开孔仅生成两个圆柱通孔，不在本版新增硅胶 insert、模具或防脱座。实际孔径与 insert 保持方式仍需核对。
- 沿用 4 个 R2 FIX1 弹性卡扣与可选 4 段短导向，不使用 R6 螺丝方案或 R7A 平面拨片，不增加前后四片切缝。
- 原 R2 FIX1 没有专门的外部释放按钮；本版不声称已经解决反复拆卸和耐久。
- 首次加载可安装 `numpy / manifold3d==3.5.5`，使用 Rhino 8 Python 3。45 秒预算只在 native 运算之间检查，不能中断单次底层调用。

## 验证

[独立检查](torso-assembly/validation/Torso_V4.json) · [结构与源码记录](torso-assembly/validation/Torso_V4_structure.json)

已在独立 CPython 中，以仓库原始 hollow torso 和历史诊断参考点检查：

- 默认 Overall=1、Depth=0.88、Offset=25 的完整流程；FULL、OPENED 和 TEST 闭合、定向且单一连通；STL 写出重读与 rhino3dm 转换通过。
- 深度 1.00／0.86／0.88、整体 0.90／1.00／1.10、距孔 10／25／50 mm 的七组组合通过几何检查。
- 圆柱开孔直径在整体缩放后仍保持 16.3／24.3 mm；真实外侧孔缘＋所选距离等于接缝高度。
- 组装终点无体积干涉，保留原挡肩的 1 mm 轴向抬起几何阻挡检查。它不是受力或弹性仿真。
- 接缝区域以外的开孔壳体表面保留、整体平移后高度一致、MODE=1 行为、实心输入与非法孔径拒绝。
- 三个组件的实际连线、XML、GUID、参数计数和源码一致性；定制脚本与旧接缝几何核心保持不变。

**更新：** 用户已确认两片 V4 可在 Rhino 中运行，并提供 Bambu Studio 切片预览。实际打印、实物配合／释放／疲劳和临床点位核对仍待确认。

## Bambu Studio 两片式切片记录 — 2026-12-03

| 打印板 | 模型 (g) | 支撑 (g) | 总耗材 (g) | 总长度 (m) | 总时间 | 软件估算成本 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 1 — Lower（共用） | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| Plate 2 — Full Upper | 284.49 | 58.69 | 343.18 | 113.24 | 11h12m | 5.49 |
| **合计** | **385.62** | **65.01** | **450.63** | **148.69** | **14h42m** | **7.21** |

Plate 2 截图确认 Bambu Lab H2S、PLA Basic、0.4 mm Standard nozzle、0.20 mm Standard profile、Tree (auto) / Default、30° threshold、On build plate only / Support critical regions only / Remove small overhangs 均关闭、Raft layers 0、Initial layer density 90%、Initial layer expansion -1 mm。支撑基底与界面材料为 Default。此前记录的 Outer brim 8 mm 为项目切片设置，本张截图没有显示 Brim 参数。

![Plate 2 — Full Upper slicing preview](../assets/torso-v4-3pieces/plate2_upper_2pieces.png)

图片等待用户上传 PNG；以下均为切片估算，不代表实物打印成功。

### 两片式与三片式对比

| 指标 | 两片式（Plate 1 + 2） | 三片式（Plate 1 + 3 + 4） | 三片式增量 |
| --- | ---: | ---: | ---: |
| 模型耗材 | 385.62 g | 395.56 g | +9.94 g |
| 支撑耗材 | 65.01 g | 86.73 g | +21.72 g |
| 总耗材 | **450.63 g** | **482.28 g** | +31.65 g (+7.0%) |
| 耗材长度 | 148.69 m | 159.13 m | +10.44 m |
| 支撑占比 | 14.4% | 18.0% | +3.6 percentage points |
| 总时间 | **14h42m** | **16h45m** | +2h03m (+13.9%) |
| 软件估算成本 | 7.21 | 7.71 | +0.50 (+6.9%) |

两种方案共用 Plate 1 Lower（依据三片 GHX 直接传递原下半身的设计），比较假设其切片设置与耗材不变。时间为各板顺序打印的总时间之和；成本币种未显示。三片式额外支撑占新增耗材约 68.6%，可能换来更紧凑的包装及更容易接触内部支撑，但实际拆支撑、装配、包装和耐久性尚未验证。

[三片式详细打印记录](TORSO_V4_3PIECES.md)

## 三片式 Upper 同板打印 — Plate 5

2026-12-03 新增同板切片方案：将两个 Upper 壳体同时放在 Plate 5，Lower 仍使用 Plate 1。

| 打印板 | 模型 (g) | 支撑 (g) | 总耗材 (g) | 总长度 (m) | 总时间 | 软件估算成本 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 5 — Both upper shells | 294.27 | 81.06 | 375.33 | 123.84 | 13h13m | 6.00 |
| Plate 1 — Lower | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| **合计** | **395.40** | **87.38** | **482.78** | **159.29** | **16h43m** | **7.72** |

Plate 5 准备时间 5m25s，模型打印时间 13h8m；总时间采用软件显示的 13h13m。截图确认 H2S、PLA Basic、0.4 mm nozzle、0.20 mm Standard、Tree (auto) / Default、30° threshold、三个支撑限制选项均关闭、Raft 0、Initial layer density 90%、Initial layer expansion -1 mm。本图未显示 brim 参数，不能单独核实其 8 mm 设置。

![Plate 5 — Both upper shells on one plate](../assets/torso-v4-3pieces/plate5_upper_combined.png)

图片待用户上传 PNG。

### 三种完整打印方案对比

| 指标 | 两片式（1+2） | 三片式分板（1+3+4） | 三片式 Upper 同板（1+5） |
| --- | ---: | ---: | ---: |
| 打印板数量 | 2 | 3 | 2 |
| 模型耗材 | 385.62 g | 395.56 g | 395.40 g |
| 支撑耗材 | 65.01 g | 86.73 g | 87.38 g |
| 总耗材 | **450.63 g** | **482.28 g** | **482.78 g** |
| 耗材长度 | 148.69 m | 159.13 m | 159.29 m |
| 总时间 | **14h42m** | **16h45m** | **16h43m** |
| 软件估算成本 | 7.21 | 7.71 | 7.72 |

同板相比分板：减少一个打印板，节省 2 min，增加 0.50 g 耗材和 0.01 估算成本。相比两片式：增加 32.15 g（7.1%）及 2h01m（13.7%）。同板主要减少启动和换板操作；两个高薄壳同板打印也可能扩大单次失败的影响，需检查支撑与首层。所有数字为切片估算，假设共用 Lower 设置不变，成本币种未显示；实际打印成功率及装配未验证。

## 文件

- [Torso V4 GHX](../grasshopper/TrachPal_Torso_V4.ghx)
- [定制源码](../grasshopper/torso-assembly/source/torso_v4/customization.py)
- [开孔源码](../grasshopper/torso-assembly/source/torso_v4/openings.py)
- [接缝源码](../grasshopper/torso-assembly/source/torso_v4/seam.py)
- [独立定制 V1](TORSO_CUSTOMIZATION.md) 保留供单独展示。
- [独立腰部接缝](torso-assembly/R2_FIX1_WAIST_GTubeTop25_R1.md) 保留供追溯。
