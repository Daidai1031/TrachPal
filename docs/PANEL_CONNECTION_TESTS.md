# TrachPal｜Panel Connection Tests（V1 / V2 / V3）

> 更新：2026-11-12  
> 范围：**可替换 panel 与局部 torso test frame 的连接机构**，不包括整个 TrachPal 项目历史中命名为 V1–V5 的硅胶模具迭代。  
> 状态：三个连接方向都有对应的 Grasshopper 建模工作，但**尚未完成同条件实物比较**。CAD 不报错、Mesh 闭合、打印成功、装配成功、可靠使用，是不同的验证阶段；不要把其中任何一步当成全部完成。

## 1. 目标与已经发现的问题

继续使用之前已经成功打印过的 **小块 torso + 可更换 panel** 做连接机构测试；选出可靠方案后，再移植到完整 torso，而不是每次改变卡扣就重新打印整个身体。

**为什么最终仍需要整身躯干：** 小块截面只能测试 panel 连接本身。整身躯干的一个目的，是模拟 **caregiver 在护理时手如何放置在躯干上**（扶住身体、靠近气切/G-tube 位置操作等）。手的位置和受力会影响 panel 是否被推动或脱落，所以连接方式选定后，需要在整身尺度上再验证一次（具体的手部放置方式和动作，待与临床合作方确认）。

本轮连接测试要解决：

1. 之前的纯磁吸太弱，练习管插入或拔出时可能带出 panel。此外，磁铁当时用**热熔胶枪**固定，不稳固，磁铁可能松动或移位，这也可能是保持力不足的原因之一（未单独验证）。**V5 起磁铁改用双组分环氧胶（2-part epoxy）固定**，见 V1 一节。
2. Panel 可能下沉；尤其**顶部出现缝隙**，希望 panel 与 torso 的开口贴合、表面尽可能齐平。
3. 旧磁吸＋滑动机构存在**没有功能的方块与挂钩**，不应保留无效几何。
4. Torso 的开口需要与 panel 匹配，不能因为滑动行程无限延长开口。
5. 可以重复拆装、结构不易断裂，并且方便 FDM 打印、检查与维护。

这次比较的是**三种实际建模方案**，不是旧版文档中的“磁吸 / 电池盖卡扣 / 直压卡扣”假设表。

## 2. 三种实际设计

| 测试版本 | 实际结构 | 安装 / 拆卸方式 | 主要保持力来源 | 当前状态 |
| --- | --- | --- | --- | --- |
| **V1 — Magnetic + Alignment Pins** | 四组圆形磁铁仓、两根定位销和配套定位孔、限位台阶；没有旧滑轨/无用方块 | 对位后压入；直接拔出 | 磁力；定位销防止面内偏移，台阶控制深度 | 纯磁吸的早期实物反馈是**吸力不足**。后续制作了 torso 侧叠磁铁的 GHX 版本，但**未记录它的完整实物测试结果** |
| **V2 — Battery-Cover Snap Fit** | 一侧**两个固定挂钩**，另一侧一个**可释放弹性卡臂**，torso 上有对应接收槽；另有倒 U 型弹片变体 | 固定钩先进入，再压下使弹片扣住；按压释放端拆卸 | 机械卡扣 | 直臂版本有用户报告 Rhino 中无红色组件；**倒 U 变体未完成 Rhino/实物验证**。装拆循环结果尚未记录 |
| **V3 — Slide Lock + Magnets** | **四个蘑菇头卡销 / 四条钥匙孔式滑槽**，另保留四组磁铁仓；面板与 torso 内部台阶配合 | 面板对准 +V 入口后压入，再沿局部 **−V 滑动 2.4 mm** 锁止；反向滑回入口后取出 | 机械滑动锁止；磁铁辅助吸附 | 已生成 GHX；曾反复出现 keyhole Mesh Boolean 的非流形网格报错。**最后一次修订尚未收到 Rhino 通过确认，不可视为可打印** |

**注意：** V2 是 *Battery-Cover Snap Fit*，V3 才是 *Slide Lock + Magnets*。V3 不等于直接压入的柔性 snap-fit。

### V1：纯磁吸＋定位销＋限位台阶

