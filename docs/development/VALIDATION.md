---
title: "初版验证记录"
---

# 初版验证记录

本记录区分程序验证、桌面浏览器操作和仍需真实设备的实验。应用为技术初版，不是完成真实扫描与手机送礼试用的产品。

## 文档整理验证

文档分为 product / research / development / archive，入口为 [文档总索引](../README.md)。旧选题、轮次、K7 素材和旧交接已移动，分析内容与原编号保留；重复的状态快照只留归档，不作为当前事实来源。

`python scripts/check_links.py` 对全部 Markdown/MDX 的本地路径和锚点检查通过，数量以脚本当次输出为准。另检查历史轮次正文在忽略链接迁移和归档注记后保持一致，K7 原几何与图像内容未变，Docs7 导航引用的 MDX 页面全部存在。

`context7.json` 将当前检索范围限定在 docs 并排除 docs/archive。首次 Docs7 构建 succeeded，四个公开页面及 llms.txt 均返回 200；后续分类提交对应的部署结果以 [接入状态](CONTEXT7.md) 为准。

## 自动检查

`npm run format:check` 通过，自有 HTML/CSS/JS 与测试经 Prettier 3.10.3 格式化；第三方原分发和自制生成资产被格式化排除。Git 暂存副本的 MindAR 字节哈希与 manifest 全部一致。

`npm test`：13 项测试通过，0 失败（原11项与下述拍摄素材2项）。

1. 同一相机变换下的相对位置不变，图像 Y 映射为地面负 Z。
2. 图像法线转角映射为应用 yaw。
3. 连接同时要求距离、朝向、高度和无平台重叠。
4. 总卡发布深复制，JSON 往返保存实例身份、变换、连接与版本，不污染草稿。
5. 拒绝未知协议、重复实例、无效资产引用、NaN、非法参考原点与不一致连接。
6. 自包含 GLB 往返，拒绝外部纹理、必需解码扩展和错误长度。
7. 跟踪丢失冻结、恢复限速及稳定驻留。
8. 同样的初始世界，运行 720 × 1/120 秒，未连接时小球不能落上 B，连接桥后可以落上 B。实际运行 Rapier，不以预定动画代替。

9. 旧 v1 内容包缺省 presentation 时补 day 与空寄语，输入对象不被修改。
10. 寄语、氛围随总卡独立快照往返，不被后续草稿修改污染。
11. 拒绝非法氛围、非文本和超长寄语。

`npm run build` 已通过。Vite 的大分块警告仍存在：Rapier compat 内嵌 WASM 的主块压缩后约 1 MB，跟踪器按需加载。没有通过调高阈值隐藏警告。Rapier 初始化产生内部废弃参数警告，测试和模拟正常；本轮未改第三方 WASM 包。

`python -m py_compile` 对 Context7 / 下载 / 卡图生成 / 目标保存脚本通过。自制 GLB 生成脚本实际运行成功，896 字节。

## 视觉版本浏览器验证

以下使用本次生产构建及 agent-browser 0.39.1 / Chromium，桌面会话没有手机摄像头输入。先前截图仍留本地，本节结果覆盖最新视觉版本。

| 流程 | 实际结果 |
| --- | --- |
| 视觉与光照 | 纸艺卡、屋顶/窗框、帆船、围栏花草、水纹；午后与暮色同时改变页面和 3D 光照；截图已查看 |
| 直接编辑 | 鼠标实际拖动小屋，x 从 -2.5 cm 到 0.8 cm，属性同步；W/E/R/Escape 切换工具；运行/AR 锁定 gizmo |
| 移除 / 撤销 | 实例 4→3→4；保留原实例身份与参数 |
| 对齐 / 连接 / 释放 | B=[0.215,0,0]；bridge=true、crossed=true，读取时 elapsed=0.7500000391 s；真实 Rapier 求解 |
| 遮挡模拟 | ready=false，elapsed=0.3083333494 s；间隔后再次读取相同；取消后 elapsed 继续且 crossed=true。这不是实拍遮挡证明 |
| 公开 GLB | 按钮载入本地 Avocado，assets=1、instances=5，初始位置 [0.055,0.0263681365,0.028]，原材质可见且与小屋分开；并非实拍扫描 |
| 草稿 | 保存、刷新后仍有 1 资产、5 实例、bridge=true 和原寄语 |
| 总卡快照 | 收件人小林、署名阿青、寄语“把这阵晚风送给你。”、dusk，制作总卡并导出；后续修改草稿再恢复快照，原寄语保留 |
| 独立接收 | 新会话导入带模型包，恢复 combined、资产及氛围；寄语 readonly=true、导出按钮 display=none；进入场景正常 |
| 手机布局 | 320 / 375 / 768 / 1024 / 1440 px，scrollWidth 与视口一致；320/375 三个工作区切换后导入与属性入口可达，隐藏画布不使用 0 尺寸投影 |
| 缩放等效重排 | 720×500 CSS 视口（1440×1000 的 200% 缩放等效范围）无横向溢出；不是系统真实浏览器缩放/手机实测 |
| 动效 | 默认关闭；开启后系统 reduced-motion 立即停止，系统偏好有效时点击也不能开启 |
| 键盘与弹窗 | Tab 可到寄语字段，Escape 关闭并将焦点还给制作总卡；320 px 长收件人/署名不横向溢出；未测 NVDA |
| AR 权限拒绝 | 实际加载本次 AR 分块，权限失败有提示，按钮恢复、桌面可继续；未处理异常列表空；不是相机跟踪成功 |
| 图案编译 | 浏览器实际重新编译 3 目标，progress=100，1,293,708 字节；保持原识别图及顺序 |

