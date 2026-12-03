# TrachPal Grasshopper 结构整理说明

依据：`TrachPal_V1_Magnetic_TestBlocks_FIX7.ghx`（原始文件保留不覆盖）。

## 2026-12-02 更新：V5 独立 Insert 与模具迭代

本页以下内容为早期完整定义和磁吸 Panel 整理记录，不能作为最新 Insert 打印入口。11/24 Freda Visit 后，小 Panel 仅作为展示、选型样品；正式产品方向为 Silicone Insert 直接安装在定制 Torso 开口内。

- [最新 V5.2 GHX（原工程文件名 V3.3）](../grasshopper/TrachPal_Insert_Only_Funnel_V3_3_Flat_Print_Faces_1202.ghx)
- [V5.0–V5.2 模具版本、参数、报错及切片记录](INSERT_AND_FUNNEL_PROGRESS.md)

保留旧 GHX 文件名以便追溯，产品迭代采用 V5.0–V5.2 编号。最新版本的实际装配、浇筑和重复使用仍待验证。

## 交付文件（历史整理记录）

1. `TrachPal_Organized_FULL_V1_WIP.ghx` — 全部功能版，保留 trach / G-tube 的硅胶插件、模具、漏斗、日期刻字、torso 几何和 V1 模块。删除旧滑轨和已不用的重复 panel 测试链。
2. `TrachPal_V1_FOCUS_Clean_WIP.ghx` — V1 纯磁吸测试专用版，只包含 4 个 BAKE 输出的实际上游依赖；方便专注排查定位销/限位结构。

## 主要模块

| 模块 | 作用 | 保留项目 |
|---|---|---|
| 01 TRACH insert | 根据型号与参数生成气切硅胶插件 | Stoma、Flange、Rear Lip、Silicone Insert |
| 02 TRACH mold | 双片式气切模具 | A/B 腔体、Core、定位销/孔、浇筑口、排气孔 |
| 03 NECK torso | 从 torso 定义 Neck/Tracheostomy 位置 | Neck point、tangent plane、trach passage/cutter |
| 04 G-TUBE | G-tube 插件和 torso 开孔 | G tube insert、G torso cutter、G tube silicone insert |
| 05 TRACH finish | 气切浇筑完成件 | Bayonet funnel、模具刻字、日期/管型号 |
| 06 G-TUBE mold | G-tube 模具输出 | Button pocket、Mold A/B、可拆 Core |
| 07 V1 controls | 小块测试的共享参数 | Panel W/H、corner radius、fit clearance、step depth、seat clearance、ledge width |
| 08 V1 active | Neck/G-tube 两套连接结构 | 纯圆磁铁仓、定位销、限位台阶、trach/G tube 开孔 |
| 08 BAKE | 当前小尺寸打印候选输出 | Neck frame、Trach panel、G-tube frame、G-tube panel |
| 09 Full torso | 将来恢复整身打印的入口 | 完整 torso 可选输出，暂时不作当前 Bake |

## 明确删除的旧组件

- `ARCHIVE V0 | OLD slide-lock meshes | DO NOT BAKE`：未被当前任何组件引用。
- 旧的手工 stepped-panel / frame + rectangle cutters 的重复测试分支（包括 Front Layer 2mm、Direct Stepped Panel、旧 Test Frame 等），它们的输出也未进入 V1 或模具。
- 已不再使用的 `Shell Thickness` slider。
- 清理原本就存在的 5 处无效 Group ID 引用（这是分组元数据，不是连线）。

共删除 **86** 个旧组件。保留了仍在使用的 V1 参数滑块，即使其旧测试分支已经删除。

## V1 当前数据流

```text
Torso source mesh ----+--> Neck / trach cutter  --+
                      |                            |
                      +--> G-tube point & cutter --|--------------------------+
                      |                            |                          |
Module W/H, radius, fit clearance, seat/step depth, ledge width               |
                 +--------------------+-------------+                         |
                 v                    v                                       |
            V1 NECK Script        V1 G-TUBE Script                             |
                |       \            |      \                                 |
                v        v           v       v                                |
         Neck frame  Trach-panel  G frame  G-panel                             |
         BAKE 01     BAKE 02      BAKE 03  BAKE 04                              |
```

具体 panel 还通过 `V1 NECK / G-TUBE | subtract passage` 节点扣除各自的 trach/G-tube 通道。

## 当前尚未解决（不可直接打印）

两个 V1 Python 组件仍报告定位销的肩部补片边界过近：

- 一个局部边界最近距离 **1.181 mm**，定位销半径 **1.250 mm**。
- 另一个局部边界最近距离 **1.320 mm**，定位销半径 **1.250 mm**；需要留出网格连接余量，不能仅因为大于半径就认定有效。

**本次只整理文件、删除独立旧分支、调整分组与画布，不修改这段几何生成算法**。所以它们仍需单独修复，且尚未在 Rhino 8 中执行网格运算。请勿 Bake/打印红色 V1 组件的输出。

## 打开建议

1. 先打开 **V1 FOCUS**，只看两个 V1 Script 和四个 Bake 节点，理解纯磁吸链路。
2. 调整完定位销算法、Closed Mesh、panel 平整度之后，再打开 **FULL**，检查与气切/G-tube 插件、模具的兼容性。
3. 两个文件都保留原始 Rhino/Grasshopper 数据关系；重命名是组织用途，不代表布尔运算已通过。新文件使用独立名称，不会覆盖原 FIX7。
