---
title: "计科项目灵感库（历史归档）"
noindex: true
---

# 计科项目灵感库（历史归档）

> 本文记录选题阶段状态，其中“未授权开发”等描述仅适用于当时。当前实现与验收以 [项目首页](../../../README.md) 和 [验证记录](../../development/VALIDATION.md) 为准。

[统一场景卡可行性评估](../../product/FEASIBILITY.md) · [第十一轮发散记录](rounds/ROUND11.md) · [认可的双卡 AR 与三维纪念册](rounds/ROUND10.md) · [明信片与纸上动画](rounds/ROUND9.md) · [保留的光绘](rounds/ROUND8.md#s2) · [第七轮存档](rounds/ROUND7.md) · [第六轮选题](rounds/ROUND6.md) · [第五轮选题](INDEX.md#round5) · [筛选标准与取舍](rounds/ROUND5.md#criteria) · [第四轮存档](rounds/ROUND4.md) · [第三轮剩余三项](rounds/ROUND3.md) · [前两轮七项对比](INDEX.md#shortlist) · 首轮 40 张选题卡存档

**当前方向**　用户提出整合实物扫描、实时 AR 编辑、多卡互动、组合保存与卡片送礼；现已评估有条件可行，详见 FEASIBILITY.md。尚未授权开发，不再继续把相关模块作为互斥选题。

**第十轮反馈**　U1 双卡互动 AR、U3 三维纪念册获认可，继续加深技术与创意；U2 立体贺卡因太简单已明确撤下，不再推荐。尚未选定开发。

**第九轮反馈**　用户保留 T2 会动的明信片；T4 纸上小动画仅次级保留。T1 时间拼贴因太简单、T3 因投影仪要求已明确撤下，不再推荐。

**第八轮反馈**　用户保留 S2 光绘，明确撤下 S1 摄像头格斗、S3 视差小世界；这两项不再推荐。第七轮 R1 编织图已因上手门槛退出主推。

**筛选记录**　A3、C4、D1、G4、H1、J1 已排除。下文保留原始编号和来源，方便回查。第二轮已排除 K2、K4、K5、K6、K8，剩余 K1、K3、K7 见[前两轮七项对比](INDEX.md#shortlist)。第三轮已排除 L3、L4、L5、L6、L7、L9、L10，保留 L1、L2、L8。第四轮撤下效率工具。第五轮重新比较 13 个候选，N1、N2、N3 转入存档，主推 K7 的双视角设计和 P1、P2 两项新构想。

每道题先看一句演示，再看 GitHub 上能借鉴的部分。想继续了解时，展开卡片里的实验想法。**演示和实验都是构想**，没有把上游仓库的功能、性能或许可当作本项目的承诺。

**轻** 表示一个核心算法配自制样本就能讲清，**中** 涉及数个模块或一组对照实验，**难** 需要处理组合搜索、协议正确性或几何边界。难度按下方最小演示估计，和题目价值无关。

<a name="menu"></a>

## 按方向跳转

| 方向 | 选一个画面 |
| --- | --- |
| A · 智能体与协作 | [A1 谁把需求弄丢了？](#a1)　[A2 四个智能体一定更快吗？](#a2)　[A3 小镇里一条错误通知能走多远？](#a3)　[A4 引文法庭](#a4) |
| B · 软件工程与测试 | [B1 代码城市的隐形连廊](#b1)　[B2 找出让程序突然变慢的那一版](#b2)　[B3 百步失败能缩到几步？](#b3)　[B4 改一行到底要跑多少测试？](#b4) |
| C · 编译、体系结构与操作系统 | [C1 改一对括号，机器听懂了什么？](#c1)　[C2 流水线里丢掉的一个周期](#c2)　[C3 拔掉最后一根线，谁还活着？](#c3)　[C4 可以随时断电的文件系统](#c4) |
| D · 数据库、网络与分布式 | [D1 断网后，两块白板能拼回去吗？](#d1)　[D2 同一句查询，为何突然变慢？](#d2)　[D3 五台机器，谁有资格宣布成功？](#d3)　[D4 一个包在路上兜了几圈？](#d4) |
| E · 运筹、机器人与城市 | [E1 图书馆机器人在窄道相遇](#e1)　[E2 下课十分钟的路口](#e2)　[E3 食堂该不该排一条长队？](#e3)　[E4 社团排期里的最后一个空教室](#e4) |
| F · 图形学与创意计算 | [F1 一枚像素的证词](#f1)　[F2 每块地砖都对，为什么迷宫走不通？](#f2)　[F3 纸盒从平面折起来会撞哪儿？](#f3)　[F4 小球高速穿墙的那一帧](#f4) |
| G · 信息检索与数据质量 | [G1 古籍里不敢认的字](#g1)　[G2 模型没改，为什么今天开始猜错？](#g2)　[G3 错题能不能找到“思路相同”的搭档？](#g3)　[G4 信息茧房的回放按钮](#g4) |
| H · 无障碍与人机交互 | [H1 一颗按键说完一句话](#h1)　[H2 校园里的第 101 米](#h2)　[H3 课堂字幕该等多久再落笔？](#h3)　[H4 把看不清的课表修回来](#h4) |
| I · 环境与科学计算 | [I1 程序跑得更快就更省电吗？](#i1)　[I2 校园用水的夜间异常](#i2)　[I3 把清晨的鸟鸣画成一张钟](#i3)　[I4 被教学楼切碎的星空](#i4) |
| J · 数字档案与校园生活 | [J1 公告到底改了什么？](#j1)　[J2 十年后的网页还能打开吗？](#j2)　[J3 拼回一张被撕碎的海报](#j3)　[J4 一次压缩，字典反而比正文长](#j4) |

## A　智能体与协作

<a name="a1"></a>

### A1 · 谁把需求弄丢了？

**事件溯源、依赖图**　·　中

需求、开发、测试三个角色实时传任务卡。原本“满 100 元减 10 元”，恰好 100 元却没减。拖回时间轴，看“含等号”在哪次交接消失。

- [pixel-agents-hq/pixel-agents](https://github.com/pixel-agents-hq/pixel-agents)　观察角色怎样表达读写与等待
- [OpenBMB/ChatDev](https://github.com/OpenBMB/ChatDev)　看任务和角色如何编排
- [hit1001/multiagent-visibility-tool](https://github.com/hit1001/multiagent-visibility-tool)　看交接、调用与运行记录怎样关联

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　三名规则代理做一个优惠计算器。记录每次交接的条款编号和产物版本，支持实时播放、暂停、回退。
- **怎么比较**　用已知答案的合成轨迹，对照“标出报错前最后一次交接”和“查找首次缺失条款的交接”，统计定位正确率、误报数。
- **留意**　并行分支可能无需该条款，必须先声明交接范围。

</details>

<a name="a2"></a>

### A2 · 四个智能体一定更快吗？

**有向无环图、调度**　·　中

把同一组任务从单人改成流水线再改成并行，甘特图上多出来的时间可能全花在交接和返工。

- [FoundationAgents/MetaGPT](https://github.com/FoundationAgents/MetaGPT)　看软件团队如何划角色
- [langchain-ai/langgraph](https://github.com/langchain-ai/langgraph)　看有状态工作流和中断恢复

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　用固定工时模拟 12 个有依赖的任务，加入交接开销滑块，标明关键路径。
- **怎么比较**　串行、固定分工、空闲者领任务共用同一输入，比较总工期和空等占比，找出并行不再划算的区间。
- **留意**　模拟工时不能外推到真实模型的生产力。

</details>

<a name="a3"></a>

### A3 · 小镇里一条错误通知能走多远？

**多主体模拟、图传播**　·　中

操场临时关闭，学生在宿舍和社团传播消息。切换澄清渠道，看谁一直没收到更正。

- [joonspk-research/generative_agents](https://github.com/joonspk-research/generative_agents)　看虚拟居民和模拟回放
- [mesa/mesa](https://github.com/mesa/mesa)　看如何构造多主体实验

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　30 个虚拟居民、两张社交图、一条定时更正，用碰面概率和记忆时限控制转发。
- **怎么比较**　同一批随机种子下，对照全员广播与优先通知桥接节点，比较更正覆盖率、消息数和最慢群体。
- **留意**　合成网络只说明模型行为，不能评价真实学生。

</details>

<a name="a4"></a>

### A4 · 引文法庭

**证据检索、文本对齐**　·　中

把“所有课程都免考”拖到证据栏，检索员找到公告，反方圈出“仅限选修课”，裁判显示证据不足。

- [stanford-oval/storm](https://github.com/stanford-oval/storm)　看多视角提问和引文组织
- [weixijia/mas-office](https://github.com/weixijia/mas-office)　看角色分工与独立检查

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自写 30 段互有冲突的公告，给主张标注支持、反驳或未知。三种角色先用规则完成。
- **怎么比较**　将只取最相似段落与同时检索限定词、反例作比较，统计引文命中率和错误采信率。
- **留意**　相似不等于支持，必须允许弃答并展示原段。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## B　软件工程与测试

<a name="b1"></a>

### B1 · 代码城市的隐形连廊

**版本挖掘、图分析**　·　中

点开一座频繁装修的“楼”，看到两个没有导入关系的模块却总在同一提交中被改动。

- [acaudwell/Gource](https://github.com/acaudwell/Gource)　看版本历史动画
- [keito118/commit-city](https://github.com/keito118/commit-city)　看文件和目录怎样映射成楼和街区
- [adamtornhill/code-maat](https://github.com/adamtornhill/code-maat)　看共同变更分析
- [sverweij/dependency-cruiser](https://github.com/sverweij/dependency-cruiser)　看静态依赖规则与图

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　构造 50 次无作者信息的提交记录，目录是街区，文件是楼，同时展示静态依赖与共同变更。
- **怎么比较**　用前段历史预测后段改动会波及哪些文件，与仅按修改频次推荐比较前三名命中率。
- **留意**　批量格式化会制造假关联，需单列这类提交。

</details>

<a name="b2"></a>

### B2 · 找出让程序突然变慢的那一版

**性能分析、变点检测**　·　轻

拖动提交时间轴，同一算法的耗时忽然翻倍。加入一次偶发卡顿，看报警线会不会误判。

- [dandavison/chronologer](https://github.com/dandavison/chronologer)　看基准测试怎样沿提交历史展开

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　给自写排序程序制备多个版本，保存重复测量，也可先用带噪声的合成记录。
- **怎么比较**　对比单次阈值与多次中位数，测定位偏差、误报率和额外运行次数。
- **留意**　机器负载会扰动时间，固定输入并记录预热条件。

</details>

<a name="b3"></a>

### B3 · 百步失败能缩到几步？

**性质测试、反例缩减**　·　轻

一个自写撤销栈出错，屏幕逐段划掉无关操作，留下刚好触发同一错误的短序列。

- [HypothesisWorks/hypothesis](https://github.com/HypothesisWorks/hypothesis)　看性质驱动的输入生成与反例缩减

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　实现入栈、弹栈、撤销和一个已知缺陷，用参考栈判错，再尝试整块删除。
- **怎么比较**　与逐个删除比较判定次数、残留长度和同一断言复现率，小用例可穷举核对。
- **留意**　更短序列可能触发另一个错误，需固定断言和有效前置条件。

</details>

<a name="b4"></a>

### B4 · 改一行到底要跑多少测试？

**增量构建、传递闭包**　·　中

在课程项目依赖图里改一个公共函数，受影响的测试逐层亮起，旁边的构建队列同步缩短。

- [nrwl/nx](https://github.com/nrwl/nx)　看受影响任务与缓存
- [bazelbuild/bazel](https://github.com/bazelbuild/bazel)　看增量构建思路

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自写六模块小项目，维护文件到测试的依赖图，演示缓存命中、失效和一次漏依赖。
- **怎么比较**　以全量执行为参照，对比只跑直接邻居与传递依赖，测漏检数及节省的测试时间。
- **留意**　动态加载会漏边，未知依赖回退全量。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## C　编译、体系结构与操作系统

<a name="c1"></a>

### C1 · 改一对括号，机器听懂了什么？

**语法分析、解释器**　·　轻

将 2 + 3 × 4 改成 (2 + 3) × 4，语法树局部重排，栈机器先完成的运算从乘法变成加法。

- [danielace1/compiler-visualizer](https://github.com/danielace1/compiler-visualizer)　看编译各阶段的视图
- [tree-sitter/tree-sitter](https://github.com/tree-sitter/tree-sitter)　看增量语法分析

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　只支持整数、四则运算和括号，联动源码区间、语法树、栈指令。
- **怎么比较**　与独立参考求值器做差分测试，统计结果一致率和语法报错位置偏差。
- **留意**　事先约定整除、负数与除零语义。

</details>

<a name="c2"></a>

### C2 · 流水线里丢掉的一个周期

**计算机组成、数据冒险**　·　难

两行相邻指令争用寄存器。打开转发通路，看停顿气泡何时消失，何时仍需等待。

- [mortbopet/Ripes](https://github.com/mortbopet/Ripes)　看处理器可视化和汇编编辑
- [nand2tetris/web-ide](https://github.com/nand2tetris/web-ide)　看教学用计算机工具如何集成

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　限定五级流水线、少数算术与加载指令，逐周期提供寄存器快照。
- **怎么比较**　先与单周期参考机核对最终状态，再比较有无转发的周期数及每条指令平均周期。
- **留意**　先排除分支预测、缓存和异常，避免错误来源混杂。

</details>

<a name="c3"></a>

### C3 · 拔掉最后一根线，谁还活着？

**垃圾回收、可达性**　·　轻

两个对象互相引用，剪掉外部指针，引用计数仍为正。沿根节点扩散的标记光点却到不了它们。

- [Tushar1813/garbage-collector-simulator](https://github.com/Tushar1813/garbage-collector-simulator)　看交互式回收算法演示

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　可拖拽八个对象和两条根引用，单步运行引用计数和标记清扫。
- **怎么比较**　对照手标可达集，分别统计环形、树形、共享子图中的误回收、残留和访问边数。
- **留意**　教学模型忽略并发修改，回收期间暂停编辑。

</details>

<a name="c4"></a>

### C4 · 可以随时断电的文件系统

**预写日志、故障恢复**　·　中

文件改名写到一半按“断电”，重启后目录里有几个名字？切换日志开关重放同一个时刻。

- [prasenjit-27/fileRecoverySystemSimulation](https://github.com/prasenjit-27/fileRecoverySystemSimulation)　看日志、崩溃和恢复的交互模拟
- [cmu-db/bustub](https://github.com/cmu-db/bustub)　看教学数据库如何拆解存储系统

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　仅在内存中模拟块设备、两个目录项与一次改名。枚举写入边界并画出日志提交点。
- **怎么比较**　直接更新对照日志重做，逐个断点核对是否恰有一个名字指向原文件，并测额外写入量。
- **留意**　需写清单块写原子性和落盘顺序，绝不操作真实磁盘。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## D　数据库、网络与分布式

<a name="d1"></a>

### D1 · 断网后，两块白板能拼回去吗？

**冲突合并、分布式一致性**　·　中

两个窗口离线编辑同一张便利贴，一边改标题，一边改颜色。恢复连接并交换消息顺序，查看结果。

- [yjs/yjs](https://github.com/yjs/yjs)　看协作共享类型
- [automerge/automerge](https://github.com/automerge/automerge)　看离线并发修改和自动合并

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　两份本地副本，先做独立字段和并发追加，再开放同一字段冲突，展示版本来源。
- **怎么比较**　整张卡最后写入覆盖对照 CRDT 合并，打乱、重复投递后测收敛率和独立更新保留率。
- **留意**　两端相同不代表意图全保留，同字段冲突需独立标示。

</details>

<a name="d2"></a>

### D2 · 同一句查询，为何突然变慢？

**数据库索引、查询计划**　·　中

选“某一天的借阅”与“全学期借阅”，观察同一条 SQL 为什么会换一种扫描方式。

- [dalibo/pev2](https://github.com/dalibo/pev2)　看 PostgreSQL 执行计划的图形呈现

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　生成借阅表，调整日期分布和索引，联动执行计划节点、估计行数与实际行数。
- **怎么比较**　有无索引使用相同数据与查询，比较返回结果、读取页数、重复执行中位耗时和索引空间。
- **留意**　小表可能一直全表扫描，区分冷缓存和热缓存。

</details>

<a name="d3"></a>

### D3 · 五台机器，谁有资格宣布成功？

**Raft、离散事件模拟**　·　难

拖出一道分区，把原领导者留在少数侧。两边各收一条写入，重连后看哪些记录获准提交。

- [ongardie/raftscope](https://github.com/ongardie/raftscope)　看 Raft 动画入口
- [bbengfort/cloudscope](https://github.com/bbengfort/cloudscope)　看多副本消息和一致性模拟

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　五节点、固定成员、简化选举及日志复制，只模拟消息与超时，允许逐条投递。
- **怎么比较**　更换超时分布，统计重新选主时间、分票次数，检查同一日志位置无两条不同的已提交值。
- **留意**　测试只能发现反例，不能据此宣称证明了完整协议。

</details>

<a name="d4"></a>

### D4 · 一个包在路上兜了几圈？

**链路状态路由、事件队列**　·　中

虚拟校园网中断一条边，路由表陆续更新，跟随同一编号的数据包看绕路与丢弃。

- [manzolo/NetworkSimulator](https://github.com/manzolo/NetworkSimulator)　看逐跳报文动画
- [nsnam/ns-3-dev-git](https://github.com/nsnam/ns-3-dev-git)　看网络模拟器的组织

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　六个虚构路由器、带权连线、可调通告延迟，每跳递减生存时间。
- **怎么比较**　对比同步更新和延迟通告，在相同断边下测恢复最短路所需轮次、丢包数和额外跳数。
- **留意**　只做封闭图模拟，不连接或探测真实网络。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## E　运筹、机器人与城市

<a name="e1"></a>

### E1 · 图书馆机器人在窄道相遇

**多智能体寻路、时空搜索**　·　难

两台送书车面对面堵在单行书架间。多开一个避让格，动画标出谁先退让、总路程怎样变化。

- [StevenLyt/mapf-visualizer](https://github.com/StevenLyt/mapf-visualizer)　看多车轨迹如何播放
- [Jiaoyang-Li/CBSH2-RTC](https://github.com/Jiaoyang-Li/CBSH2-RTC)　看基于冲突搜索的求解思路

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　一个带侧袋的网格、两到四台车、统一时钟，允许等待，禁止同格占用与迎面交换。
- **怎么比较**　优先级规划与小规模联合搜索同图竞赛，比较冲突数、成功率、全部到达时间和搜索节点数。
- **留意**　死路可能根本无解，超时和证明无解分开统计。

</details>

<a name="e2"></a>

### E2 · 下课十分钟的路口

**交通微观模拟、信号控制**　·　中

拖长主路绿灯，车队消失了，另一侧过街的同学却排到了下一轮。

- [eclipse-sumo/sumo](https://github.com/eclipse-sumo/sumo)　看多种交通方式的模拟
- [a-b-street/abstreet](https://github.com/a-b-street/abstreet)　看道路方案对步行与骑行的影响

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　一个路口、两个方向、三组固定到达序列，先用车和行人两类队列。
- **怎么比较**　定时与按队长调度对照，分群统计第 95 百分位等待时间、最大等待和吞吐量。
- **留意**　防止只优化平均数，把行人最大等待列作约束。

</details>

<a name="e3"></a>

### E3 · 食堂该不该排一条长队？

**排队论、离散事件**　·　轻

午高峰三个窗口同时开张，其中一个突然变慢。切换单队与多队，看后来的人能否更早吃上饭。

- [tkralphs/PyQueueSim](https://github.com/tkralphs/PyQueueSim)　看多服务台排队动画

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　复用同一组到达时刻和每人服务量，支持单队、最短队和固定窗口偏好。
- **怎么比较**　比较等待时间中位数、长尾、被后来者超过的人次，以及不同窗口利用率。
- **留意**　指定每个窗口可提供的菜品，避免拿不可替代的窗口直接比较。

</details>

<a name="e4"></a>

### E4 · 社团排期里的最后一个空教室

**约束规划、公平分配**　·　中

活动室临时关闭，重新排期时只挪动必要的活动，并解释哪个限制让剩余需求无法满足。

- [google/or-tools](https://github.com/google/or-tools)　看组合优化工具
- [timefoldai/timefold-quickstarts](https://github.com/timefoldai/timefold-quickstarts)　看排班与任务分配样例

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　十个虚拟社团、三间教室、容量和时间冲突两类硬约束，允许保留未分配项。
- **怎么比较**　先到先得与约束求解对照，先比违规数，再比满足率、改动数和最差社团的满足率。
- **留意**　偏好权重会影响公平判断，展示权重敏感性。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## F　图形学与创意计算

<a name="f1"></a>

### F1 · 一枚像素的证词

**软件光栅化、深度缓冲**　·　中

点中屏幕上一枚像素，展开所有争夺它的三角形，逐步显示重心坐标、深度测试和最终颜色。

- [ssloy/tinyrenderer](https://github.com/ssloy/tinyrenderer)　看如何从零实现软件渲染

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自己写二维投影后的三角形填充，展示三个交叠面和逐像素记录。
- **怎么比较**　与画家算法对比，随机改变绘制顺序，对照解析深度数据算错误像素率与帧耗时。
- **留意**　先规定共边覆盖与等深规则，避免把舍入差异当缺陷。

</details>

<a name="f2"></a>

### F2 · 每块地砖都对，为什么迷宫走不通？

**约束传播、图连通性**　·　中

图块一格格拼成庭院，入口却被困住。高亮需要改动的几格，让出口重新可达。

- [mxgmn/WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse)　看样例约束下的图块生成

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　手绘六类通道图块，局部邻接规则生成小地图，广搜验通路，允许局部重排。
- **怎么比较**　只生成、失败重抽、局部修复使用同一批种子，比较可达率、违规邻接数、改动格数与耗时。
- **留意**　修复不能破坏邻接规则。仅在可穷举的小图上声明最少改动。

</details>

<a name="f3"></a>

### F3 · 纸盒从平面折起来会撞哪儿？

**计算几何、空间变换**　·　难

拖动折叠角，纸盒侧翼相撞的那一刻，两条折痕被标出，交换折叠顺序再试一次。

- [AmandaGhassaei/OrigamiSimulator](https://github.com/AmandaGhassaei/OrigamiSimulator)　看实时折纸交互
- [sebkur/live-cg](https://github.com/sebkur/live-cg)　看几何算法的逐步可视化

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　限定四块刚性面片和树形铰链，做矩阵变换、三角形相交和角度步进。
- **怎么比较**　对照人工构造的临界角，比较粗采样和自适应细分的首次相交误差、漏检率及计算量。
- **留意**　忽略纸厚与弹性，区分共边接触和真正穿插。

</details>

<a name="f4"></a>

### F4 · 小球高速穿墙的那一帧

**物理模拟、连续碰撞检测**　·　中

逐帧放慢一个弹球，球在相邻两帧都没碰到墙，却跑到了墙后。打开扫掠轨迹，找出首次接触点。

- [erincatto/box2d](https://github.com/erincatto/box2d)　看二维物理引擎处理连续碰撞

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　只实现匀速圆与静止竖直墙面的相交，调节速度、半径与时间步长。
- **怎么比较**　固定步长、细分步长和解析求交同场比较，测漏碰率、接触时间偏差与每帧计算量。
- **留意**　先限定单次碰撞，多次反弹会改变验证条件。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## G　信息检索与数据质量

<a name="g1"></a>

### G1 · 古籍里不敢认的字

**光学字符识别、主动校对**　·　中

页面按不确定程度点亮错字候选，校对员只有十次点击，如何挽回最多错误？

- [PaddlePaddle/PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR)　看文本识别和版面解析
- [OpenRefine/OpenRefine](https://github.com/OpenRefine/OpenRefine)　看批量校对与清洗交互

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　将自写短文渲染成双栏图，叠加模糊和污点，保留真值与识别框，做逐框校对。
- **怎么比较**　同样十次人工确认预算，随机抽样对照低置信优先，比较字符错误率下降和错序率。
- **留意**　识别置信度可能失准，自制样张不能代表真实古籍。

</details>

<a name="g2"></a>

### G2 · 模型没改，为什么今天开始猜错？

**数据漂移、在线统计**　·　中

给分类器逐渐换一批输入，再偷偷改变标签规则。观察哪种变化能在答案揭晓前发现。

- [evidentlyai/evidently](https://github.com/evidentlyai/evidently)　看模型与数据质量监控

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　生成二维点流，分别模拟输入平移、标签边界旋转与稳定对照，保留真实变化时刻。
- **怎么比较**　固定窗口对照滚动窗口，分场景测误报率、检测延迟和漏报率，另画延迟到达的准确率。
- **留意**　仅看输入分布无法保证识别标签关系变化。

</details>

<a name="g3"></a>

### G3 · 错题能不能找到“思路相同”的搭档？

**倒排索引、向量检索**　·　中

搜“最少换乘”，同屏给出含“换乘”的题和披着别的故事外衣的最短路题。

- [huggingface/sentence-transformers](https://github.com/huggingface/sentence-transformers)　看文本向量和重排
- [qdrant/qdrant](https://github.com/qdrant/qdrant)　看带过滤的向量检索

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自编六类算法、每类十道短题，标出解法及易混淆反例，先做关键词检索。
- **怎么比较**　关键词、语义向量和混合排序比较前三名相关比例、查询耗时和索引大小。
- **留意**　近似改写要整组划分，避免训练与评测重复。

</details>

<a name="g4"></a>

### G4 · 信息茧房的回放按钮

**推荐排序、多样性**　·　轻

两个偏好相同的虚拟读者分别点进不同文章，十轮后交换排序规则，观察兴趣分布能否恢复。

- [recommenders-team/recommenders](https://github.com/recommenders-team/recommenders)　看推荐算法与评测案例

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自编 60 条校园资讯与六个主题，设定固定点击概率，显示每轮曝光与主题占比。
- **怎么比较**　纯相似度与加入多样性惩罚的重排对照，画出点击率、主题覆盖和长尾曝光的取舍。
- **留意**　模拟点击只能解释设定的反馈回路，不能推断人的心理。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## H　无障碍与人机交互

<a name="h1"></a>

### H1 · 一颗按键说完一句话

**扫描输入、编码与交互**　·　中

只用空格键，依次选择“我”“想”“喝水”。切换扫描顺序，观察省下多少等待和误触恢复成本。

- [cboard-org/cboard](https://github.com/cboard-org/cboard)　看符号交流和开关扫描
- [OptiKey/OptiKey](https://github.com/OptiKey/OptiKey)　看替代输入法的选中反馈

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　12 张自绘词卡、行列扫描、撤销与固定短句集，允许调节按键延迟。
- **怎么比较**　固定顺序与词频分组分别测整句时间、按键数、误选后恢复步数和最慢词等待。
- **留意**　先用模拟延迟做可行性测试，不据此声称改善了特定人群的体验。

</details>

<a name="h2"></a>

### H2 · 校园里的第 101 米

**多目标路径规划、地图数据**　·　中

最短路线只有 100 米，却在最后一级台阶中断。切换“避台阶”和“电梯停运”，找出绕行原因。

- [OpenSidewalks/OpenSidewalks-Schema](https://github.com/OpenSidewalks/OpenSidewalks-Schema)　看人行道节点和路缘建模
- [AccessMap/accessmap](https://github.com/AccessMap/accessmap)　看步行路线应用的组织

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　虚构校园路网，给边标注坡度、台阶和未知状态，展示可达、待核验、不可达。
- **怎么比较**　与按距离最短对照，统计违反硬约束的路线数、绕行比例和未知边使用率。
- **留意**　未知不能当作无障碍，未经现场核实不得用于实际导航。

</details>

<a name="h3"></a>

### H3 · 课堂字幕该等多久再落笔？

**流式识别、序列对齐**　·　中

同一段自写讲解，一栏字幕每有新字就改写，另一栏延迟确认。看哪边更稳、哪边更快。

- [alphacep/vosk-api](https://github.com/alphacep/vosk-api)　看离线识别接口
- [ggml-org/whisper.cpp](https://github.com/ggml-org/whisper.cpp)　看本地语音模型推理

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　先用手写的逐帧识别候选，按共同前缀锁定稳定文字，进阶才接离线识别。
- **怎么比较**　即时输出与连续多帧一致再确认对照，统计首字延迟、每百字回改次数和最终字符错误率。
- **留意**　固定字幕的错字必须可改，模拟候选不能评价实际听写能力。

</details>

<a name="h4"></a>

### H4 · 把看不清的课表修回来

**色彩空间、约束优化**　·　轻

锁住校色，把课表切到灰度，找出靠颜色才能分辨的冲突课，再自动补上文字和纹理。

- [dequelabs/axe-core](https://github.com/dequelabs/axe-core)　看网页无障碍自动检查
- [gka/chroma.js](https://github.com/gka/chroma.js)　看色彩变换和插值

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自制八种课程标签，计算文字背景对比度，在有限色板中搜索更接近原色的方案。
- **怎么比较**　与统一加深颜色比较，测达标文本比例、改色距离和移除颜色后仍可区分的类别数。
- **留意**　自动检查覆盖有限，不能代替键盘、读屏和真实使用测试。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## I　环境与科学计算

<a name="i1"></a>

### I1 · 程序跑得更快就更省电吗？

**性能工程、能耗估算**　·　中

两个版本跑完同一批任务，耗时条变短，估算能耗却可能增加。改变批大小再看曲线。

- [mlco2/codecarbon](https://github.com/mlco2/codecarbon)　看本地计算能耗与排放估算

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　先用一组标明为模拟的时间与功率曲线做积分，扣除空闲基线，再设计同机重复实验。
- **怎么比较**　在输出正确性一致时，比较逐项与批处理的单位任务能耗、耗时和波动范围。
- **留意**　区分功率、能量和碳排估计，缺少测量权限时只报告模拟结果。

</details>

<a name="i2"></a>

### I2 · 校园用水的夜间异常

**时间序列、异常检测**　·　中

合成宿舍楼夜间用水曲线上叠加持续小流量和一次突发用水，比较报警器如何反应。

- [USEPA/WNTR](https://github.com/USEPA/WNTR)　看虚拟供水管网建模
- [OpenWaterAnalytics/EPANET](https://github.com/OpenWaterAnalytics/EPANET)　看水力模拟工具

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　用虚拟管网生成一周的分时记录，标出异常开始和结束，只分析聚合曲线。
- **怎么比较**　固定阈值与按时段拟合的基线对照，统计每日误报、异常检出率和告警延迟。
- **留意**　模拟数据只用于课堂，不能直接解释真实设施状况。

</details>

<a name="i3"></a>

### I3 · 把清晨的鸟鸣画成一张钟

**声谱图、声音事件检测**　·　中

拖动日出时间轴，点开某段亮纹，看检测器把连着的三声当成一次还是三次。

- [birdnet-team/BirdNET-Analyzer](https://github.com/birdnet-team/BirdNET-Analyzer)　看自然声音分析流程
- [librosa/librosa](https://github.com/librosa/librosa)　看音频特征提取

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　合成短促扫频信号和背景噪声，给每次事件标注起止，绘制声谱图与小时热图。
- **怎么比较**　能量阈值与频段匹配对照，在多个信噪比下测事件精确率、召回率和起始时间偏差。
- **留意**　合成鸣叫只能验证检测流程，真实物种识别另需授权标注数据。

</details>

<a name="i4"></a>

### I4 · 被教学楼切碎的星空

**天文坐标变换、区间合并**　·　中

拖动虚构观测点，建筑轮廓挡住星轨。把望远镜挪到操场，下一段连续可见时间有多长？

- [stellarium/stellarium](https://github.com/stellarium/stellarium)　看星空随时间渲染
- [astropy/astropy](https://github.com/astropy/astropy)　看天文坐标计算工具

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　给定日期、虚构经纬度、三颗目标星和方位遮挡角，计算可见时间窗。
- **怎么比较**　平坦地平线与遮挡模型对照，用高频采样作参照，比较误报可见分钟数和窗口边界误差。
- **留意**　先忽略天气与大气折射，明确时区和角度单位。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)

## J　数字档案与校园生活

<a name="j1"></a>

### J1 · 公告到底改了什么？

**文档树差分、版本追踪**　·　轻

同一公告页换了横幅又改了报名截止日。拖动前后版本，让真正影响报名的那一行浮出来。

- [dgtlmoon/changedetection.io](https://github.com/dgtlmoon/changedetection.io)　看页面变更检测
- [webrecorder/replayweb.page](https://github.com/webrecorder/replayweb.page)　看归档内容的浏览器回放

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　自制 20 对本地 HTML 快照，混入导航、时间戳、段落移动和日期修改，记录变更证据。
- **怎么比较**　逐行文本对照结构化正文差分，以手标变更为准，测有效提醒精确率、截止日期召回率和噪声数。
- **留意**　不访问真实站点，模板变化时保留原文对照与不确定状态。

</details>

<a name="j2"></a>

### J2 · 十年后的网页还能打开吗？

**资源依赖、数字保存**　·　中

让一份自制社团展览页离线，依次抽掉样式、图片和字体，看哪批资源最值得先保存。

- [ArchiveBox/ArchiveBox](https://github.com/ArchiveBox/ArchiveBox)　看网页归档格式
- [webrecorder/replayweb.page](https://github.com/webrecorder/replayweb.page)　看离线回放设计

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　构造五页静态展览和资源引用图，设定存储上限，模拟本地打包与回放。
- **怎么比较**　按文件大小、引用次数和加权覆盖率选择，比较同等空间下的完整页面数与缺失资源数。
- **留意**　只有自制静态资源，脚本生成内容与外部请求另列边界。

</details>

<a name="j3"></a>

### J3 · 拼回一张被撕碎的海报

**图像匹配、全局优化**　·　难

把自绘海报切成十几块并打乱，算法逐边试拼。重复纹理让前两块恰好拼错，整张图怎么纠偏？

- [biswajitsc/jigsaw-solver](https://github.com/biswajitsc/jigsaw-solver)　看方形碎片的重建问题
- [nemanja-m/gaps](https://github.com/nemanja-m/gaps)　看如何用遗传算法搜索全局排列

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　固定朝向、等大矩形片，从边缘色差构造代价矩阵，先求局部最优再做交换优化。
- **怎么比较**　贪心与局部交换比较邻接正确率、完整复原率和耗时，按纯色与复杂纹理分组。
- **留意**　真实撕裂边缘和旋转不在首版范围，保留多个同分解。

</details>

<a name="j4"></a>

### J4 · 一次压缩，字典反而比正文长

**前缀编码、信息表示**　·　轻

拖动文本长度，观察频率树生长，显示哪一刻省下的正文位数终于抵消了码表开销。

- [Janat-Yasser/sysplay](https://github.com/Janat-Yasser/sysplay)　看交互式 Huffman 编码
- [3b1b/manim](https://github.com/3b1b/manim)　看算法步骤怎样编排成解释动画

<details>
<summary>最小演示、对照实验与难点</summary>

- **先做什么**　把自写短文转成字节，画出合并树，序列化码表和数据，再现场解码还原。
- **怎么比较**　与原始字节和定长编码比较含头部的总大小、盈亏平衡点和逐字节还原结果。
- **留意**　必须计入填充和长度字段，单一符号与空输入单独测。

</details>

[回到目录](#menu) · [看快速推荐](INDEX.md)