- 上下各两组，总计 **4 组磁铁位置**；panel 和 torso 孔位对应。
- **2 根定位销**负责对位与限制侧向移动；**step / seating ledge** 控制落座深度。
- 不需要顶部长钩、无功能的矩形凸块或旧滑轨。
- 已有 **torso 磁铁叠放加强版**：torso 每组预留 3 片磁铁，panel 每组 1 片（这是特定分支代码中的**目标容量**，并非已经装配和验证的数量）。
- 应比较装拆力、管路插拔时是否松动，以及定位销/孔在重复装拆后是否磨损。
- **磁铁固定方式：** 之前用热熔胶枪固定磁铁，不稳固；V5 将改用**双组分环氧胶（2-part epoxy）**。这是了解到的做法，尚未在本项目中验证；胶水型号、混合比、固化时间、磁铁极性朝向和涂胶位置待确认。磁铁需在胶完全固化后再测试，并在记录里写明固化时间。V3 同样保留磁铁仓，固定方式应保持一致。

相关 CAD：
[基础 V1（main）](../grasshopper/TrachPal_V1_Magnetic.ghx) ·
[三层磁铁加强 V1（feature 分支）](https://github.com/Daidai1031/TrachPal/blob/feature/v1-torso-triple-magnet-stack/grasshopper/TrachPal_V1_Magnetic.ghx)

### V2：电池盖式固定钩＋释放卡扣

- **2 个固定钩 + 1 个弹性释放端**，通过机械咬合保持 panel。
- 直臂版采用 cantilever（悬臂梁），并有可按压的释放空间。
- 倒 U 版采用**侧面呈倒 U 型的弹片**，设计目标是提供更多弹性形变空间；它目前只是另外一个建模测试版本。
- 重点关注打印层方向、卡臂根部、释放端是否容易够到、卡扣是否断裂或白化。

相关 CAD：
[直臂版 V2](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_SnapFit.ghx) ·
[倒 U 弹片 V2](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_UClipSnapFit.ghx) ·
[V2 专项测试记录](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/docs/V2_SnapFit_Variant_Print_Test.md)

### V3：下滑锁止＋磁铁

- 保留 **四组磁铁座**，但不能仅靠磁力防止 panel 在插拔练习管时脱落。
- Panel 背面设 **4 个蘑菇头卡销**；torso 对应设计**圆形入口＋窄颈滑槽＋头部容纳空间**。
- 设计滑动距离 **2.4 mm**；文件里的移动方向基于 **Module Plane 局部坐标**，实际装配前要确认 −V 确实对应预期的身体方向。
- 最新 GHX 中卡头直径目标约 **3.10 mm**，入口/头部让位直径约 **3.50 mm**，颈部直径约 **1.90 mm**；数值为建模参数，**尚未实测配合公差**。
- Torso 磁铁仓深度目标约 **2.20 mm**（计划容纳 2 片约 1 mm 厚磁铁），panel 仓深约 **1.10 mm**（1 片）；须核实实际磁铁尺寸与剩余壁厚。
- V3 在试图隐藏滑槽时曾扩大 panel 正面及 frame 开口；随后又恢复 V1 基础开口。**当前不能声称“完全无上缝”或“已齐平”**，需要在锁止状态及滑动全过程检查。
- 当前主要技术风险仍是滑槽切割的 Mesh Boolean、剩余薄壁、卡头装拆方向和四组钥匙孔的几何干涉。

相关 CAD：[V3 Grasshopper（main）](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V3_SlideLock.ghx)

## 3. 实际尺寸与仍需统一的问题

下表是**现有各 GHX 版本代码里的尺寸**，不是已经实物测量的数值。单位均为 mm。

| 参数 | V1 基础版（main） | V1 三层磁铁版（feature） | V2 直臂/倒 U 版（feature） | V3 当前版（main） |
| --- | --- | --- | --- | --- |
| Neck panel | 34 × 34 | 34 × 34 | 34 × 34 | 34 × 34 |
| G-tube panel | 46 × 46 | 46 × 46 | 46 × 46 | 46 × 46 |
| Neck test frame 外形 | **48 × 48** | **48 × 78** | **48 × 78** | **48 × 48** |
| G-tube test frame 外形 | **60 × 60** | **60 × 90** | **60 × 90** | **60 × 60** |
| 基础 fit clearance | 0.30 | 0.30 | 0.30 | 0.30 |
| 基础 step depth / seat clearance / ledge width | 2.0 / 0.2 / 5.5 | 同左 | 同左 | 同左 |
| 保持机构 | 磁铁＋定位销 | 叠磁铁＋定位销 | 挂钩＋弹片 | 滑动卡销＋磁铁 |

**重要的待解决差异：** V1 加强版与 V2 采用沿 **Module Plane 局部 Y 方向加长 30 mm** 的 test frame（例如 Neck 48×78），但当前 V3 的外框仍是基础 V1 的 48×48。用户已反馈 V3 外框与其他测试件不一致。**在 CAD 真正统一之前，不应在文档中写“三种方案的 frame 已完全相同”。**

下一轮 CAD 修改应先以**需要对比的实物基准**确认 frame 外形（若采用 V1 加强版/V2：Neck 48×78、G-tube 60×90），并保持 panel 正面 34×34 / 46×46、管路开口、模块位置及装配基准不变。V3 的 2.4 mm 行程应**尽可能在内部处理**，而不是单纯拉长可见的 panel-to-torso 开口。

## 4. 打印 / 试验前验证

**CAD 验证**（Neck 与 G-tube 分开检查）：

- [ ] Grasshopper 无红色组件；所有参与 Bake 的 **最终输出** 都已生成（不是只看 upstream 预览）。
- [ ] Rhino 检查 `_Check`、封闭 Mesh、法线方向与非流形/裸边数量。
- [ ] 只 Bake 最终的 4 个对象：Neck frame、Trach panel（已扣除管孔）、G-tube frame、G-tube panel（已扣除管孔）；不要打印 Trim / cutter 辅助件。
- [ ] Frame 的实际外形和 panel 正面尺寸按统一基准检查；**V3 与 V1 加强版/V2 的外形差异已解决**。
- [ ] 装配高度、上缝、侧边缝隙、panel 下沉和倾斜均经截面检查。
- [ ] V1：定位销/孔与磁铁仓不相撞；磁铁极性、胶层、背面剩余厚度已核实。
- [ ] V2：两固定钩和释放弹片确有可以变形/释放的空间；卡扣根部、薄壁与打印方向合理。
- [ ] V3：4 组头/槽对应；压入→滑动→锁住→反向解锁全过程无干涉；不得靠强行弹性变形装配。
- [ ] STL 使用 mm，切片检查薄壁、悬垂、支撑及磁铁仓完整性。

**物理对比测试**（未记录测量结果前不可勾选）：

| 项目 | 测试方法 | 记录 |
| --- | --- | --- |
| 装配/释放 | 用设计规定的动作安装及释放，不强拉卡扣 | 是否顺畅；是否需要工具；失败位置 |
| Panel 齐平与缝隙 | 分别检查上缘、侧边、下缘和转角 | 最大缝隙与高低差（mm） |
| 管路插拔稳定性 | 同一管路、相近角度与操作方法重复插拔 | 是否翘起、滑动、脱落或产生裂纹 |
| 意外脱落抵抗 | 锁止状态施加相同方向的外部载荷 | 载荷（N）、发生的位移/失效 |
| 正常释放力 | 分别按 V1 拔出、V2 按压解锁、V3 反向滑动解锁 | 各方案释放方式与力；**不能只用垂直拉力比较“易拆程度”** |
| 耐久性 | 重复装拆，并每轮检查磨损与卡扣变形 | 次数、损坏类型、性能变化 |
| 制造可重复性 | 同一材料与打印参数多件复印 | 尺寸偏差、成功率、后处理工作量 |

**统一条件：** 记录打印机、材料（PLA/PETG 等）、层高、壁数、方向、同一管路型号、磁铁规格、装配方式。不同材料不能直接比较疲劳性能。重复装拆次数、可接受间隙及保持力阈值需要实际测试及临床团队确认，**不要预设已经达标**。

### 测试记录（待填写）

| 日期 | 版本 / GHX commit | 部件 | 材料、打印设置 | CAD / Print 状态 | 最大缝隙 mm | 载荷/释放力 | 装拆次数 | 发现的问题 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | V1 | Neck / G-tube | — | 磁吸早期试验反馈：吸力偏弱；加强版待测 | — | — | — | — |
| — | V2 Straight | Neck / G-tube | — | 已有 Rhino 无红块反馈；尚无量化实测 | — | — | — | — |
| — | V2 U-Clip | Neck / G-tube | — | Rhino/打印验证待完成 | — | — | — | — |
| — | V3 | Neck / G-tube | — | 多次 keyhole 非流形报错；新版 GHX 待重新验证 | — | — | — | — |

## 5. 已出现的具体问题与状态

| 设计 | 已知问题 | 当前处理状态 |
| --- | --- | --- |
| 旧纯磁吸模块 | Magnet 不够牢，插拔练习管时面板可能脱落 | 已设计叠磁铁加强版，**效果仍待实际比较** |
| V1 定位销肩部 Mesh | 历史报错 `patch boundary too close to the feature` | 之后有修订；应在对应 GHX 的 Rhino 中重新核实，不把旧错误当成最新运行结果 |
| V2 弹性钩 | 悬臂根部/接收槽潜在薄壁或断裂风险 | 需重复循环测试；U-Clip 仍需 Rhino 验证 |
| V3 钥匙孔滑槽 | 多轮 `naked/nonmanifold edges` 报错；用户最近报告过 `(-14.55,-7.00)` 7 条、`(20.55,13.00)` 4 条异常边 | 最近更新了切割尺寸及网格策略；**尚无用户确认已通过** |
| V3 外框尺寸 | 当前 V3 48×48 / 60×60，与 V1 加强版/V2 的 48×78 / 60×90 不一致 | **未解决：需要修改 GHX，而非只改文档** |
| Panel 顶部缝隙 | 下沉或上沿开口在滑动后露出 | 设计约束继续保留；尚无通过测量 |

## 6. 实际文件 / 图片

CAD 版本目前分布在不同分支，以下链接指向对应文件的**实际分支**：

- [V1 磁吸基础版（main）](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V1_Magnetic.ghx)
- [V1 torso 三层磁铁加强版（feature/v1-torso-triple-magnet-stack）](https://github.com/Daidai1031/TrachPal/blob/feature/v1-torso-triple-magnet-stack/grasshopper/TrachPal_V1_Magnetic.ghx)
- [V2 直臂卡扣（feature/v2-battery-cover-snap-fit）](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_SnapFit.ghx)
- [V2 倒 U 弹片（同分支）](https://github.com/Daidai1031/TrachPal/blob/feature/v2-battery-cover-snap-fit/grasshopper/TrachPal_V2_UClipSnapFit.ghx)
- [V3 下滑卡口＋磁吸（main）](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_V3_SlideLock.ghx)
- [完整 TrachPal GHX（main）](https://github.com/Daidai1031/TrachPal/blob/main/grasshopper/TrachPal_Full.ghx)

已有的 V1/V2/V3 测试图片可在 [tests/test 目录](https://github.com/Daidai1031/TrachPal/tree/fix/v1-magnetic-shoulder-resolution/tests/test) 查看。**图片仅说明已有的建模/测试记录，不等于已经通过力学、打印或临床验证。** 旧的 `connection_concepts.svg` 是早期概念示意，其中第三项“直压卡扣”并不是本轮实际的 V3，不应作为最新版本说明。

## 7. 下一步

1. **统一 test frame 外轮廓**：确认 V1 加强版/V2 的长框规格是否为最终统一基准，并将 V3 与之对齐，不改变 panel 与管路开口。
2. 在 Rhino 8 分别验证 V1（加强版）、V2 Straight/U-Clip、V3 的最终 Neck/G-tube meshes；确保无非流形边。
3. 优先检查 V3 滑槽的薄边、锁止路径和上沿露缝；确认打印件确实可装拆。
4. 在相同打印和试验条件下记录力、缝隙、稳定性和重复使用损伤，再决定用哪个机构做整身版。
5. 所有小磁铁及可脱落零件需固定封装，并由临床合作方进行安全评估。**TrachPal 仍是研究原型，不能据此直接用于儿童护理训练。**
