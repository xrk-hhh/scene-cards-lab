# 当前总目标与验收标准

总目标保持“实物模型输入 → 编辑组合 → 双卡同手机 AR/物理互动 → 总卡保存 → 赠送恢复”。用户进一步要求丰富视觉审美、先调研公开实现再开发、自行按需下载安装开发技能与 MCP、Markdown 整合分类。本轮视觉初版、资源与本地拍摄素材整理页已实现并验证；真实实物重建、目标手机 AR 和收件人试用尚无证据，不能标记整个目标完成。

当前验收与计划主文档：docs/product/PLAN.md、VISUAL-DESIGN.md；真实验证集中于 docs/development/VALIDATION.md。文档唯一入口 docs/README.md，历史资料仍在 archive，不创建重复“当前状态”页。

# 已完成改动清单

- 技能先调研后下载安装：frontend-design（Anthropic）、web-design-guidelines（Vercel Labs）、frontend-ui-engineering / accessibility-engineering（Addy Osmani）、verification-before-completion（Superpowers）。已读取技能及参考；五份 SKILL 哈希已验证。全局安装，不复制进项目；登记 resources/skills/manifest.json，来源见 docs/research/RESOURCES.md。沿用现有 Context7、Admin、Firecrawl、agent-browser，不装重复 MCP。
- 37 个固定资源及 SHA-256：30 枚 Lucide 1.96.0 SVG、Cormorant Garamond Fontsource 6.0.0 两个 WOFF2、完整许可、Khronos/Microsoft Avocado GLB 与 metadata/CC0。模型实际文件在 apps/studio/public/samples/avocado/Avocado.glb（8,110,040 bytes），按需加载；不是本项目扫描。下载脚本 scripts/fetch_visual_resources.py，清单 resources/visual-manifest.json。两个自有 manifest 强制 LF，原许可证保留原字节。
- apps/studio/src/scenery.js：自制纸卡、小屋、树、帆船、围栏、花草、水纹、桥；复用 Three RoundedBoxGeometry。world.js：RoomEnvironment/PMREM 光照、日暮、实例 Map、局部更新、选择环与资产释放；AR 不再每90ms重建全场景。
- editor.js：官方 TransformControls / Raycaster，选择/平移/旋转/均匀缩放，W/E/R/Escape，gizmo 与 OrbitControls 拖动互斥；运行/AR 锁定，表单保留作为键盘/触控入口。
- presentation.js：午后/暮色、系统减少动效、手机三区工作区、制作总卡寄语与接收只读弹窗；model.js 的可选 presentation 扩展兼容 v1 旧包，寄语随独立快照往返；tests/core.test.js 增加3项，共11项。
- main.js：物件高度、层级、移除撤销、未保存提醒、样例模型按钮；初始位置选卡内较空候选，不保证严格无重叠。相机随窄屏断点重置取景，跳过隐藏画布的零尺寸投影和渲染。style.css 加 hidden 强制规则，避免接收弹窗按钮仍显示。
- index.html / style.css：海盐白、松林绿、海雾色的三栏纸艺工作室，昼夜主题、手机三区。cards.html / cards.js / pages.css：A4 全套/A+B/C选择、图案120×150mm、published寄语在图案外；compile.html / compile.js 同步视觉与真实进度。
- scripts/print_cards.mjs：可选验证工具，显式连接自有 loopback CDP，对 Page.printToPDF 使用 preferCSSPageSize，生成 output/pdf 的三份 PDF 与尺寸记录。
- README、RUN、DATA、VALIDATION、THIRD-PARTY、TOOLING、REUSE、RESOURCES、PLAN 及在线 MDX 已同步当前事实。AGENTS.md、HANDOFF.template.md、.gitignore 的用户原有差异不纳入提交。