## 打印与无障碍

`cards.html` 提供 C / A+B / 全套选择。用 `scripts/print_cards.mjs` 对自有浏览器的 CDP 显式设置 `preferCSSPageSize: true`、`scale: 1`，生成 `output/pdf/scene-card-{C,sources,all}.pdf`。PyMuPDF 重新打开确认 1 / 2 / 3 页，每页约 209.89×297.01 mm（Chromium 量化的 A4）；打印媒体 DOM 的图案为 119.997×149.998 mm。每页已渲染 PNG 目视检查，中文标题、寄语、署名可见，文字在图案外，无额外灰底。物理打印仍需关闭驱动缩放并用尺测量。

agent-browser 的简化 pdf 命令默认 Letter，首次发现后改用官方 CDP 参数重验；不将旧 Letter 输出作为 A4 证据。验证脚本只连接显式提供的 loopback CDP，不自动发现其他浏览器。

axe 4.12.1 在主题过渡稳定后：day/dusk 均 0 violations、44 passes、1 类 incomplete（canvas 覆层背景无法自动判定）；打印页 0 violations、38 passes、1 incomplete；编译页 0 violations、34 passes、1 incomplete。检查前后均目视查看截图。没有做完整屏幕阅读器验收，不声称完整 WCAG 合规。

本地证据在忽略的 `artifacts/browser/` 与 `output/pdf/`，例如 aesthetic-delivery-day.png、aesthetic-delivery-dusk.png、aesthetic-mobile-final.png、aesthetic-*-a11y-final.json、print-measurements.json。它们是桌面模拟，不是 AR 实拍，不随源代码自动公开。生产构建后使用新会话或刷新页面，避免旧分块哈希；少数旧浏览器会话发生 CDP 超时，关闭本任务会话后重新验证成功。

Rapier 仍有内部初始化废弃提示，MindAR 仍有旧 outputEncoding 提示；未修改第三方分发来隐藏。主块 gzip 约 1,010.79 kB，Vite 大块警告保留，没有目标手机性能证据。

## 拍摄素材与依赖补丁验证

新增2项测试：使用真实 fflate ZIP 往返验证同名原图不覆盖、安全编号路径、中文元数据与分组映射；验证格式/数量/字节限制、无效分组、取消前/中途不修改原图。并非复制实现断言或摄影测量测试。

浏览器使用本地生成的四张标记为 SYNTHETIC QA FIXTURE 的 JPEG，不是实物照片。7个输入中4张正常、1个同内容重复、1个损坏、1个不支持HEIC：4张加入、3项原因正确；人工改分组、放大与Escape焦点恢复、移除及焦点落回剩余照片通过。导出最终是“整理→明确下载链接”，修改后旧链接撤下。

实际浏览器下载 `scene-cards-capture.zip`（97,265 bytes的两图验证包），Python ZipFile重新打开核对中文物件名、人工分组、所有原图字节及SHA-256完全一致。自动化工具默认下载曾返回 canceled；通过官方 Browser.setDownloadBehavior 对本任务浏览器上下文显式指定本地目录后，收到 completed/filePath并读取文件成功。没有把页面“发起下载”提示当作成功证据。

320 / 375 / 768 / 1440 px未见横向溢出，手机拍摄路线默认折叠，Enter可展开；所有入口仍可达。axe4.12.1：320为0 violations / 46 passes / 0 incomplete，1440为0 / 46 / 1（视具体提示与canvas判定）；未测NVDA。首轮发现路线说明对比度4.1后已加深并复验。最终截图 capture-contact-sheet-final.png、capture-mobile-final.png 在忽略的artifacts/browser，不代表实拍成果。

Vite修补至6.4.6，fflate固定0.8.4；安装审计从已披露的1 critical变为0漏洞。本次生产构建通过，工作室原生连接/释放回归 bridge=true、crossed=true，elapsed=.7250000378；主块gzip约1,010.15kB的大块警告仍存在。采集模块JS gzip约4.8kB，ZIP库gzip约2.64kB且按需载入，没有把物理和跟踪包加到拍摄页。

## Android 验收准备

用户选定Android + Chrome。已阅读Chrome官方USB转发并通过Context7核对AOSP adb reverse语法，RUN列出5173/4173与调试端口的区别；未在环境发现adb，也未连接实体手机，所有命令与步骤都不是已执行的真机证据。目标机型/版本、3轮真实遮挡恢复、10分钟帧率温升和收件人测试仍待记录。

## 尚未验收

- 真机 A/B 同屏识别、真实遮挡、参考卡丢失、恢复延迟、12 cm 尺度校验和相对定位误差。
- 目标手机持续帧率、温升、跟踪更新率、冷加载和资源预算；桌面帧间隔不是手机性能数据。
- 三件真实实物的拍摄、COLMAP / Meshroom 重建、人工整理时间及碰撞代理误差。
- 手机可信 HTTPS 接入、二维码远程内容绑定、未参与开发的收件人试用。
- 自由网格编辑、自动语义、多手机同步与跨设备逐帧物理重放。

下一次验证应优先用同一手机记录静止 / 接近 / 遮挡 / 再出现四组轨迹，对比直接跟随、One Euro 与当前状态保护策略，报告位置噪声、误连接、恢复耗时和动作延迟，不预先声明算法收益。
