# R2 FIX1：保留原弹性卡扣，接缝下移到 G-tube 开口上缘 +25 mm

本版按用户明确选择的 **R2 FIX1（直接弹性卡入）** 派生。不是 R6 的双圈／背部螺丝版本，也没有采用 R7A 十二片平面小样的接口。

目标只有一个：保留原先已经修好的两片接口，把水平切缝移到当前模型 **G-tube 开口上缘最高点往上 25 mm** 的腰部位置。当前交付仍然是完整上半身、完整下半身，不增加前后侧切缝。

[当前 GHX](../../grasshopper/torso-assembly/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx) · [嵌入源码](../../grasshopper/torso-assembly/source/TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.py) · [V5 工作流记录](V5_TORSO_PROGRESS.md) · [验证记录](validation/R2_FIX1_Waist_GTubeTop25_R1.json)

## 下载后怎么用

1. 在 **Rhino 8 / Grasshopper** 打开 `TrachPal_Torso_R2_FIX1_Waist_GTubeTop25_R1.ghx`，模型单位为 **mm**，torso 站立、头朝 **World +Z**。
2. 保持 `RUN=0`。右键 **01 PRE-OPENED TORSO → Set one Mesh**，选择与原 R2 FIX1 相同工作流中的完整 torso：已经有壁厚和 trach／G-tube 开口，尚未分体，且没有旧卡扣。
3. 右键 **02 GTUBE UPPER EDGE → Set one Point**，指定这个 torso 上 **G-tube 开口边缘最高处**。不是孔的中心，不是插入物的中心，也不要使用另一个平移过的模型上的点。可以先在 Rhino 中用点对象标出位置，再 Set one Point。
4. 保持 **Seam ABOVE GTUBE UPPER EDGE = 25 mm**。默认 **MODE=2**，将 `RUN=1`。
5. 查看 `REPORT`，确认 **generated seam Z − selected upper edge Z = 25 mm**。
6. 右键 **FULL UPPER / FULL LOWER → Bake**，只导出这两个完整输出进行切片。`TEST UPPER / TEST LOWER` 是保留的局部试件，不能混入完整模型一起导出。

输入 mesh 与上缘点必须处于同一个坐标系。模型整体平移时，应同步更新／移动参考点；模型若倾斜，本版不会猜测身体轴向，需要先恢复直立 +Z。

定义不包含预设人体或解剖坐标，避免把仓库参考点错误地套在另一个模型上。仓库旧打印件有整体平移，不能直接沿用固定的 G-tube 坐标。

## 切缝和曲率如何处理

新切缝采用绝对高度：

`Split Z = selected G-tube opening upper-edge Z + 25 mm`

旧版 `Split Ratio=0.46` 已被上缘点＋距离取代。REPORT 中仍显示旧默认比例对应的高度，仅供比较；如果你之前用过其他比例，它不是你旧实物切缝的精确记录。

**不会把已经 Bake 的旧卡扣整体向下平移。** 原版的 `make_site / inner_v / rooted_prism / bridge` 会在新高度重新采样实际内壁。接口的形状和尺寸保留，根部随新截面的实际位置和曲面重建。

这可以处理原算法支持范围内的截面变化，并不代表任意曲率、凹陷、多重截面或薄壁都能容纳同样的接口。若指定高度的局部结构不合适，原检查会停止并报告原因；定义不会悄悄改变 25 mm、转动连接点或重开管孔。

旧 `.25–.70` 比例范围不再用来限制新高度，改为检查指定平面确实位于 torso 内部，并为原尺寸卡扣根部留出上下空间。生成前仍检查原版的壁厚、射线交点、网格有效性与配合干涉。

## 保留的原接口

| 项目 | R2 FIX1 原设置／默认值 |
| --- | --- |
| 卡扣 | 原来的 4 个弹性卡扣 |
| 角度 | 225°、315°、45°、135°，由同一个 Connector Rotation 调整 |
| 短导向 | 原来的 4 段，可用 UseGuides 开关 |
| 默认导向角 | 12°、102°、192°、282° |
| Fit Gap | 0.35 mm，按原版定义为局部单边槽间隙 |
| Hook Engagement | 0.45 mm |
| Arm Thickness | 1.60 mm |
| Arm Length | 20.0 mm |
| Arm Width | 原版固定 10.0 mm |
| Guide Length | 6.0 mm |
| Connector Rotation | 0° |
| 输入清理 | 原 FIX1 的精确重复点合并、退化面和同向重复面处理 |
| 装配 | 原版上下对齐、均匀压合的动作 |

