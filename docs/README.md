---
title: "文档总索引"
---

# 文档总索引

文档按产品、研究、开发和历史归档分类。每类事实只保留一个主要维护位置；其他入口做摘要与链接，避免多份“当前进度”互相冲突。

## 当前文档

| 分类 | 主要文档 | 负责的内容 |
| --- | --- | --- |
| 产品 | [阶段计划](product/PLAN.md) | 目标效果、范围、阶段验收与下一轮顺序 |
| 产品 | [可行性评估](product/FEASIBILITY.md) | 开发前的技术论证及限制，带阶段说明 |
| 研究 | [调研与复用](research/REUSE.md) | GitHub、论文、官方资料、选型与自行实现理由 |
| 研究 | [技能与视觉资源](research/RESOURCES.md) | 前端设计/工程技能、图标字体、模型样例及来源许可 |
| 产品 | [视觉与交互设计](product/VISUAL-DESIGN.md) | 视觉方向、设计约束与回归验收矩阵 |
| 开发 | [运行指南](development/RUN.md) | 安装、使用、打印、AR 与模型输入 |
| 开发 | [数据协议](development/DATA.md) | 场景包 v1、参考系和保存语义 |
| 开发 | [验证记录](development/VALIDATION.md) | 真实检查结果、警告和未验收项 |
| 开发 | [第三方说明](development/THIRD-PARTY.md) | 固定依赖、许可证与素材来源 |
| 开发 | [工具与规范](development/TOOLING.md) | 技能、MCP、格式化与开发顺序 |
| 开发 | [接入状态](development/CONTEXT7.md) | Context7 / Docs7 当前连接、站点与部署信息 |

## 入口与归档

- [项目首页](https://github.com/xrk-hhh/scene-cards-lab/blob/main/README.md)：运行入口和当前功能摘要。
- [当前交接](https://github.com/xrk-hhh/scene-cards-lab/blob/main/HANDOFF.md)：最新执行状态与下一步；后续会话以这一份为准。
- [历史选题总览](archive/ideation/INDEX.md)：早期候选、筛选及反馈。
- [首轮灵感库](archive/ideation/IDEAS.md) 与 [各轮记录](archive/ideation/rounds/)：保留原编号和原始依据，不再作为现行开发计划。
- [开发前交接](archive/handoffs/before-prototype.md) 与 [旧状态快照](archive/handoffs/prototype-status.md)：过去阶段记录，禁止当作当前授权或状态使用。
- [归档几何素材](https://github.com/xrk-hhh/scene-cards-lab/tree/main/docs/archive/ideation/assets)：仅供旧 K7 方案回查。

## 在线文档

[Docs7 站点](https://xrk-hhh-scene-cards-lab.docs7.io) 的入口为本目录 `docs.json`，页面为 `index.mdx`、`quickstart.mdx`、`architecture.mdx`、`verification.mdx`。它们是面向阅读的摘要，详细依据仍链接到上表的主要文档。

新增文档应放进对应分类并补此索引。历史记录只作归档注记与链接迁移，不反向覆盖现行文档；移动文件时运行 `python scripts/check_links.py` 检查相对路径和锚点。

仓库根目录 `context7.json` 将检索范围限定为当前 `docs/`，排除 `docs/archive/`，避免旧选题和旧授权混入当前开发上下文。
