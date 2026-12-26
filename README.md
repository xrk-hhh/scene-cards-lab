# 拾景 · Scene Cards Lab

扫描物件、编辑组合、双卡 AR 互动和可带走的总场景卡。当前已完成一个可运行的浏览器技术初版：桌面编辑、共享物理模拟、自制卡片、GLB 导入、总卡快照与内容包恢复。真实实物重建、手机 AR 定位和远程送礼仍待验收。

## 立即运行

```powershell
npm ci
npm run dev
```

打开终端中的 localhost 地址。点击“将连接点对齐”→“连接两座小岛”→“释放小球”，再试着解除连接或模拟遮挡。编辑完成后点击“制作总卡”，填写寄语并“导出总卡内容包”，在另一浏览器导入 JSON 即可恢复场景及内嵌 GLB。

```powershell
npm test
npm run build
npm run preview
```

14 项核心测试已通过；生产构建与桌面浏览器导入恢复已验证。AR 入口和本地编译目标已接通，真机效果与 30 FPS 目标尚未测量。摄像头要求 localhost 或可信 HTTPS。

从工作室“整理我的拍摄照片”打开本地素材页：预览、分组、剔除重复或损坏文件，导出保留原图的 ZIP 后交给 COLMAP / Meshroom。此页不执行照片重建。

新增纸艺微缩场景、午后/暮色光照、直接选取与变换、物件高度和移除撤销。手机通过“卡片素材 / 场景预览 / 编辑布局”切换完整工作区；寄语与氛围随总卡内容包恢复。

## 项目导航

| 内容 | 路径 |
| --- | --- |
| 完整文档分类 | [文档总索引](docs/README.md) |
| 可运行应用 | [apps/studio](apps/studio) |
| 运行、打印和 AR 指南 | [RUN.md](docs/development/RUN.md) |
| 目标效果与阶段计划 | [PLAN.md](docs/product/PLAN.md) |
| GitHub / 论文 / 官方资料及复用决策 | [REUSE.md](docs/research/REUSE.md) |
| 实际测试与未验收项 | [VALIDATION.md](docs/development/VALIDATION.md) |
| 场景包协议 | [DATA.md](docs/development/DATA.md) |
| 第三方与素材来源 | [THIRD-PARTY.md](docs/development/THIRD-PARTY.md) |
| 开发工具、技能与 MCP | [TOOLING.md](docs/development/TOOLING.md) |
| 上一阶段可行性评估 | [FEASIBILITY.md](docs/product/FEASIBILITY.md) |
| 下一会话交接 | [HANDOFF.md](HANDOFF.md) |

初版复用 MindAR、Three.js、Rapier、Vite，自行实现跨卡坐标、跟踪状态、连接约束与场景协议。扫描模型通过外部摄影测量生成后导入，不把合成样例当实物扫描。一次使用 A/B 或总卡 C，未实现任意数量卡片、多手机共享或通用语义交互。

GitHub：[xrk-hhh/scene-cards-lab](https://github.com/xrk-hhh/scene-cards-lab)（公开仓库）。原始检索缓存、构建目录、截图与本地内容包均忽略。

在线文档：[拾景 Docs7](https://xrk-hhh-scene-cards-lab.docs7.io)。历史选题与原始编号已移入 [归档](docs/archive/ideation/INDEX.md)，不再与当前产品说明混排。