- 追加 apps/studio/capture.html、src/capture.js/capture.css/capture-model.js/capture-archive.js：本地原图选择、临时缩略图、SHA-256去重、损坏/类型/尺寸检查、人工分组三视角、放大/移除、取消、ZIP整理后明确下载。照片只留当前页，不上传不重建；原图EXIF和字节保留，修改后旧下载撤下。手机原生details收起路线，不CSS重排焦点。工作室scan-note新增链接，Vite多入口加入capture。
- 复用fflate0.8.4，MIT全文public/licenses/fflate-MIT.txt；ZipPassThrough逐片读取，images安全编号，capture.json对应原名和分组。tests/capture.test.js增加2项真实ZIP/边界/中途取消测试。
- npm安装时发现Vite6.4.5官方critical公告GHSA-p4f5-76q4-ffq7，核对后补丁到6.4.6，audit为0漏洞。Context7请求6.4.6返回6.4.5配置文档，补丁依据另有官方公告；旧服务已终止，preview用6.4.6运行session4352、4173，dev随后重启为session76257。

# 已运行验证与真实结果

- npm run format:check 通过；npm test 14/14；npm run build 通过（Vite 6.4.6）；python scripts/check_links.py：279 链接/锚点、33文件通过；python -m compileall -q scripts 通过。37资源字节/哈希及5技能 SKILL 哈希全部一致。
- 真实浏览器：实际鼠标拖动小屋 x=-2.5→0.8cm 且表单同步；W/E/R/Escape切换；移除4→3→撤销4。
- B=[.215,0,0] 对齐连接，bridge=true、crossed=true，读取elapsed=.7500000391；遮挡模拟时ready=false、elapsed=.3083333494，间隔后相同；取消后恢复并crossed。真实Rapier，不是预定动画；不是实拍遮挡。
- Avocado真载入：assets=1、instances=5，位置[.055,.0263681365,.028]，材质完整、与小屋分开；保存草稿刷新保持模型、桥、寄语。
- 制作总卡实际导出：to小林/from阿青/message“把这阵晚风送给你。”/dusk/combined；改草稿后恢复published保留原寄语。新会话导入带模型内容包：readonly=true、export display=none，资产/氛围正确；Esc焦点回制作总卡。
- 320/375/768/1024/1440无横向溢出；320/375素材/场景/属性入口可达。720×500是200%缩放等效CSS范围检查，不是系统实际缩放。长收件人与署名在320无横向溢出。减少动效生效且不能强行开启装饰。
- axe4.12.1：day/dusk各0 violations、44 passes、1 incomplete；打印0/38/1，编译0/34/1。canvas背景仍需人工判断，未测NVDA，不宣称完整WCAG。
- 打印：用CDP优先CSS A4，C/A+B/全套为1/2/3页；PyMuPDF重新打开约209.89×297.01mm；图案119.997×149.998mm。全部渲染PNG目视，中文寄语可见，无额外灰底。打印机驱动仍需实际尺量。简化agent-browser pdf默认Letter，不能当A4证据。
- compile页重新编译3目标：progress100、1,293,708 bytes；原target未更换。AR分块权限拒绝流程正常、无未处理异常，非真机定位。
- Vite仍有大块警告，主块gzip约1,010.79kB；Rapier初始化与MindAR outputEncoding废弃提示保留。少数旧浏览器CDP超时，关闭本任务会话并重开后通过，不把超时当产品成功证据。
- 本地截图/内容包/审计 artifacts/browser/，PDF与渲染 output/pdf/ 均忽略。最终截图 aesthetic-delivery-day.png、aesthetic-delivery-dusk.png、aesthetic-mobile-final.png；不自动上传。

- 拍摄页7文件检查：4正常/1重复/1损坏/1HEIC，正确保留4与显示3原因；使用自制合成小屋JPEG，非实拍。下载2图ZIP 97,265bytes后ZipFile核对原图字节/SHA/中文/分组精确一致。agent-browser默认下载曾canceled，经官方CDP对本任务浏览器上下文指定目录后completed并读文件成功；明确下载链接支持重试。
- 320/375/768/1440无横向溢出，Enter展开路线、Esc预览焦点还原、移除焦点可达；axe320为0/46/0，1440为0/46/1（violations/passes/incomplete）。工作室6.4.6回归bridge=true/crossed=true、elapsed=.7250000378。zip库按需gzip2.64kB，主块仍gzip约1010kB。新图片证据capture-contact-sheet-final.png、capture-mobile-final.png，合成例不是重建证明。

