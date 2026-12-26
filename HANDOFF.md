# 当前总目标与验收标准

主任务保持“扫描自己的实物 → 编辑与组合场景 → 两卡同手机 AR 互动 → 总卡保存与赠送”。本轮用户明确授权资料调研、必要下载、计划和初版开发，之后授权自行创建 GitHub 仓库及按需安装、更新开发技能和 MCP。最新用户要求：新增能力先调研 GitHub 等公开实现并复用，遵守开发规范，避免重复造轮子。

当前已交付可运行技术初版。桌面编辑、真实物理、GLB 导入、总卡包导出和独立会话恢复已验证；手机 AR 与真实实物重建尚未验收。不得把模拟当真机结果。目标效果与阶段验收见 docs/product/PLAN.md。

Context7 和 Docs7 均已接通。用户明确同意公开仓库后已改为 public，Docs7 首次部署 succeeded，Context7 初始索引 complete；分类后的刷新受平台最少 10 天限制，已记录，不反复请求。最新追加任务为整合分类 Markdown：已将产品、研究、开发、历史分层，统一入口 docs/README.md，并迁移链接。

# 已完成改动清单

- apps/studio/：完整 HTML/CSS/JS 工作室、三维预览、物件位置/朝向/缩放/内置颜色、归属卡、复制删除、扫描 GLB 导入；自制几何用于技术验证。
- src/model.js：版本化场景、GLB 和包校验、参考系转换、连接约束、发布快照；src/storage.js：IndexedDB 草稿/快照分离。
- src/physics.js：复用 Rapier compat，固定时间步、平台/桥/简单代理和动态小球；src/tracking.js：指数平滑、限速、丢失冻结和恢复驻留基线，不是 One Euro。
- src/ar.js：复用 MindAR，A/B 相对坐标、12 cm 尺度、A 丢失隐藏暂停、共面限制、运行中显著移动转摆放；总卡 C 忽略 A/B 入口。真机尚未测。
- public/targets：自制 A/B/C SVG、浏览器实际编译的 scene-cards.mind（1,293,708 字节）。cards.html 打印页与 compile.html 本地图案编译器可用。
- vendor/mindar：固定 1.2.5 原分发、LICENSE 和 SHA-256 manifest；通过 Vite 与应用共享 Three 依赖，不修改第三方代码。public/vendor/three 为未使用的早期副本，删除被自动审批拒绝后保留并记录，不绕过限制。
- docs/README.md：唯一文档总索引。docs/product：PLAN 与 FEASIBILITY；docs/research：REUSE；docs/development：RUN、DATA、VALIDATION、THIRD-PARTY、TOOLING、CONTEXT7。
- docs/archive/ideation：旧总表 INDEX、IDEAS、rounds/ROUND3–11、assets/K7；docs/archive/handoffs：过去交接与重复状态快照，均加归档注记。旧文件编号、分析内容和显式锚点保留，相对链接迁移。根目录只留 README / AGENTS / HANDOFF 及用户原有交接模板。
- docs/docs.json 与四个 MDX：面向读者的在线文档入口，主要事实仍链接到分类文档，避免重复维护多份当前状态。
- scripts/：卡图和合成 GLB fixture 生成、vendor 下载、编译目标保存、文档链接检查、可选 Context7 MCP/REST 后备客户端。
- tests/core.test.js：8 项有意义的核心不变量与真实物理对照；tests/fixtures/pipeline-cube.glb 为自制合成测试几何，不是扫描结果。
- 固定依赖：Three 0.160.1、Rapier compat 0.19.3、Vite 6.4.5、Prettier 3.10.3；有 lock、格式化配置、忽略规则及二进制/原分发换行保护。
- GitHub https://github.com/xrk-hhh/scene-cards-lab 已按用户明确答复改为 public 并推送 main。初版提交 1fb678f，Docs7 页面配置提交 9c6e789；最终整理提交号用 git log -1 核对。
- 官方 openai/skills 的 Playwright skill 已通过 installer download 模式安装；现有 Context7、Firecrawl、agent-browser、UI 技能按需使用。没有覆盖用户已有自定义技能。

# 已运行验证与真实结果

