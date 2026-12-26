---
title: "开发技能与视觉资源"
---

# 开发技能与视觉资源

本轮按用户要求，先检索公开资料、核对原始来源，再下载前端设计与工程技能及小规模可复用资源。没有批量安装框架或模型服务。新增技能已安装到 Codex 全局技能目录，下一轮会自动出现在可用技能列表；本轮已直接阅读其 SKILL 和必需参考文件，用于后续设计和检查。

## 已安装的技能

| 技能 | 官方或维护者来源 | 本项目用法 |
| --- | --- | --- |
| frontend-design | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | 先制定与纪念卡主题有关的视觉方案，再实施和截图评审 |
| web-design-guidelines | [Vercel Labs](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | 审查界面、焦点、触控、字体、动效和状态；附带固定版本规则 |
| frontend-ui-engineering | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/frontend-ui-engineering) | 响应式结构、交互和可访问组件；使用项目已有测试工具 |
| accessibility-engineering | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/accessibility-engineering) | 完成界面后执行自动审计与键盘、缩放、减少动效检查；未做的屏幕阅读器测试须明确记录 |
| verification-before-completion | [Superpowers](https://github.com/obra/superpowers/tree/main/skills/verification-before-completion) | 对照需求、执行实际验证、读完结果后才能声称完成 |

通过系统 skill-installer 的 download 模式安装，未覆盖用户已有同名技能。安装文件清单与 SKILL SHA-256 存于 `resources/skills/manifest.json`。Vercel 附带规则的 SHA-256 已与技能声明的固定值核对一致。已有 ui-ux-pro-max、agent-browser、Playwright、Context7 与 Firecrawl 继续按需使用，不再重复安装同类 MCP。

## 已下载的项目资源

| 资源 | 固定版本或来源 | 本地位置 | 许可及限制 |
| --- | --- | --- | --- |
| 30 枚统一 SVG 图标 | Lucide Static 1.96.0 | `apps/studio/public/icons/` | 保留完整 ISC 与 Feather MIT 通知 |
| 两个拉丁字重字体文件 | Fontsource Cormorant Garamond 6.0.0 | `apps/studio/public/fonts/` | SIL OFL-1.1；600 正体和 400 斜体，均为 WOFF2，本地托管 |
| 自包含 Avocado GLB | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado) | `apps/studio/public/samples/avocado/Avocado.glb` | Microsoft 2017，CC0-1.0；8,110,040 字节，符合当前 8 MiB 单文件输入上限 |
| 原始模型 metadata 与 CC0 文本 | Khronos / SPDX | `resources/samples/avocado/metadata.json`、`resources/licenses/` | 原始权利声明保留 |

Avocado 原作者将其描述为手绘纹理模型；它是公开输入样例，**不是本项目实拍扫描，也不能证明摄影测量流程完成**。已用现有 GLB 校验器实际检查：glTF 2.0、1 个 mesh、3 张内嵌图片、没有必需解码扩展。已在生产预览实际载入：1 个资产、5 个实例，保留原材质并显示选中环；初始位置与小屋分开。

下载总计 37 个文件、8,182,682 字节。每个资源的来源 URL、字节数、许可和 SHA-256 均记录在 `resources/visual-manifest.json`。字体和图标许可证位于 `apps/studio/public/licenses/`；模型样例单独放入 public/samples，只在用户点击时读取，不自动进入页面首屏加载。

重复获取用 `python scripts/fetch_visual_resources.py`，并行数限制为 4，单文件限制为 8 MiB，有界重试，不执行远程代码或包安装脚本。原始搜索及读取结果仍仅在本地 `.firecrawl/`。

## 采用前的设计复核

新技能指出，“暖奶油背景、衬线大字、陶土色按钮、到处英文眉题”本身也容易变成模板。后续将以实体纪念卡和可操作微缩世界为主角：工具界面保持克制、优先可读性；模型、纸张和光影承担视觉细节。字体和图标只为清晰表达服务，避免装饰压过编辑与物理互动。

视觉方案维护在 [VISUAL-DESIGN.md](../product/VISUAL-DESIGN.md)，研究复用决策维护在 [REUSE.md](REUSE.md)，验证结论维护在 [VALIDATION.md](../development/VALIDATION.md)。这些资源已下载，不代表界面改造或完整产品已经验收。
