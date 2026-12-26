# Context7 / Docs7 接入状态

当前：Context7 与 Context7 Admin MCP 均已加载，可直接调用；Personal owner teamspace 已核实。GitHub 私有仓库 https://github.com/xrk-hhh/scene-cards-lab 已创建并推送；Docs7 创建被独立订阅要求阻塞。下方早期连通记录保留作为故障排查依据。

## 已完成

- 已读取官方 [Context7 接入说明](https://context7.com/get-started.md)、[Docs7 接入说明](https://context7.com/docs7/get-started.md) 和 [Admin MCP 接入说明](https://context7.com/admin-mcp/get-started.md)。原文缓存位于本地忽略的 `.firecrawl/`。
- 已运行 `npx ctx7@latest setup --codex --mcp --oauth --yes`：配置 `context7` OAuth MCP、更新全局规则并安装 `context7-mcp` 技能。
- 已向 Codex 全局配置追加 `context7-admin`，URL 为 `https://admin.mcp.context7.com/mcp`。追加前后检查语法，并验证其他原始配置字节保持不变。没有创建项目级 MCP 配置。
- `codex mcp get context7` 和 `codex mcp get context7-admin` 均显示 enabled、streamable_http 和正确的 URL。
- 接入初期工具列表尚未加载这两个 MCP；本轮现已加载并调用成功，先前待登录状态解除。
- 通过 `scripts/context7.py` 使用官方公开 MCP 地址 `https://mcp.context7.com/mcp`，实际执行了 `tools/list`、`resolve-library-id` 和 `query-docs`。REST `/api/v2/libs/search` 也实测 HTTP 200。使用公开额度，没有输入或读取任何账号密钥。

## 本项目文档查询

| 库 | 已解析 ID | 查询版本 / 结果 |
| --- | --- | --- |
| Three.js | `/mrdoob/three.js` | r160，矩阵相乘 / 参考系转换 / GLTFLoader.parse |
| MindAR | `/hiukim/mind-ar-js` | 1.2.5，Three 接入 / 图像目标编译示例 |
| Rapier JavaScript | `/dimforge/rapier.js` | 0.19.3，compat 构建与包支持；具体 collider API 还需更窄查询 |
| Vite | `/vitejs/vite` | 请求 6.4.1，服务返回最近的 v6.4.5 文档，已核对多入口及 publicDir |

结果位于 `.firecrawl/context7-*.json`，不提交原始响应。项目版本以 `package-lock.json` 为准，不因为文档默认分支较新就自动升级。

## 网络排查与程序调用

此前 Node CLI 报 `fetch failed`。本机存在系统代理，但进程中没有 HTTP_PROXY / HTTPS_PROXY 等环境变量。Python 标准库 urllib 可读取系统代理，MCP 与 REST 实测成功；没有关闭 TLS 校验或修改系统代理。

```powershell
python scripts/context7.py resolve-library-id --library-name 'Three.js' --query 'Matrix4 reference coordinate transformations' --output .firecrawl/context7-three-resolve.json
python scripts/context7.py query-docs --library-id /mrdoob/three.js --version r160 --query 'Matrix4 invert and multiply for relative transformations' --output .firecrawl/context7-three-matrix.json
```

`search` / `context` 子命令为官方 REST API，分别支持 library-name / library-id、query，context 支持 `--format txt|json`。可选 API Key 只从进程环境 `CONTEXT7_API_KEY` 读取，不接收命令行明文参数、不写入文件或输出。不需要为本轮公开额度请求配置密钥。

用户最新规则要求优先 MCP 的 `resolve-library-id → query-docs`，替代此前的 ctx7 CLI 工作流。客户端加载后直接使用 MCP 工具；当前脚本是已经验证的协议调用路径。

## Docs7

- 目标 teamspace：Personal，ID `4605a89d-918d-4678-b375-ea2ea27aeda1`，当前用户为 owner，ownerPlan=free、docs7ProEnabled=false。
- Setup ID：`d3a8b0df7e814501`，创建时传入 setup_id。
- GitHub 仓库：https://github.com/xrk-hhh/scene-cards-lab，private，main，docs 路径为 `docs`。
- 当前没有 docs.json / mint.json；先按 agent-only 文档接入评估，不为未确认的公共托管发布创建配置。
- 若平台要求 GitHub App 仓库授权、私有索引订阅或公开托管确认，记录原始阻塞并给出 Add 页入口，不索取 Token 或尝试绕过。

普通 Context7 文档查询 MCP 已实测：Three.js 矩阵 / GLB / 渲染、MindAR 跟踪与编译、Rapier 物理接口、Vite 多入口与 alias、GitHub CLI 创建仓库。Admin MCP 已实际调用 list_teamspaces、docs7_create_site 与 docs7_list_sites。

## Docs7 实际结果与待用户决定

已使用 repo_url / docs_path=docs / branch=main / context7_index=true / setup_id=d3a8b0df7e814501 向 Personal 创建请求。返回 HTTP 403 `docs7_pro_required`：私有仓库必须使用公共 Docs7 托管，并需要单独的 Docs7 Pro 订阅；Context7 Pro 不包含该订阅。没有创建站点，随后 docs7_list_sites 搜索本仓库确认 total=0。

未更改仓库为 public、未购买计划、未重试绕过要求。已向用户提出选择：保持私有暂缓、允许公开项目再接入，或由用户本人开通 Docs7 Pro 后继续。该选择尚待明确答复，不能把默认选项当同意。若选择私有托管，公开文档与 PR 预览的发布同意仍需按平台流程由本人完成。

订阅入口：https://context7.com/docs7 。平台问题可联系 context7@upstash.com。

恢复入口：https://context7.com/docs7/add?teamspaceId=4605a89d-918d-4678-b375-ea2ea27aeda1&docs7Repo=xrk-hhh%2Fscene-cards-lab

只有解除相应约束后才继续创建并跟踪 build；当前没有 deploymentId，也没有可用的 docs7.io 站点地址。