- npm run format:check 通过；npm test 8/8；npm run build 在 Vite 6.4.5 下通过；python compileall 脚本检查通过；本地 Markdown 链接检查通过（检查器会报告实时数量）。
- 物理测试对比同一初始条件：没有桥时小球不能落上 B，有桥时可以；720 个 1/120 秒步骤，实际运行 Rapier。
- 浏览器实际操作：对齐/连接/释放；遮挡模拟使 ready=false 且物理时间保持不变；草稿刷新恢复；发布后修改再恢复独立快照；GLB 导入后 assets=1、instances=5；独立接收会话导入 JSON 恢复 combined、1 资产、5 实例、bridge=true。
- 桌面 Chromium 1440x1000、375x812 布局检查，375 宽无横向溢出。axe 4.12.1 复查 0 violations、40 passes、1 类 incomplete（主要 canvas 背景无法自动判定），不宣称完整无障碍验收。
- 生产 preview localhost:4173 初始化正常；实际加载 AR 分块后权限拒绝 NotAllowedError，界面显示提示、恢复按钮，桌面可继续。不是摄像头跟踪成功。未处理异常列表为空；有 Rapier init 和 MindAR 旧 outputEncoding 废弃提示。
- npm 构建仍有大块警告，主块 gzip 约 1 MB；未隐藏警告。没有手机帧率、温升、跟踪误差或真实重建耗时数据。
- Git 暂存 vendor 字节与 manifest SHA-256 一致；.firecrawl、dist、node_modules、artifacts 均未进入版本控制。缓存和截图留本地 artifacts/browser/，最终截图 studio-final.png。
- 首次 installer list HTTP403；Git 路径 SSH reset；download 模式成功。Node ctx7 曾 fetch failed，Python 经系统代理成功；现在两个 Context7 MCP 已直接可调用。
- Admin list_teamspaces 核实 Personal，ID 4605a89d-918d-4678-b375-ea2ea27aeda1，owner、free、docs7ProEnabled=false。
- Docs7 初次 private 请求被 docs7_pro_required 阻塞；用户随后明确允许公开并继续，改 public 后建站成功。site_id=7cd065d4-f3ae-419b-b3e7-98bd159a1a05，首次 deployment_id=dda1a54f-954c-49fc-abe5-851da88aa57b，succeeded。https://xrk-hhh-scene-cards-lab.docs7.io 的首页、quickstart、architecture、verification、llms.txt 均 HTTP200；真实浏览器已打开。GitHub App access=ok。
- Context7 库 /xrk-hhh/scene-cards-lab 首次索引 complete，15 pages、8 snippets、23550 tokens。未购买订阅。Setup ID d3a8b0df7e814501 已用于创建，无需再创建重复站点。
- 删除未使用 public/vendor/three 副本的清理命令被自动审批拒绝（blocked by policy）；保留目录，没有绕过。

# 未完成事项与下一步第一条指令

1. 先读 docs/README.md、docs/product/PLAN.md、docs/development/VALIDATION.md。文档分类已提交 87f8b63 并对应部署 succeeded，最后还补齐站点 frontmatter/链接。先核对 git log 和 Docs7 最新部署，必要时读 health/logs，不停留在旧构建成功。站点已存在，不再问公开许可或重新建站。Context7 refresh_library 曾返回 HTTP400（最少10天间隔）；等待允许后再刷新确认 archive 排除生效，不新建重复库绕过。
2. 原型下一阶段优先目标手机实测 A/B 同屏、真实遮挡/恢复、卡图 12 cm 尺度、位置噪声和延迟；准备三件真实实物的摄影测量 GLB，记录整理和失败情况。复用 COLMAP/Meshroom，不重写重建；下一种跟踪滤波先复用 OneEuroFilter 做轨迹对照。
3. 公开资料优先：先更新 REUSE 的候选和依据，查库 API 用 Context7 MCP resolve-library-id → query-docs，固定当前版本再做小试验；保留未完成真机验证的说明。

# 关键约束与已排雷结论

- 用户后续授权已覆盖旧交接的“不创建远程仓库/不 push”限制；本轮已创建并推送，随后按用户明确答复改 public。不要将历史限制误当当前用户偏好；没有付费订阅授权。
- 最新 Context7 规则是 MCP，不再强制 ctx7 CLI。两个 MCP 均已加载，普通文档与 Personal 管理调用已成功；不需再次索要登录或 API Key。
- Docs7 Pro 与 Context7 Pro 是独立订阅；本轮按用户选择公开后已解除 private 的计划限制，未购买。当前 Docs7 已在线，不要沿用过去阻塞状态。
- 摄影测量异步外部生成 → GLB 导入 → 编辑/互动是初版输入边界。没有真实照片与指定手机，不能声称完整扫描/送礼终验。
- 12 cm 指完整图案宽；A 是参考，离镜暂停。只支持近似共面场景。卡片和物理的冲突由摆放/运行分开处理，运行中显著移动会暂停，不是任意移动下持续稳定的最终算法。
- imported GLB 保留原材质，颜色控件禁用；代理碰撞不是扫描表面。包保存静态布局与规则，不保存连续运行帧或保证跨平台物理重放。
- 保留 AGENTS.md、HANDOFF.template.md 用户原有零行内容差异，不纳入提交。不要上传 .firecrawl 原始响应、截图、浏览器本地内容包、node_modules 或构建目录。
- localhost:5173 dev 和 localhost:4173 preview 本轮已启动；如进程已退出，用 RUN 指令重启。截图是桌面模拟，不是 AR 实拍。
