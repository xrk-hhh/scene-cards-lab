---
title: "场景卡内容协议 v1"
---

# 场景卡内容协议 v1

每个 JSON 包是一个完整场景，有 `schemaVersion: 1`、稳定 `id`、标题和正整数 `revision`。卡片入口固定为演示集 A/B/C，当前一次打开一个内容包，尚无多个远程内容 ID 的注册服务。

| 字段 | 内容 / 约束 |
| --- | --- |
| `cards.A` | 公共参考系，position 恒为 [0,0,0]、yaw=0 |
| `cards.B` | 相对 A 的米制位置和弧度 yaw，保存布局，不保存相机位姿 |
| `assets[]` | 唯一 id、名称、`data:model/gltf-binary;base64,...`，内嵌 GLB |
| `instances[]` | 唯一实例 id、assetId、父卡 A/B、米制局部 position、弧度 yaw、均匀 scale、颜色 |
| `interaction` | bridge 布尔值、gravity=9.81；保存桥时需通过距离与朝向约束 |
| `presentation` | 可选兼容扩展：mood=day/dusk；gift.to/from 各 ≤40 字、message ≤240 字；旧 v1 缺失时补空寄语和 day |
| `provenance` | mode=sources/combined、sourceCards=[A,B]、totalCard=C |

`presentation` 与其余内容一起深复制，旧内容包导入不修改输入；非法氛围、非文本或超长寄语被拒绝。

同一个资产可有多个实例，资产复用不能合并不同的实例身份。内置资产 ID 为 house / tree / boat。跨卡桥是连接规则，不把几何网格焊接成一个实体。

JSON 入站验证版本、ID 唯一性、有限数值、资产引用、范围与连接一致性，GLB 检查 magic/version/长度/JSON 块及外部资源和必需扩展。GLTFLoader 进一步解析并检查包围盒与三角形预算；全部成功后才替换当前草稿，因此导入失败不应损坏旧场景。

`packScene` 深复制并递增 revision，不修改草稿。IndexedDB `scenes` object store 分别使用 draft / published 两个 key。导出 JSON 不含 Blob URL、对象实例或 WebAssembly 引擎快照，换浏览器只需相同版本的应用及内容包。恢复静态布局和规则，物理小球从初始状态开始，不承诺继续某一帧或跨设备确定性重放。

## 拍摄素材包（独立于场景包）

拍摄 ZIP 不是可导入工作室的总卡 JSON，不占用场景 schema。内部 `capture.json` 使用 `kind: scene-cards-capture`、`schemaVersion: 1`；`object` 为name/notes，`photos` 每项包含编号path、originalName、group、bytes、width、height、sha256。group固定level/upper/detail，对应人工拍摄视角，不是自动位姿估计。`summary` 仅记录数量、分组和人工复看提醒。

图片按 `images/0001.jpg` 等安全编号路径保存，重名原图不覆盖；导出保留原字节与EXIF，不把缩略图当原图。最多120图、每图16MiB、总计160MiB，文件结构不声明已完成重建，也不包含相机标定或重建网格。

## 跟踪坐标

同帧 MindAR anchor A/B 矩阵位于相机参考下，用 `inverse(M_A) × M_B` 取消共同相机变换；平移按目标宽 0.12 m 换算，图像坐标 `(x,y,z)` 映射为应用地面 `(x,z,-y)`。图像 Z 轴旋转转为应用 Y 轴 yaw。渲染通过逆基底变换和米到 marker 单位缩放贴回参考锚点。

参考 A 完全离镜时，纯图像跟踪无法知道相机与 A 的新关系，故暂停，不将其上一次的相机坐标当稳定世界坐标。当前只做近似共面桌面场景：先拒绝相对倾斜大于0.2rad或测得高差大于15mm，再将可接受布局投影到y=0，避免深度估计噪声变成实际平台高差；原始相对测量留在只读诊断。不把投影后的yaw与共面布局误称任意6DoF物理跟踪。
