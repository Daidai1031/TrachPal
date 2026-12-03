# R6｜使用、装配、打印与验证说明

最新文件：[R6 DoubleRim FlatBase](../../grasshopper/torso-assembly/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.ghx)。历史版本见 [VERSION_HISTORY.md](VERSION_HISTORY.md)。

## Rhino / Grasshopper 输入

1. Rhino 8，Python 3 Script 组件；不是旧版 IronPython/GhPython。
2. 单位 mm；torso 头朝 World +Z，胸前朝 −Y，背部朝 +Y。
3. 保持 `RUN=0`，右键 `01 PRE-OPENED TORSO` → `Set one Mesh`，选择**已开好 trach/G-tube 孔、已有壁厚、尚未分成上下两半**的完整 hollow torso。
4. 孔的内外壁应通过孔壁相连；输入边界是封闭的实体网格，不接受裸边壳面或几块互不相连的零件。
5. 默认 `MODE=2`，然后 `RUN=1`。修改参数前可先将 RUN 调回 0。

首次加载可能需要联网安装 `numpy` 和 `manifold3d==3.5.5`。几何运算不再走 R1 的整身 Brep 回退。源 mesh 不被修改，不自动重开孔、掏空或封洞。

输入支持高度 100–700 mm，并限制三角面数量不超过 250,000；超出会停止。运算时间预算约 45 秒，只在底层操作之间检查，**不能保证中断某一次耗时调用**。相同输入与参数有缓存。

## 参数起点

以下为**GHX 默认试装值**，不是实测公差或临床尺寸。

| 参数 | R6 默认值 | 说明 |
| --- | --- | --- |
| RUN | 0 | 开关，1 才求解 |
| MODE | 2 | 2 输出 FULL＋TEST；1 仅输出 TEST，但 R4 起仍可能执行完整接口检查 |
| Split Ratio | 0.46 | 相对输入高度；避开手臂、管孔和复杂截面 |
| Lower Lap Ring Height | 4.5 mm | 下半身凸出的搭接圈高度 |
| Lower Lap Ring Wall | 1.8 mm | 下半身搭接圈名义边厚 |
| Upper Inner Rim Wall | 1.6 mm | R6 新增上半身内围边厚度 |
| Fit Gap | 0.35 mm / side | 基础配合间隙；短滑入、倾斜导入及局部孔另有让位 |
| Pin Diameter / Height | 4.0 / 3.0 mm | 六个短锥形导入销 |
| B Short Slide | 1.5 mm | 向前滑齐的名义行程 |
| Rear M3 Bore | 3.4 mm | 后侧螺丝通过孔 |
| Nut Pocket AF / Depth | 5.9 / 2.8 mm | 六角螺母仓对边/深度，按实际件试装 |
| Connector Rotation | 0° | 调整局部位置前要重新检查前后方向、孔和装配路径 |

上半身新增内围边和顶桥的代码高度与下半身 4.5 mm 搭接高度不同：默认新增围边延伸约 6.6 mm，顶桥位于搭接圈顶部以上，保留约 0.5 mm 级轴向让位。不要把“ring height 4.5 mm”理解为所有上半身机构都只高 4.5 mm。

螺丝长度由实际局部壳壁和座位置推算，测试参照模型的 R4–R6 REPORT 曾给出约 14 mm 的试装起点；R3 曾是约 25 mm。**这不是对任意输入 mesh 的固定采购长度**，应核对实际头型、螺母啮合与尾端伸出。

## FULL / TEST

- `FULL UPPER / LOWER`：完整两半，保持原坐标装配位置。
- `TEST UPPER / LOWER`：从真实前侧接口裁切，成对向 +X 侧边移动，包含前侧止退结构及附近定位关系。
- 打印整身时只 Bake FULL 两件；打印试片只 Bake TEST，避免把重叠对象/试片混进同一 STL。
- 看不到 FULL 时检查 MODE 是否为 1；设 RUN=0 → MODE=2 → RUN=1。
- 原 Rhino torso 与输出重叠时，隐藏原参考模型以便观察，不需要删除它。
- 从 GHX 提出的 [Python 源码](../../grasshopper/torso-assembly/source/TrachPal_Torso_OptionB_DoubleRim_FlatBase_R6.py) 是组件嵌入脚本，需要对应输入变量与 `ghenv`，不是独立 CLI。

## B 装配顺序

1. 在下半身背部座中预放 M3 六角螺母，确认能保持位置。
2. 上半身先向背部（+Y）偏移约 1.5 mm。
3. 垂直落座，使搭接圈、短销和前侧刚性头进入让位入口。
4. 上半身向胸前（−Y）滑至外轮廓对齐。
5. 从背部装螺丝并适度锁紧。

拆卸按反顺序：先卸背部螺丝、向后滑退、再抬起。前肩是刚性咬合，不能当柔性卡扣强压。六个孔有短行程及不同定位/释放余量，不是六处紧配直圆孔。

## 平底打印与支撑

上半身以**接缝切面为底**。内外圈、销孔座、止退槽座和背部座的最低接触面共面；下半身内部根部座面退让 0.20 mm。这样避免单个小座先顶住接缝，也使多个上半身底面同时接触打印板。