原版没有专门的外部拨片释放按钮；本版没有更换卡钩、增加按钮或改善其拆卸机构。它恢复的是你指定的原接口，实物拆卸力度仍需按这次打印结果判断。

本版不新增螺丝、双圈搭接、R7A 平面卡扣、孔或壁厚；不缩放或移动 torso。不要以已有两半＋旧卡扣组合成的网格作为“完整输入”，否则会叠加旧结构。

## 显示与模式

- **MODE=2（默认）**：输出 FULL 两半，同时保留原版 TEST 输出。
- **MODE=1**：故意只输出 TEST，FULL 为空。
- FULL 和 TEST 均保留原版坐标行为。完整模式下局部试件会与完整模型重叠显示；如果影响观察，关闭 TEST 输出的 Preview，勿把它们一并 Bake／导出。
- 调参数前 `RUN=0`，调整后 `RUN=1`。相同输入和参数复用缓存。
- 首次加载可能安装 `numpy / manifold3d==3.5.5`；使用 Rhino 8 Python 3，不是旧 IronPython GhPython。
- 原运算预算仍为运算之间检查 45 秒，无法中断单次底层调用。

## 验证记录

已核对：本地原 R2 FIX1 的嵌入脚本与当前 GitHub 归档脚本相同。原 GHX SHA-256 为：

`1f6e37b5979474b849c3737ee76cd8633a2bd5c301af93a50dced6b80dcf97a4`

`SOURCE_COMPARISON.json` 记录没有改变的函数。卡扣、导向、根部构造和 `SeamBackend` 的源代码保持不变；`inner_v / make_site` 仅调整报错措辞。主要改动为切缝高度解析、边界检查和 Rhino 输入／画布。

独立检查使用仓库 `torso_basic.stl`，按原 R2 独立测试的孔位与直径重建诊断用开口。它不是你尚未提供的当前生产输入网格，因此其固定 Z 值只用于验证，**没有写入 GHX 的默认解剖坐标**。

已完成：

- 上缘点＋25 mm 的高度计算、同坐标系检查和错误参考拒绝。
- MODE 1 的局部试件与 MODE 2 的完整两半生成。
- 输出网格闭合、定向、单一连通检查；STL 写出并重新读取检查；独立 `rhino3dm` 网格转换有效性检查。
- 完整组装终点实体干涉为 0；保留原版 1 mm 轴向抬起的挡肩几何阻挡检查。该阻挡检查不等于弹性或拉力测试。
- 切缝上下 30 mm 以外的双向表面距离检查，最大约 0.0000061 mm。
- 模型和上缘点共同平移后的结果一致性检查。
- 把新定义的高度设回旧 `.46` 高度后，与原脚本的四个输出比较：体积差为 0，三角面数量一致。
- GHX XML、GUID、连线、输入数量、默认模式与嵌入脚本语法检查。

参考模型中旧默认切缝约 Z=247.324 mm，新切缝约 Z=181.255 mm，即下移约 66.068 mm。这只是参考模型的验证结果；你的模型由你选的上缘点决定。

![参考模型上的切缝下移示意](../../assets/v5/torso/R2_FIX1_Waist_Preview.png)

未完成：Rhino／Grasshopper 主程序内运行、你当前实际 mesh 的生成、Bambu Studio 切片和实物装拆测试。独立 rhino3dm 检查不等于在 Rhino 主程序中打开运行。材料、打印方向和当前模型曲率都需要实物确认。

## 文件说明

- `.ghx`：本轮可直接打开的生成定义。
- `source/*Waist_GTubeTop25_R1.py`：与 GHX 内嵌脚本逐字一致的源码。
- `source/R2_FIX1_original.py`：原 R2 FIX1 嵌入源码快照，用于追溯，不是另一个新方案。
- `SOURCE_COMPARISON.json`：源码保留／修改范围。
- `VALIDATION_WAIST_R1.json`：独立验证结果。
- `R2_FIX1_Waist_Preview.png`：参考模型示意图，不是当前用户模型截图。

文件包不包含可直接代替你当前模型的 torso STL。请以实际 mesh 在 GHX 中生成并 Bake，避免误用诊断参考模型。
