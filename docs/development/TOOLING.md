---
title: "开发规范、技能与 MCP"
---

# 开发规范、技能与 MCP

用户已授权按开发需要自行安装、更新技能和 MCP，并自行创建 GitHub 仓库。不要把旧交接中“不建远程仓库”的历史限制套用到本轮新授权。

## 已连接与使用

- Context7 MCP：resolve-library-id / query-docs 已实际调用。查库 API 优先用它；项目锁版本时携带版本号，服务返回近似版本则明确记录。
- Context7 Admin MCP：list_teamspaces 已实际调用，确认 Personal owner teamspace；Docs7 状态见 [Context7 记录](CONTEXT7.md)。账号凭据由连接器持有，不写入项目。
- GitHub CLI：使用现有已登录账号创建 `xrk-hhh/scene-cards-lab` 并设置 origin；其后按用户明确同意改为 public，完成推送和 Docs7 建站。仓库创建与同步获得本轮授权，不更改其他项目。
- Firecrawl：公开 GitHub、论文和网页研究。原始缓存保留本地 `.firecrawl/`，研究结论与链接进入 `docs/research/`。
- agent-browser 0.39.1：本地 Chromium 实际交互、独立接收会话、卡图编译、截图和 axe 检查；本轮按已验证版本使用，没有为追求 latest 擅自更换测试工具。

这组工具已覆盖当前任务。未增加重复的 GitHub 或浏览器 MCP，也未为静态初版引入云后端、LLM 账户或额外密钥。后续出现当前工具覆盖不了的具体需求时再接入相应服务。

## 技能

已使用现有 `context7-mcp`、`firecrawl-search`、`firecrawl-research-papers`、`agent-browser`、`ui-ux-pro-max` 和 `skill-installer`。通过官方 `openai/skills` 的 `skills/.curated/playwright` 下载并安装最新技能到 Codex 全局 skills 目录，下一轮可直接发现。原有技能未覆盖，以免破坏用户自定义内容。

技能目录 API 查询曾返回 403，Git 安装回退遭遇 SSH 连接重置；按 installer 的 download 路径从官方仓库下载成功。没有索取 GitHub Token 或设置绕过访问控制的镜像。

新增 frontend-design、web-design-guidelines、frontend-ui-engineering、accessibility-engineering、verification-before-completion 五组技能并读取必需参考；来源和哈希集中在 [资源清单](../research/RESOURCES.md)，不复制成散落的规则文件。PDF 技能用于实际渲染打印检查。现有 Context7、Admin 与浏览器工具已经覆盖此轮，未安装重复 MCP。

增加 Prettier 3.10.3 及 format / format:check，排除 vendor、生成资源、缓存和构建目录。用 .gitattributes 保持第三方原文和二进制字节不被换行转换破坏。

Vite 先从6.4.1更新到6.4.5；本轮安装素材打包库时 audit 指出开发服务器漏洞，核对 GHSA-p4f5-76q4-ffq7 后再补丁更新至6.4.6，重启本项目服务，重新完成测试、构建和工作室浏览器回归。npm audit 当前0漏洞；没有使用 audit fix --force。Three / Rapier / MindAR 保留已验证固定版本，版本由 package-lock 和 vendor manifest 锁定。

## 新能力的开发顺序

1. 先读项目交接与实际代码，确定可验证结果。
2. 检索公开实现和相关论文，优先官方资料；查库接口使用 Context7。
3. 记录复用选择、许可证、硬件与边界，做最小可运行试验。
4. 代码、脚本、文档、测试和输出分类；保留原有研究链接。
5. 运行与改动相关的真实验证，不把桌面模拟、语法通过或构建通过说成真机验收。
6. 再同步代码与文档。公开或购买服务必须有明确授权；本轮用户已明确同意公开仓库并接入 Docs7，未授权付费订阅。
