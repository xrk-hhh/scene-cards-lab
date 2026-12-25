# 计科项目选题 · 第二轮

**第二轮剩余 3 项，首轮剩余 4 项**　·　[查看首轮灵感库](IDEAS.md#menu)　·　两轮共参考 96 个公开 GitHub 仓库

这轮继续跨领域找，重点看能否实时呈现分工和成果、能否让观众动手改变结果，以及谁在什么场合会用。下面的角色可以是独立智能体，也可以是各自负责一项工作的算法模块。仓库链接用于找灵感，演示均为设想。

## 第二轮待确认的三个方向

| 选题 | 谁会用 | 现场做一件事，看系统怎么反应 |
| --- | --- | --- |
| [K1 从草图到可操作的软件](#k1) | 课程开发小组、原型设计者 | 现场改一条订票规则，看界面、数据和测试三个角色并行更新，最后由观众操作成品。 |
| [K3 机器人比赛自动导播](#k3) | 机器人社团、校园赛事直播组 | 切换“追球”和“看配合”，同一次进球分别得到近景回放和战术全景。 |
| [K7 无人机灯光秀虚拟编舞](#k7) | 校庆创意组、数字媒体学生 | 画下两幅图案，调短转场时间，看光点重新配对、避让，或指出哪段时间不够。 |

三项都还在讨论中。K1 看开发团队怎样交付一个能操作的软件，K3 看导播怎样选择镜头，K7 看大量光点怎样协调转场。

## 每个点子的第一场演示

<a name="k1"></a>

### K1　给协作动画加一个能用的成品

在画布摆放场次、座位、确认三个组件。界面角色生成页面，数据角色维护座位，测试角色实际点击。把“每人可选两座”改成“只选一座”后，观察旧页面、数据校验和测试预期谁先失配。点击红灯可以跳到出错的操作，修好后直接在预览区试订。

先限定一种订票模板和一组预制组件。用两次规则变更检查每个角色是否同步更新，明确区分真实执行的测试与模拟的角色状态。

参考 [ChatDev](https://github.com/OpenBMB/ChatDev) 的角色编排、[Penpot](https://github.com/penpot/penpot) 的设计协作与 [Playwright](https://github.com/microsoft/playwright) 的页面操作。

<a name="k3"></a>

### K3　同一场比赛，两种讲法

用机器人足球的合成坐标流驱动虚拟比赛。一个模块发现射门、抢断和空位，一个模块挑选镜头，另一个回找进球前的关键传球。观众可以倒回五秒，改选另一个机位，比较能否看清无球跑动。

先做全景和跟球两台虚拟机位。用手标事件检查关键动作覆盖率，以及画面是否频繁跳切。

参考 [RoboCup 模拟服务](https://github.com/rcsoccersim/rcssserver)、[比赛监视器](https://github.com/rcsoccersim/rcssmonitor) 和 [OBS WebSocket](https://github.com/obsproject/obs-websocket) 的控制接口。

<a name="k7"></a>

### K7　光点从星星变成校庆数字

让 64 个虚拟光点从一幅自绘图案过渡到另一幅。分配模块决定每个点去哪里，轨迹模块安排先后，检查模块把距离过近的时段标红。缩短转场时间后，观众能看到哪里需要错峰，哪里应当换目标。

首版只做屏幕仿真。对比最近点贪心配对和整体匹配，分别统计总移动距离、最慢到达时间和过近次数。配对距离最短也可能出现轨迹交叉。

参考 [Skybrush Studio](https://github.com/skybrush-io/studio-blender) 的表演设计与 [drone-show](https://github.com/Zhangpengju0532/drone-show) 的浏览器模拟。

## 首轮仍待确认的四个方向

上次展示的十个题目中，下面四个尚未表态。其余六个已移出推荐，原卡保留在资料库供查阅。

| 如果你喜欢 | 现场发生什么 | 最值得追问的地方 |
| --- | --- | --- |
| **[A1 多智能体协作回放](IDEAS.md#a1)** | 测试员打回订单，倒放任务卡，找到“满 100 元”丢失等号的那次交接 | 如何区分条款漏传、实现写错、测试样例写错？ |
| **[B1 代码城市](IDEAS.md#b1)** | 仓库按提交长成一座城，两栋远隔数条街的楼却总在一起翻修 | 共同变更能否比静态依赖更早提示下一次改动？ |
| **[E1 图书馆送书机器人](IDEAS.md#e1)** | 两车在狭道对峙，现场加一个避让格，看哪台车主动后退 | 多走一步能不能让所有车更早到达？ |
| **[F2 会修自己的迷宫](IDEAS.md#f2)** | 随机生成的庭院每块砖都合规，入口却被关死，局部重排打通出口 | 能否少改几块砖，同时保住图案规则？ |

## 多智能体可以演什么

下面是五条可单独选的路线。每条只需要一个能被观众看懂的问题。第一版都可以用自制任务和规则代理，把模拟状态标清楚。

### 1　看分工 · 一张工单经过哪些人

从 [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents)、[Claude Office](https://github.com/W17ant/Claude-Office) 和 [Agent Virtual Office](https://github.com/KbWen/agent-virtual-office) 看角色怎样表达工作和等待。把镜头跟随对象换成工单，经过需求、实现和测试时，每一站都留下可点开的产物版本。切换[串行与并行](IDEAS.md#a2)，看等人的时间去了哪里。

### 2　看证据 · 找出丢失的一条需求

[ChatDev](https://github.com/OpenBMB/ChatDev) 提供工作流灵感，[Agent Handoff Visualizer](https://github.com/zizhao-hu/multi-agent-tracer) 的 README 提出了交接差异回放设想，[Langfuse](https://github.com/langfuse/langfuse) 可用来了解追踪与评估。把它们联想到 [A1](IDEAS.md#a1) 时，可以这样演示。

1. 屏幕左侧写着“满 100 元减 10 元”，右侧三个角色实时传递条款卡，金额 99、100、101 三个测试依次亮灯。
2. 只有中间一盏变红。观众先投票猜失败原因，再倒放，检查开发拿到的条款及版本。
3. 换一条外观相同的失败轨迹，这次条款完整，错误来自实现。系统应当明确显示“未发现漏传”，避免把最后报错的测试员当成责任人。
4. 加入交接确认，再跑同一批模拟任务。比较少了多少次返工，又多花了多少等待时间。

### 3　看代码 · 让软件团队在一座城里开发

[Age of Agents](https://github.com/agentsmill/age-of-agents) 把会话活动变成居民行动，[Agent Work Visualizer](https://github.com/derekdshaw/agent-work-visualizer) 展示调用图、代码变化与回放。将它们和 [B1](IDEAS.md#b1) 结合，智能体经过的建筑代表自己修改的模块。两个团队都在改同一座桥时，试着预测哪些测试应该先跑。

### 4　看故障 · 谁在等谁

从 [Agent Trace](https://github.com/Apageoflove/agent-trace) 的循环诊断和 [MAST](https://github.com/multi-agent-systems-failure-taxonomy/MAST) 的失败分类找场景。让两个角色互等对方交付，看等待图如何闭环。再放一次正常的三轮评审，检验系统会不会把正常返工也报成死锁。

### 5　看判断 · 人和系统一起找错

[Culprit](https://github.com/ianlyoo/culprit) 关注失败发生在哪个角色、哪一步。借这个问题做一道“遮住后半段”的调试挑战，观众只能选择展开三条交接记录。把猜测与预先埋入的缺陷对照，再看[自动缩减后的线索](IDEAS.md#b3)能否帮助判断。证据不够时允许选“无法判定”。

## 换个组合，还能长出这些题

| 组合 | 新点子 | 一次可观察的变化 |
| --- | --- | --- |
| [E1](IDEAS.md#e1) × [H2](IDEAS.md#h2) | **电梯停运时的校园** | 在虚构地图关掉一部电梯，模拟多人争用另一部电梯，看看各自走最短路和错峰通行各会让多少人迟到。 |
| [F2](IDEAS.md#f2) × [H2](IDEAS.md#h2) | **生成一座人人可达的展馆** | 让观众摆放展厅，生成器对每次改动给出无台阶路线或一处必要调整。 |
| [G2](IDEAS.md#g2) × [I3](IDEAS.md#i3) | **声景里的季节错觉** | 鸣叫数量没变，背景噪声变了。把“识别变差”和“声音真的减少”分开呈现。 |
| [B4](IDEAS.md#b4) × [I1](IDEAS.md#i1) | **有电量预算的持续集成** | 面对同样的代码改动和能耗预算，让调度器在测试覆盖与等待时间之间作选择。 |

## 怎么缩到两三个候选

- **想接触真实使用场景**　可以向课程开发小组了解 [K1 原型迭代](#k1)，向机器人社团了解 [K3 赛事导播](#k3)，向校庆创意组了解 [K7 灯光秀预演](#k7)。
- **想钻计算机基础**　先看 [C2 流水线](IDEAS.md#c2)、[D3 Raft](IDEAS.md#d3)、[F1 光栅化](IDEAS.md#f1)。都能把抽象概念变成可单步核对的状态。
- **想跨专业**　先看 [F3 折纸碰撞](IDEAS.md#f3)、[I4 建筑遮挡星空](IDEAS.md#i4)、[J3 海报复原](IDEAS.md#j3)。都能从自制输入起步。

筛选时先留一个最想演示的、一个最想研究的、一个最能找到使用者的。确认方向后再决定是否合并。

---

**资料范围**　两轮用 GitHub 公开仓库搜索和项目主页找灵感，检索词包括 `multi-agent visualization office`、`multi agent trace debugging visualization`、`software city visualization git`、`multi agent path finding visualization`、`interactive compiler visualization`、`drone light show simulation`、`robot soccer simulation 2d`、`assembly disassembly planning` 等。已核对入选仓库主页和 Git 默认分支指向。仓库介绍来自公开简介或 README，未安装运行，未评定许可证兼容性。以上选题、组合和实验均为待验证的设想。
