# Torso V4 三片版：上前、上后、原下半身

[GHX](../grasshopper/TrachPal_Torso_V4_3Pieces.ghx) · [独立检查](torso-assembly/validation/Torso_V4_3Pieces.json)

用户已在 Rhino 确认两片 V4 可以运行。两片版原文件保留，本版新增第四阶段，只处理其上半身：沿左右身侧，以 World Y 深度位置为切面分成**前壳、后壳**，下半身直接传递原 V4 输出，不重做其形状或连接件。

## 装配顺序与接口

1. **先合上半身**：上前片与上后片沿 Y 方向对齐压合。左右身侧各两个 R2 FIX1 形式的弹性卡扣，以及一处可选短导向。
2. **再装腰部**：确认前后侧扣完全落位，再把拼好的上半身与下半身沿 Z 方向均匀压合，使用 V4 原来的腰部卡扣。

新增卡扣的几何形式、厚度、长度、咬合和间隙沿用 V4。局部坐标旋转后，让卡扣沿前后方向插入，根部重新采样实际侧壁。它们放在离腰部交点至少 35 mm 的区域，上下两排至少间隔 36 mm；会在邻近高度寻找两侧都能容纳接口的曲面，避开腋下开口或薄壁。若找不到安全位置则停止，不改变用户指定的腰部高度或侧切面。

新增接缝不经过正中胸前；默认 trach 孔完整留在上前片。腰部接收结构随上半身分给前后片，保持原配合；G-tube 和整个下半身保持原版。

## 使用

原始 mesh、两个原始点、0.88 深度定制、自动开孔、腰部距孔25 mm 的操作与 [两片 V4](TORSO_V4.md) 相同。

- `MODE=2`、`RUN=1`。
- 新增 `Upper SIDE Split Ratio` 默认 **0.50**，用于上半身前后切面在 Y 深度上的位置；可调0.35–0.65，但过于靠前或曲面不适合时会拒绝生成，不能理解为全范围均可打印。
- 腰部 `Seam Offset ABOVE GTUBE TOP` 仍独立控制，默认25 mm。
- 第四阶段共用 V4 的卡扣尺寸和 Guides 开关；开着时有原腰部四处导向与新增侧边两处导向。
- 只 Bake **FINAL 1 UPPER FRONT / FINAL 2 UPPER BACK / FINAL 3 LOWER** 三个输出。
- 原 FULL 两半属于中间结果，已关闭 Preview；右侧 TEST 对仍只是腰部试件，不混入完整打印。

## 检查状态

默认三片分别通过闭合、定向、单一连通、STL往返和独立 rhino3dm 转换检查。独立检查覆盖七组整体／深度／腰部距离组合（侧切比例保持默认0.50；其他侧切位置需另行检查）。装配终点三对实体无干涉；分别检查了侧扣和腰部卡钩在1 mm退出时的几何阻挡。原前三个组件的脚本与已确认的两片 V4 完全一致，下半身 Rhino 输出为直接传递。

这些检查不是弹性变形、装配力或耐久仿真。截至 12 月 3 日已获得三片式切片预览；Rhino 主程序完整验证、实际打印、实物压合和拆卸测试仍待确认。原 R2 卡扣没有新增外部释放按钮，不能承诺轻松反复拆卸。先测试侧接缝配合，再决定完整打印方向与支撑；两片版的打印摆放不必然适用于三片版。

## Bambu Studio 切片记录 — 2026-12-03

三片式 Torso 已导出并完成三个打印板的切片预览。本次为切片估算，不是实测打印结果。

### 打印参数

| 设置 | 实际使用值 |
| --- | --- |
| Printer | Bambu Lab H2S |
| Build plate | Textured PEI Plate |
| Filament | PLA Basic |
| Nozzle / Flow | 0.4 mm / Standard |
| Process | 0.20 mm Standard @BBL H2S |
| Enable support | On |
| Type / Style | Tree (auto) / Default |
| Threshold angle | **30°** |
| On build plate only | Off |
| Support critical regions only | Off |
| Remove small overhangs | Off |
| Skirt loops / height | 2 / 1 layer |
| Brim type | Outer brim |
| Brim width | **8 mm** |
| Brim-object gap | 0.1 mm |

用户确认 8 mm brim 对当前打印准备有帮助。薄壳竖放时优先保证底部附着，支撑仍需单独检查。以上 30° 为本次实际切片设置，不是此前建议的 35°。

### 耗材与时间

| 打印板 | 模型 (g) | 支撑 (g) | 总耗材 (g) | 总长度 (m) | 总时间 | 软件估算成本 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Plate 1 — Lower | 101.13 | 6.32 | 107.45 | 35.45 | 3h30m | 1.72 |
| Plate 3 — Upper shell | 130.80 | 26.86 | 157.66 | 52.02 | 4h56m | 2.52 |
| Plate 4 — Upper shell | 163.63 | 53.55 | 217.17 | 71.66 | 8h19m | 3.47 |
| **合计** | **395.56** | **86.73** | **482.28** | **159.13** | **16h45m** | **7.71** |

总耗材按各板软件显示的 Total 相加；模型与支撑分项合计相差 0.01 g，来自显示精度。支撑约占总耗材 18.0%。三板时间为顺序打印估算之和，含各板准备时间；成本币种未在截图标注。Plate 3/4 的前后片对应关系尚未确认，暂按打印板编号记录。

### 切片截图

<table>
  <tr>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate1_lower.png" width="380"><br><sub>Plate 1 — 107.45 g / 3h30m</sub></td>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate3_upper.png" width="380"><br><sub>Plate 3 — 157.66 g / 4h56m</sub></td>
    <td align="center"><img src="../assets/torso-v4-3pieces/plate4_upper.png" width="380"><br><sub>Plate 4 — 217.17 g / 8h19m</sub></td>
  </tr>
</table>

![Support settings — tree auto, 30 degrees](../assets/torso-v4-3pieces/support_settings.png)

图片路径已预留，等待用户上传 PNG 文件。实际打印、装配及耐久性验证仍待完成。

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

[两片式 Upper 切片截图与详细记录](TORSO_V4.md#bambu-studio-两片式切片记录--2026-12-03)

### 三片式 Upper 同板打印 — Plate 5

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

## 版本关系

- [V4 两片版](../grasshopper/TrachPal_Torso_V4.ghx)：用户确认可运行，保留不覆盖。
- [V4 三片版](../grasshopper/TrachPal_Torso_V4_3Pieces.ghx)：本轮新方案，先上前后、后腰部。
- 四片包装方案及十二片平面交点试样是另一个实验，没有替换为本版接口。
