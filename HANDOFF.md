# 当前总目标与验收标准

截至 2026-12-25 仍处于计科本科项目选题阶段。只找灵感和筛选，暂不立项开发、不写系统需求调研与相关工作分析报告。用户希望先查有趣有意义的项目的共性、创意与真实需求，再找具体 GitHub 参考。优先让人愿意主动玩、有实际收获、常接触、贴近 AI 时代的题。计科大学生做得出来，使用者可扩展到一般人，场景不限于学习、工作和校园。多智能体实时分工是例子，未定题。

用户明确排除首轮 A3、C4、D1、G4、H1、J1，第二轮 K2、K4、K5、K6、K8，第三轮 L3、L4、L5、L6、L7、L9、L10。第四轮试探时用户说“工作中查找信息、约时间、练习解释代码和聚餐分账等这类都不要，要的还是有趣好玩有意义的，但这种不行”。据此撤下整个效率工具草稿 M1 至 M6，包括群聊待办、截图检索、冰箱清单，后三个相近场景是助手基于反馈一并撤下的。不要把痛点理解成做日常事务助手。

# 已完成改动清单

- `README.md` 首屏换为第四轮 N1 散步捡来的小世界、N2 失联空间站、N3 三笔救画局。N2 是助手建议，三项均待用户反馈。下方保留 L1、L2、L8 及 K1、K3、K7、A1、B1、E1、F2。旧题只作备选，没有按最新标准重新确认。
- `ROUND4.md` 新增公开资料、筛选依据、三张新题卡，含现场选择、实际动机、AI 作用、原型范围、比较办法与 6 个 GitHub 仓库。N1 观察自然共同养岛，N2 用口语指挥两个视野受限的维修员合作解谜，N3 让 AI 在人类接画中制造意外。
- `ROUND3.md` 只留 L1 四格漫画剧组、L2 跨屏游鱼、L8 蚁群觅食和 7 个仓库。已排除的七项原文可查本地历史 fa078aa。 `IDEAS.md` 更新导航和筛选记录，首轮 40 张原卡不改。
- 先前版本 64507fe、097ad71、d934a85、fa078aa。本轮以 fa078aa 为基线，交接后用 git log 核实最新本地版本。

# 已运行验证与真实结果

- 读取 `AGENTS.md`、`HANDOFF.md`、`README.md`、`IDEAS.md`，核对 `git status --short --branch` 和 `git log -1 --oneline`。上一轮已核对第三轮 21 个 GitHub 入口，本轮沿用保留下来的 7 个，未重新请求老仓库。
- 用 Node.js 内联脚本查公开指南、案例、真实活动与 GitHub 简介、README，并运行 `git ls-remote https://github.com/<owner>/<repo>.git HEAD`。本次最终入选的 6 个仓库主页提交号与 Git HEAD 全部相符，另有 11 份外部公开资料读取成功。初探 iNaturalist 的 Seek 网页返回 `403 Just a moment...`，改用城市自然挑战赛和 Seek 仓库。其他探索遇到 `404`、`500`、`The operation was aborted due to timeout` 与 `fetch failed`，未作引用。先前草案另查过的资料不计入当前链接。
- 初次检查新表遇到 `AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal`，检查脚本只识别 A 至 M，改为 A 至 N 后通过。最终 Node.js 内联断言结果如下。未将脚本或上游正文写进项目。

    3 new, 10 pending from earlier rounds, 18 excluded, 40 archived cards unchanged
    118 internal links OK, 100 distinct GitHub references, 6 new matching git HEAD, 11 other sources HTTP 200

- `git diff --cached --check` 通过。未运行上游项目，未做真实访谈、目标用户使用频率调查、重玩或学习效果实验、浏览器渲染或许可证验收。没有执行 push。

# 未完成事项与下一步第一条指令

1. 完整读 `AGENTS.md`、`HANDOFF.md`、`README.md`、`ROUND4.md`、`ROUND3.md`、`IDEAS.md` 并核对 Git 状态。优先接收 N1、N2、N3 的反馈，旧题保留不等于认可。
2. 若继续发散，先定一个人会主动反复参与的玩法和真实动机，再核对公开证据与仓库。优先想朋友同玩、即时选择改变结果、现实生活探索、看得见的 AI 协作。每次给少量最不同的题，避开所有排除项。先前查过的资料无需重做。
3. 只有在用户明确选定题目和后续任务后再调研、写报告或做原型。

# 关键约束与已排雷结论

- 严格限于 /workspace，按 AGENTS.md 执行。只用公开资料和自制样例，不读取真实聊天、密钥、私人资料或其他项目。本地 main 提交，用户自行推送。禁止代推、改写历史、建远程仓库。
- 公开活动和现有产品能佐证动机或先例，不能证明新游戏能留住用户。N3 主要有互动先例，需求证据最弱。避免将提高效率当成有趣，避免把一个聊天框当作玩法。不要假定用户已同意任何新方向。