- 追加合成相机验证：scripts/generate_ar_fixture.py生成AB/仅A/全遮/AB/仅C的42秒Y4M，自制原图、真实MindAR跟踪、非手机证据。发现原深度噪声使驻留清零；tracking.js新增planarTrackingPose：保留倾斜0.2rad/测量高差15mm门控后y=0。新tests/ar-tracking.test.js覆盖有界噪声稳定、超界拒绝及丢失，共14项。ar.js初始holder隐藏，失败停止controller；main只读诊断arTracking包含锚点、原始位姿、驻留。
- 合成真实跟踪：AB稳定可连桥跨球；仅A/全遮分别ready=false与visible=true/false，elapsed均冻结1.62500008475；恢复AB稳定；仅C在sources隐藏，combined显示ready=true。43s/430样本文件artifacts/browser/ar-sequence-trace.json，截图ar-synthetic-planar.png、ar-synthetic-total-c.png。不是AR真机实拍。
- 用户已接USB，官方Platform Tools37.0.3已下载artifacts/tools，vivoY35/V2230A的ADB状态device；不记录序列号入库。自动审批拒绝配置转发和启动Chrome（blocked by policy），已向用户解释，没有换工具绕过。用户手动在chrome://inspect转发后回复手机页面打开；正在等摄像头AR及卡图介质回答。

# 未完成事项与下一步第一条指令

1. 先核对 git status / log 和本轮拍摄页推送、Docs7最新部署。视觉版49b9848部署11808e1b-5c95-443e-978e-232c1c420c09已succeeded/health issues=[]。拍摄页ae65c08和Android准备5810e5b先遇连续网络错误，最新普通push已成功到5810e5b；本轮AR修正尚需提交和推送。拍摄页部署由工具实时读取，不把上次视觉部署当本次。资源提交0f807a4与视觉提交614e925已正常push main。视觉部署96d36583-aa06-4600-8670-869a858ff210已读取succeeded，不能误用旧fcfa261部署代表本轮。站点及Personal已存在，不重新问公开许可或重复建站。后续状态以 docs/development/CONTEXT7.md 和工具实时读取为准。
2. 用户已回复选定Android手机+Chrome；RUN已按Chrome官方USB转发和AOSP adb reverse核对写入步骤。已USB识别vivoY35，用户手动转发后页面已打开；尚等相机识别回报。原产品下一关需要目标手机与真实照片：三件实物摄影测量GLB，A/B同屏、纸卡遮挡恢复、12cm尺度、位置噪声/恢复时间、帧率/温升及收件人试用。没有这些输入时继续可执行的设备准备，不能声称完整验收或把公开模型冒充实拍。
3. 新能力先读REUSE，查GitHub/官方/论文及Context7；OneEuroFilter先做同轨迹对照，摄影测量复用COLMAP/Meshroom，避免自写重建。Context7库刷新受最少10天间隔限制，禁止重试或建重复库绕过。

# 关键约束与已排雷结论

- 用户后续授权覆盖旧“不创建仓库/不push”；已明确允许将 xrk-hhh/scene-cards-lab 公开并接Docs7，无需重复许可；没有付费订阅授权。
- GitHub https://github.com/xrk-hhh/scene-cards-lab public/main。Docs7 https://xrk-hhh-scene-cards-lab.docs7.io；Personal ID4605a89d-918d-4678-b375-ea2ea27aeda1；site7cd065d4-f3ae-419b-b3e7-98bd159a1a05；setup d3a8b0df7e814501。GitHub App access=ok，Context7初始索引complete。
- Context7 MCP resolve-library-id→query-docs用于库/CLI/API新接口；凭据由连接器持有，不读取/输出/提交密钥。不重复安装现有MCP。
- 保留用户AGENTS、HANDOFF.template、.gitignore原有差异，不git add -A。public/vendor/three旧副本删除曾被自动审批拒绝，保留，不绕过限制。
- .firecrawl、artifacts、output、node_modules、dist不提交；许可证和原分发保留原字节。模型在public按需请求，不首屏拉取。
- 真机近似共面、A为参考、离镜暂停；运行中显著移动回摆放；简单碰撞代理，不是扫描表面；包保存静态规则，不保证逐帧重放。
- 当前只有preview127.0.0.1:4173运行（session4352，Vite6.4.6）；dev也已用6.4.6重启session76257、5173，旧sessions26096/31574已终止。构建后旧页面动态chunk可能失效，刷新/新会话回归。agent-browser原生点击后等待具体状态，避免把旧状态当新结果。