R5 起的斜顶销孔、斜顶止退槽与背部尖顶孔，目标是减少悬空平顶。R6 新增内圈同样从切面起生，双圈间仍有顶桥，六角螺母仓等也有局部跨越；**并不保证零支撑或没有细树枝**。

实际打印前查看第一层、孔顶、双圈槽顶桥、止退槽与螺母仓的逐层预览，先用相同材料/方向打印 TEST。接触面积、支撑数量和桥接表现需要由具体切片配置确认。

### 本会话 Bambu Studio 截图的排查建议

截图：H2S、0.4 mm nozzle、PLA Basic、0.20 mm Standard；`bottom.stl` 有一处悬空区域未生成支撑。截图不能确定该 STL 是哪个 GHX/参数导出的。

| 选项 | 建议先这样排查 |
| --- | --- |
| 开启支撑 | 开 |
| 类型 / 样式 | 树状（自动）/ 默认 |
| 阈值角度 | 35°，先保持 |
| 仅在打印板生成 | 关 |
| 仅支撑关键区域 | 关 |
| 移除小悬空 | 先取消勾选，再重新切片 |
| 筏层 | 0 |

若仍漏支撑，逐层找到对应部位并局部绘制支撑；仅凭截图无法判断可以屏蔽哪些区域。该建议未在用户的切片器中代为执行，也未收到排查成功反馈。

官方参数语义参考：[BambuStudio PrintConfig.cpp](https://github.com/bambulab/BambuStudio/blob/master/src/libslic3r/PrintConfig.cpp)。其中“移除小悬空”会跳过可能不需支撑的小区域；仅打印板选项限制支撑起点。此处记录的是会话当时的排查方案，不是面向所有材料的通用最优配置。

## 独立检查及限制

### 会话中已有的历史记录

| 记录 | 内容 |
| --- | --- |
| [R2_geometry.json](validation/R2_geometry.json) | R2 测试件和整身的闭合/连续性统计 |
| [R2_FIX1_input_cleanup.json](validation/R2_FIX1_input_cleanup.json) | 退化面、重复面、极小真实边、缺面等输入清理案例 |
| [R3_geometry.json](validation/R3_geometry.json) | 大型刚性滑入方案的独立结果 |
| [R4_geometry.json](validation/R4_geometry.json) | 紧凑 B 方案结果 |
| [R5_geometry.json](validation/R5_geometry.json) | 平底 B 方案结果 |
| [R5_flat_print_comparison.json](validation/R5_flat_print_comparison.json) | 与 R4 的几何底面/悬空面比较，非切片支撑数量比较 |
| [R5_bed_footprints.json](validation/R5_bed_footprints.json) | 六个销座和两个前侧座的床面层截面积检查 |
| [R6_geometry.json](validation/R6_geometry.json) | 双圈方案闭合/连续性及远离接缝表面的保存检查 |
| [R6_added_inner_ring_bed.json](validation/R6_added_inner_ring_bed.json) | 新增内圈在床面层额外贡献约 639.34 mm² 接触截面 |

这些 JSON 是会话中生成的**历史结果，按原样保留**。测试针对 torso 参照模型的清理/预开孔副本，不是用户每次 Set 的具体 mesh。临时输入副本及原 `/tmp` 环境没有完整保留下来，本次归档没有伪装成一套可立即重跑全部历史检查的 fixture/CI。源码可从每份 GHX 提取，最新版本另有源码副本。

R6 历史检查中：upper/lower/test upper/test lower 均报告闭合、法线一致、一个连接体；整身网格约 14,818 / 7,944 面。会话运行报告记录原位交叠为 0，并抽样检查落座和滑入位置；上抬 0.8 mm 后的几何交叠用于检查前肩存在捕获关系，**不是力或强度测量**。

### 数值清理的实际范围

最新代码保留输入精确重复点处理、折叠/同向重复面清理和闭合检查。Boolean 后若出现孤立的**负体积或零体积**数值碎片，只在体积绝对值小于 0.0001 mm³ 且包围盒最大尺寸小于 0.2 mm、保留实体唯一时清除；正体积实体不会据此删除。R4–R6 会话独立运行报告曾记录清除了一个此类数值碎片。仍需在实际 Rhino 输出上检查整体几何。

### 本次 GitHub 归档新做的检查

- 十个 GHX 均能解析 XML，容器计数一致。
- GUID 不重复，连线 Source GUID 均有对应 Instance GUID。
- 每个 GHX 的嵌入 Python 能通过语法解析。
- 归档 GHX 与本会话交付文件的 SHA-256 一致；R6 源码与 GHX 的嵌入脚本一致。
- Markdown 本地相对链接目标存在，原仓库 Markdown 保留。

这些只验证归档完整性，**不新增 Rhino 运行、切片或实物通过结论**。

## 实测记录模板

| 日期 | GHX/commit | 输入 mesh 与参数 | 材料/方向/层高 | Rhino 输出检查 | TEST 配合 | 完整接缝/前翘 | 螺丝/螺母与损伤 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 待填 | R6 | 待填 | 待填 | 待填 | 待填 | 待填 | 待填 |

后续把真实结果填入此表，并保留失败件与对应版本。不要把“无红块”“能切片”或“闭合 mesh”替换成装配/耐久/家庭使用已经合格的结论。
