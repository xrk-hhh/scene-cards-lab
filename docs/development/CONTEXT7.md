---
title: "Context7 与 Docs7 接入"
---

# Context7 与 Docs7 接入

## 当前状态

| 项目 | 已核实结果 |
| --- | --- |
| Context7 MCP | 已加载；resolve-library-id / query-docs 实际调用成功 |
| Context7 Admin MCP | 已加载；Personal teamspace 管理接口可用 |
| Personal | owner，ID `4605a89d-918d-4678-b375-ea2ea27aeda1` |
| GitHub | https://github.com/xrk-hhh/scene-cards-lab ，public，main |
| Docs7 | https://xrk-hhh-scene-cards-lab.docs7.io ，hosting=on，docs_path=docs |
| 站点 ID | `7cd065d4-f3ae-419b-b3e7-98bd159a1a05` |
| 首次部署 | `dda1a54f-954c-49fc-abe5-851da88aa57b`，succeeded，commit `9c6e789` |
| 视觉版本部署 | `96d36583-aa06-4600-8670-869a858ff210`，succeeded，commit `614e925`；本轮已读取结果 |
| Context7 索引 | `/xrk-hhh/scene-cards-lab`，complete，15 pages / 8 snippets / 23550 tokens（首次读取值） |
| GitHub App | githubAccess.state=ok |
| Setup ID | `d3a8b0df7e814501`，创建请求已传入 |

[站点管理](https://context7.com/docs7/dashboard?teamspaceId=4605a89d-918d-4678-b375-ea2ea27aeda1&docs7SiteId=7cd065d4-f3ae-419b-b3e7-98bd159a1a05) 。公开页面 `/`、`/quickstart`、`/architecture`、`/verification`、`/llms.txt` 已实测 HTTP 200，浏览器亦可打开。

## 接入与授权

按官方说明配置了 `context7` OAuth 和 `context7-admin` streamable HTTP MCP，保留用户原有配置。普通库文档查询先解析库 ID，再按项目版本请求文档。已查 Three.js r160、MindAR 1.2.5、Rapier 0.19.3、Vite 6.4.x、GitHub CLI、Prettier 和 Docs7。

最初私有仓库创建 Docs7 返回 HTTP403 docs7_pro_required。用户随后明确选择“允许将仓库公开并继续接入 Docs7”，因此将现有仓库改为 public；未购买订阅。公开后的创建成功，已跟踪首次部署至 succeeded，索引至 complete。先前“等待登录”“待公开同意”和“未创建站点”等历史状态已经解除。

文档站按官方 quickstart 的 docs.json / MDX 模板实现。后续推送 main 会触发新的 Docs7 构建，状态应以对应 deployment 结果为准；不把首次成功当作所有后续版本都成功。

## 网络排查与后备脚本

早期 Node ctx7 CLI 报 fetch failed：本机存在系统代理，进程没有代理环境变量。Python urllib 可使用系统代理，公开 MCP initialize / tools/list / resolve-library-id / query-docs 与 REST search 均实测成功。现在直接使用已加载 MCP，无需重复登录。

`scripts/context7.py` 是保留的 MCP / REST 程序调用后备工具。可选 CONTEXT7_API_KEY 仅从进程环境读取，不接受命令行明文密钥、不写日志或文件。日常优先使用用户指定的 MCP 工作流。

首次无 User-Agent 的 HTTP 检查曾返回 403；带标准浏览器 User-Agent 的检查和真实 Chromium 都返回正常页面，没有绕过账户权限或关闭 TLS 校验。

原始响应与 HTTP 检查 JSON 在本地 `.firecrawl/`、`artifacts/browser/`，不提交；本文件仅保留最终状态和有用的故障结论。技能和开发规范见 [TOOLING.md](TOOLING.md)。

## 文档分类后的同步

分类提交 `87f8b63` 的部署 `5ef95aab-350a-4cbd-8240-836270e15439` 已 succeeded。随后根据 Docs7 health 检查补齐了 Markdown 标题 frontmatter，历史档案加 noindex，并修正站点中不能解析的仓库外链接和目录链接。

Context7 索引刷新请求返回 HTTP400 invalid_request：上次更新后最少间隔 10 天。本轮未反复重试或建立重复库；`context7.json` 排除 archive 的配置已提交，须等待平台允许的下次刷新才能确认新配置进入索引。首次索引 complete 只证明初始版本已收录，不代表分类后的版本已重新解析。
