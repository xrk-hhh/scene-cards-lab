---
title: "调研与复用决策"
---

# 调研与复用决策

## 结论与证据范围

产品链路保持“采集实物 → 整理网格 → 编辑场景 → 多卡互动 → 总卡保存与赠送”。本轮先验证已知模型与可移植内容包，并提供真实扫描 GLB 的输入接口。没有自行实现通用摄影测量、图像特征检测、三维渲染或刚体求解器。

研究来自 GitHub、论文索引、作者主页与官方文档。使用 Firecrawl 检索与读取；Context7 初期 CLI 网络失败，之后已完成 MCP 接入并执行 resolve-library-id / query-docs。原始响应在本地 `.firecrawl/prototype-*` 和 `.firecrawl/context7-*`，不纳入 Git；下面保留可复核的源链接与结论，不把摘要误作完整论文复现。

## 组件复用矩阵

| 能力 | 已有实现与来源 | 本轮决定 | 自行编写范围 |
| --- | --- | --- | --- |
| 浏览器图像跟踪 | [MindAR](https://github.com/hiukim/mind-ar-js)、[多目标示例](https://hiukim.github.io/mind-ar-js-doc/examples/multi-tracks/) | 固定 1.2.5，复用跟踪器和浏览器目标编译器，最多同时跟踪两张卡 | 从同帧锚点矩阵计算相对位姿，处理 A 丢失与 B 恢复 |
| 网格渲染与导入 | [Three.js](https://github.com/mrdoob/three.js)、[GLTFLoader](https://threejs.org/docs/#examples/en/loaders/GLTFLoader) | 固定 0.160.1，以项目实际 r160 文档核对；复用 OrbitControls / GLTFLoader | 微缩场景、界面、资产规范化；自制几何仅是验证用美术 |
| 真实碰撞模拟 | [Rapier JS](https://github.com/dimforge/rapier.js)、[刚体指南](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/) | 固定 compat 0.19.3，复用 WASM 刚体、CCD 和碰撞求解 | 坡面、桥、代理体配置，摆放/运行状态和遮挡暂停 |
| 实物多视角重建 | [COLMAP](https://github.com/colmap/colmap)、[教程](https://colmap.github.io/tutorial.html)、[Meshroom](https://github.com/alicevision/Meshroom) | 外部成熟流程生成网格，首版接 GLB；不下载未确认硬件所需的多 GB GPU 工具链 | 给出拍摄、整理、尺度与导出约定；未开发照片重建服务 |
| 资产交换 | [glTF 2.0 规范](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | 自包含 GLB，禁用隐式外部纹理、必需额外解码器 | 自定义场景包补充卡绑定、实例 ID、连接规则及应用版本 |
| 构建 | [Vite](https://github.com/vitejs/vite) | 6.4.6，多 HTML 入口，AR 与编译器按需加载 | 少量入口与浏览器 fetch 适配配置 |
| 文档与账户管理 | [Context7 MCP](https://context7.com/get-started.md)、[Admin MCP](https://context7.com/admin-mcp/get-started.md) | 现有 MCP 已连接并调用；文档查询和 Personal teamspace 读取成功 | 本地代理兼容脚本是可选后备；不做自制文档索引服务 |

MindAR / Three.js / Rapier 的许可证为 MIT / MIT / Apache-2.0（以仓库附带许可证为准）。MindAR 分发自带的 TensorFlow 等传递代码还有自己的许可与通知，见 [第三方说明](../development/THIRD-PARTY.md)。下载的 vendor 保留原文及 SHA-256 manifest，不直接修改第三方分发文件。

## 视觉与编辑能力复用

本轮先调查官方 GitHub 示例与 Context7 r160 文档，再复用 Three.js 的 [TransformControls](https://github.com/mrdoob/three.js/blob/r160/examples/misc_controls_transform.html)、RoundedBoxGeometry、RoomEnvironment / PMREMGenerator。直接操作与表单同步，OrbitControls 与 gizmo 拖动互斥；没有引入第二套渲染或物理框架。小屋、帆船、树、纸卡、花草和水纹是应用内美术代码，未重写几何内核。

前端技能及 Lucide / Fontsource / Khronos 资源先查来源、再固定下载，完整记录在 [资源清单](RESOURCES.md) 与两个 manifest。Avocado 作为可复用输入例，不冒充扫描。界面契约见 [视觉设计](../product/VISUAL-DESIGN.md)。打印检查复用 Chromium Page.printToPDF；查 Context7 后显式启用 preferCSSPageSize，避免工具默认 Letter 缩放干扰 12 cm 尺度。

## 本地拍摄素材复用

增加采集入口前重新搜索 GitHub 和 COLMAP 官方教程（本地缓存 `.firecrawl/capture-*`）。[COLMAP 拍摄建议](https://colmap.github.io/tutorial.html) 明确纹理、相似光照、充分重叠和移动相机视点，特别指出更多照片不必然更好。因此界面提供人工视角分组和放大复看，不输出虚构重建成功率。

[fflate](https://github.com/101arrowz/fflate) 0.8.4，MIT，无需重写 ZIP；复用 Zip / ZipPassThrough 分块读取并保留 JPEG 等原字节，打包库只在导出时加载。每张编号路径避免重名覆盖和路径逃逸，原名只写入 JSON。MDN File / createImageBitmap / Canvas 文档经 Context7 查询，使用临时缩略图并释放 bitmap/URL；SHA-256 只做重复内容识别与完整性记录。

安装时 npm audit 指出现有 Vite 6.4.5 的 [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7)，已核对官方修复版本6.4.6并做同系列补丁升级，默认仍绑定127.0.0.1。Context7请求6.4.6返回6.4.5配置文档，故补丁依据为官方公告和实际构建，并不假称索引已更新。

## 合成相机集成验证

先搜索Chromium官方issue与MindAR官方接口/固定vendor，复用`--use-fake-device-for-media-stream`、`--use-file-for-fake-video-capture`和项目原图构建Y4M测试，不修改第三方跟踪器。Pillow接口经Context7核对；只编写有限的测试帧编码，不引入录屏/视频服务。深度噪声问题与共面投影结果见VALIDATION；不据此更名OneEuro或声称真机性能收益。

## Android 真机准备

用户选择Android + Chrome后，检索并阅读 [Chrome官方USB端口转发](https://developer.chrome.com/docs/devtools/remote-debugging/local-server)；复用DevTools内建功能，不自制代理或要求关闭安全限制。ADB reverse的方向和清理命令经Context7的AOSP adb手册核对。环境未发现adb，亦未发现已授权手机，因此RUN提供优先Chrome图形路径和可选官方Platform Tools命令，未声称已执行。缓存 `.firecrawl/android-*`。

## 关键论文与实现启发

| 论文 / 来源 | 核对内容 | 对本项目的作用与限制 |
| --- | --- | --- |
| Casiez, Roussel, Vogel. [1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems](https://doi.org/10.1145/2207676.2208639), CHI 2012；[作者页](https://gery.casiez.net/1euro/) / [代码](https://github.com/casiez/OneEuroFilter) | 作者说明：降低最小截止频率减少慢速抖动但增加延迟，beta 与快速运动响应有关；存在公开实现 | 确认抖动与延迟是需要比较的取舍。当前 PoseGuard 是指数平滑 + 速度限制 + 稳定驻留，**不是**重新命名的 One Euro，也未声称论文贡献 |
| Scargill, Chen, Gorlatova. [Here to Stay: Measuring Hologram Stability in Markerless Smartphone Augmented Reality](https://arxiv.org/abs/2109.14757), 2021 arXiv 稿；[HoloMeasure](https://github.com/SceneIt-Source/HoloMeasure) | 阅读正文片段：drift 与 relocalization time 的区分；多个动作、设备和室内环境；研究目标是 markerless AR | 借鉴稳定性和恢复时间测量，不能把其结果当作 MindAR 双图像卡准确率，不能从中推断当前手机已达到毫米级 |
| Guédon, Lepetit. [SuGaR: Surface-Aligned Gaussian Splatting for Efficient 3D Mesh Reconstruction and High-Quality Mesh Rendering](https://arxiv.org/abs/2311.12775), CVPR 2024；[官方代码](https://github.com/Anttwo/SuGaR) | 摘要与仓库：通过表面正则和后处理从 Gaussian 表示提取网格；流程仍涉及相机估计、训练及资源要求 | 作为后续网格输入路线；没有因为渲染好看就假设已得到可编辑或有真实碰撞属性的对象。本轮未下载权重、未复现性能 |
| Huang et al. [2D Gaussian Splatting for Geometrically Accurate Radiance Fields](https://arxiv.org/abs/2403.17888), SIGGRAPH 2024；[官方代码](https://github.com/hbb1/2d-gaussian-splatting) | 索引摘要：用面向表面的 2D 高斯盘改善多视图几何一致性 | 证明表示选择会影响表面提取。当前目标是可控网格编辑与碰撞，优先沿用网格接口；没有宣称该路线在本项目数据上更优 |

索引也返回了 2026 年的 Point2Pose 和 2D-SuGaR 等相近预印本，仅作为后续候选，没有核对完整正文和代码，不纳入已验证依据。文献索引对 1€ 的命中不准确，已改读作者原页；不把无关命中强行当依据。

## 本轮应解决的独立问题

1. 统一尺度和参考系：`inverse(M_A) × M_B` 得到相对位姿；将图像 XY 平面映射为应用 XZ 地面，以 12 cm 图案宽校准。对应单测包含共同相机旋转、平移和 marker normal 转角。
2. 跟踪与物理冲突：首版明确“摆放后运行”。遮挡暂停物理时间；重新定位限速；AR 运行中卡片显著移动则停止互动，提示重置。没有把每帧定位直接传送给动态物体。
3. 总卡正确性：场景包保存实例身份、父卡、局部变换、资产数据、连接与版本。C 模式忽略 A/B 的定位入口，不重复实例化物理物体。
4. 可带走性：导出 JSON 内嵌 GLB，IndexedDB 保存草稿与独立发布快照；收件人导入内容包。当前没有可公开访问的二维码云绑定或远程托管服务。

## 后续新增能力的规则

先检索 GitHub / 官方文档 / 相应论文，记录候选、许可证、维护和运行要求，再做小试验；只有复用方案不能满足本项目约束时才引入自行实现。需要升级时先查版本文档，保留 lock 和回退版本，不把“最新”当作已验证兼容。

下一步优先复用 OneEuroFilter 做同轨迹基线对照，以及使用 COLMAP / Meshroom 的真实实物网格。自由雕刻、全自动语义和多手机共享仍是后续范围。
