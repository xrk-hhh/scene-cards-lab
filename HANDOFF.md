# 当前总目标与验收标准

截至 2026-12-25，用户希望先在 GitHub 上广泛寻找适合计科本科生的项目灵感，多智能体协作分工实时动画是例子，**方向尚未选定**。用户已明确本轮只想选题。系统需求调研和相关工作分析报告留到方向确认后，当前不撰写，也不立项开发。

用户首轮排除 **A3、C4、D1、G4、H1、J1**，第二轮排除 **K2、K4、K5、K6、K8**。对早期偏好选择题回答“1/2/3/4”，按继续跨领域发散、实时看到分工和成果、视觉与现场互动、有实际使用场景来理解。**本次接手后用户选择“6”，即继续跨领域找新题**。这是问卷选项，和题号 L6 无关。尚未认可任何具体项目。项目根目录的 main 分支只做本地提交，由用户自行推送。

# 已完成改动清单

- `README.md` 首屏列出第三轮 10 个新方向，链接到 `ROUND3.md`。L1、L2、L3 是助手为展示三种不同玩法举的例子。锚点 `shortlist` 下保留前两轮七项对比，分别为 K1 软件原型协作开发、K3 机器人比赛导播、K7 无人机灯光秀虚拟编舞、A1 多智能体协作回放、B1 代码城市、E1 送书机器人、F2 迷宫生成与修复。K7 新增 3、4、5 直角三角形的两种转场配对示例。
- 新增 `ROUND3.md`，锚点 `l1` 至 `l10` 依次为四格漫画剧组、跨屏游鱼、校园换物圈、动画上色、降雨外推、动作对齐、刺绣走针、蚁群觅食、教室回声和视频选画质。每项都有现场操作、首版边界、可比指标与 GitHub 入口。
- `IDEAS.md` 更新开头的导航和筛选记录，保留 A1 至 J4 共 40 张原始卡片。前两轮累计核对 96 个仓库，移除五项推荐后保留 87 个引用。第三轮新增 21 个，三个选题文档合计引用 108 个不同仓库。
- `HANDOFF.md` 记录本轮交付与后续边界。原有 `.gitignore`、`AGENTS.md`、`HANDOFF.template.md` 未改内容，一并纳入首次版本管理。没有应用代码、依赖安装或上游项目副本。

# 已运行验证与真实结果

- `cat AGENTS.md`、`ls -la`、`cat .gitignore HANDOFF.template.md` 检查项目。原目录没有 .git，执行 `git init -b main` 成功，`git status --short --branch` 显示 `No commits yet on main`。
- Node.js 内联脚本通过 GitHub 公开仓库搜索接口检索候选，读取仓库主页简介、可用的 README 和默认分支提交号。对入选地址逐一执行 `git ls-remote https://github.com/<owner>/<repo>.git HEAD`。80 个项目主页均返回 HTTP 200，页面提交号与 Git 返回结果一致。此结论只对应本次访问。
- 初查原始 README 地址遇到 `503 Backend.max_conn reached`，改从 GitHub 仓库主页获取资料。部分候选地址返回 `404`，未采用。首次整理遇到 `Error: ongardie/raftscope`，原因是该项目主页没有提取到 README 正文，已用仓库简介与 Git HEAD 核对，仅作为 Raft 可视化入口。
- Node.js 内联断言核对卡片编号、字段、折叠块、链接锚点和本轮仓库查询结果，通过。输出为 `10 groups, 40 complete cards, 101 internal links, 80 distinct GitHub repos with HTTP 200 and matching git HEAD`。内联检查使用当次查询结果，没有保留上游正文或单独脚本。
- 首次提交为 `64507fe`。第二轮开始时 `git status --short --branch` 仅显示 `## main`。第二轮新增 16 个仓库，逐一核对主页与 `git ls-remote` 的 HEAD，全部相符。部分初探地址返回 `404`，未收录，三维装配相关工作通过搜索找到 `yunshengtian/Assemble-Them-All`。
- 第二轮 `git diff --check` 和 Node.js 内联断言通过。输出为 `8 K cards, excluded choices absent from recommendations` 和 `10 groups, 40 complete cards, 95 internal links, 96 distinct GitHub repos with HTTP 200 and matching git HEAD`。仓库校验使用两轮分别取得的结果，未重新请求首轮 80 个仓库。
- 第二轮原始版本为 097ad71。第二轮筛选后版本为 d934a85，检查结果为 7 pending, 11 excluded, 90 internal links OK, 87 distinct GitHub references。
- 第三轮开始时完整读取 `HANDOFF.md`、`AGENTS.md`、`README.md`、`IDEAS.md`，核对 `git status --short --branch` 为 `## main`、`git log -1 --oneline` 指向 d934a85。用 Node.js 内联脚本搜索公开 GitHub 仓库，读取主页简介及 README，核对 `git ls-remote https://github.com/<owner>/<repo>.git HEAD`。选入的 21 个新仓库全部相符，未重新联网检查旧仓库。初探 `JohnMulligan/Fountain` 返回 `404`，`unDefFtr/SyncWall` 主页返回 `200` 但未能取得可用 HEAD，两者均未采用。
- 第三轮 Node.js 内联检查通过。结果为 `10 new options, 7 previous options, 11 excluded, 40 original cards unchanged`、`10 complete L cards, 21 new GitHub repos with HTTP 200 and matching git HEAD, 108 distinct references`、`123 internal links OK, unique anchors, balanced details`。核对 K7 总路程与最快完成时间分别为 (5, 5) 和 (7, 4)，L2 偏差为 60 像素，L3 三人无可行二人互换但可三人换。检查脚本和上游网页内容未写入项目。
- 第三轮 `git diff --cached --check` 通过，暂存内容仅涉及上述四份 Markdown 文档。未安装或运行任何参考项目，未做真实用户访谈、性能实验、浏览器渲染验收或许可证审查。没有执行 push。

# 未完成事项与下一步第一条指令

1. 先读 `AGENTS.md`、`HANDOFF.md`、`README.md`、`ROUND3.md` 和 `IDEAS.md`，核对 `git status --short --branch`、`git log -1 --oneline`，然后以用户最新选题偏好为准。
2. 优先接收对第三轮 L1 至 L10 的反馈。前两轮七项也仍可选。11 个排除项继续生效。用户若还想发散，再找不同于这批的新场景，避免重复检索已完成的 21 个项目。
3. 待用户确认方向和下一阶段任务后，再围绕选定题目做系统需求调研与相关工作分析。区分公开材料、待验证假设和真实调研结果，不虚构样本、结论或新颖性。

# 关键约束与已排雷结论

- 只在 `/workspace` 操作，沿用 `AGENTS.md` 的范围、隐私、密钥和交接规则。禁止代推送、改写历史或创建远程仓库。
- “一级项目”目前按本科阶段可做原型、有计算机原理、有实际意义、可做对照实验来筛选。尚无学校正式评分标准、团队人数或工期。
- GitHub 项目是灵感入口。多智能体办公室、任务追踪和回放已有类似作品，部分链接仅提出设想。若选 A1，值得检验的是能否区分条款漏传与实现错误。首轮可用自制轨迹，避免真实会话记录、凭据和付费接口。
- 现阶段不需要报告或实现。未来选题涉及无障碍、环境或人群行为时，不能将模拟结果当作真实用户反馈或现场验证。
