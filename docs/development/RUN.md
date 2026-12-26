---
title: "运行与验收初版"
---

# 运行与验收初版

## 启动

需要 Node.js 22.13+，首次安装需要联网；运行本身不需要模型接口或 API Key。

```powershell
cd D:\Pirten\workspace\test
npm ci
npm run dev
```

打开终端显示的 localhost 地址（默认 http://127.0.0.1:5173）。应用代码位于 `apps/studio/`。生产构建：`npm run build`，然后 `npm run preview`；输出在忽略的 `dist/studio/`。

## 三分钟演示

1. 点击“将连接点对齐”，等状态显示稳定；点击“连接两座小岛”。释放小球，观察小球沿坡面滚过桥。解除连接、重置并重新释放，可看到不同结果。
2. 运行中勾选“模拟卡 B 被遮挡”，物理时间暂停；取消后需稳定驻留，再继续。该功能是显式模拟，不能据此声称已验证真实遮挡。
3. 点击画布或物件列表选中，用工具条平移 / 旋转 / 缩放，也可在属性表单中调整高度、位置、转角、尺寸或颜色；支持复制、移除和撤销移除。快捷键 W / E / R，Escape 返回选择；输入框内不触发。卡片列表选中哪张，新添加的物件就归到哪张。手机通过顶部三个工作区切换入口操作。
4. “保存草稿”写入此浏览器 IndexedDB，刷新后恢复。草稿与总卡发布快照分别保存，修改草稿不会改掉旧快照。
5. 选择午后或暮色，点击“制作总卡”，填写收件人、署名和寄语，点击“导出总卡内容包”，得到 `scene-card-C-vN.json`。编辑器切为总卡模式，此时来源卡定位入口被忽略。收件人打开同一应用，用“打开收到的内容包”导入，布局、实例、连接规则、氛围与寄语可恢复；收到的寄语先以只读弹窗呈现。

## 模型输入

导入自包含、未压缩的 glTF 2.0 GLB（纹理和缓冲区内嵌，无必需外部解码器）。单 GLB ≤ 8 MiB，最多 8 个导入资产、32 个实例，内容包 ≤ 24 MiB；15 万三角形以内。模型最大边归一为 6 cm，可在编辑器缩放。这是输入限额，不是手机性能保证。

导入的扫描保留自身材质；颜色控件当前用于内置几何。导入模型的碰撞采用与实例尺寸有关的简单盒代理，不重建凹面、不自动测质量和真实摩擦。应用支持绕 Y 轴旋转、X/Z 布局和 0–15 cm 高度、0.3–2 倍均匀缩放；网格雕刻与手动编辑碰撞体仍未实现。新物件优先放到卡内较空位置，这是初始摆放辅助，不保证无重叠。

可执行 `python scripts/generate_fixture.py` 生成 896 字节的 `tests/fixtures/pipeline-cube.glb` 验证导入；它是自制合成测试几何，**不是扫描结果**。真实实物的拍摄与重建建议见 [调研与复用](../research/REUSE.md)。

也可点击“载入公开模型样例”，按需读取本地 Avocado GLB；原作者的手绘 CC0 模型，不是本项目扫描。来源和许可见 [资源清单](../research/RESOURCES.md)。样例不在首屏请求。

## 整理拍摄照片

打开工作室“整理我的拍摄照片”或 `/capture.html`。照片只留在当前页面；支持 JPG / PNG / WebP，不支持的 HEIC 请先转换。输入物件名和备注，按平视 / 俯视 / 顶部补拍分批添加；可改分组、放大检查和移除。手机把拍摄路线折叠，不隐藏操作。

会检查文件类型、解码、分辨率，并用 SHA-256 排除完全重复的内容；不会自动判断模糊、相邻重叠、材质或重建质量。最多 120 张、单张16 MiB、总计160 MiB、单图4800万像素是浏览器资源约束。40–80张只是拍摄起点，不是质量合格线。本地校验需要 localhost 或可信 HTTPS。

点击“导出拍摄素材包”，等待整理，再点击“下载已整理素材包”。修改名称、分组或照片会撤下旧下载，须重新整理。ZIP 内 `images/` 为不改字节的编号原图，`capture.json` 保留原名、人工分组、尺寸和 SHA-256，`README.txt` 给出外部重建下一步。原始 EXIF 保留，分享前检查位置等信息。浏览器不会上传或持久保存照片；离开前确认下载。

解压后将 images 交给 COLMAP / Meshroom，完成重建、裁剪、减面后导出自包含 GLB，返回工作室导入。摄影测量与手机实拍仍需真实素材，不能用页面测试样例证明完成。

## 摄像头 AR

- 打开 `/cards.html`，选择全套 / A+B / 仅 C，以 A4、100% 实际大小打印；完整图案为 12 × 15 cm，不是白纸宽度。C 页可显示已发布快照的寄语，位于图案外。关闭“适合纸张”等缩放并用尺测量；A/B/C 编译顺序固定。
- 项目已附自制图案和浏览器实际编译得到的 `public/targets/scene-cards.mind`。无需用户先准备 marker 文件。
- 点击“摄像头 AR”后授权相机。来源卡模式同时看 A/B；总卡模式只看 C。卡片需在同一平面、尺度一致；明显倾斜或高差会暂停。
- localhost 或可信 HTTPS 才能使用相机。手机访问电脑局域网 HTTP 通常不具备安全上下文；可按下述Android USB转发访问localhost；本轮未部署 HTTPS 或安装手机证书，不能把 HTTP 地址当手机 AR 可用结果。
- A 丢失时隐藏全部 AR 场景并暂停物理；B 丢失时不猜其移动。重新定位限速平滑并驻留后才继续。运行中显著移动卡片时回到摆放态，需要稳定后重置小球。首版通过此明确模式约束避免追踪与刚体的硬冲突。
- 总卡与 A/B 不会同时重复实例化：C 模式只接受 C，A/B 模式忽略 C。

### Android + Chrome 真机路径

用户已选定 Android 手机与 Chrome 为验收平台。优先使用 USB 端口转发，保持电脑服务器监听本机，不需要把开发服务器暴露到局域网。本轮后来已从Google官方源下载Platform Tools37.0.3到忽略的artifacts/tools，并确认用户接入的vivo Y35（V2230A）为已授权device。自动审批阻止工具配置转发及启动Chrome，用户手动设置后确认手机页面打开；仍未取得真机摄像头识别证据。

1. 电脑运行 `npm run dev`，确认显示 `http://127.0.0.1:5173/`。如做发布性能验收，用 `npm run build` / `npm run preview` 的4173，不能混记开发/生产结果。
2. 手机开启开发者选项与USB调试，数据线连接电脑；由本人确认手机上的授权提示。电脑Chrome打开 `chrome://inspect/#devices`，勾选 Discover USB devices，找到该手机。
3. 按 [Chrome 官方 USB 转发指南](https://developer.chrome.com/docs/devtools/remote-debugging/local-server#usb-port-forwarding)，Port forwarding 添加手机端口5173 → 电脑 `127.0.0.1:5173`，勾选启用。生产预览则用4173 → `127.0.0.1:4173`。不要把用于Chrome调试的9222端口与应用端口混淆。
4. 在手机Chrome打开 `http://localhost:5173/`（或4173），进入摄像头AR后允许相机。localhost被作为可信本地来源；若仍不可用，先检查端口转发、USB授权和Chrome网站相机权限，不能用不安全局域网HTTP替代或关闭浏览器安全限制。
5. 已安装官方Platform Tools时可用替代命令：`adb devices -l`确认状态为device，多机时明确选择序列号，再执行 `adb -s SERIAL reverse tcp:5173 tcp:5173`。`adb -s SERIAL reverse --list`核对，结束后 `adb -s SERIAL reverse --remove tcp:5173`。这些命令目前仅由官方文档核对，未在真实手机执行。

真机记录按 [验证记录的待验收项](VALIDATION.md#尚未验收)：记录机型/Android与Chrome版本、开发或生产构建、光照、卡宽实测和相机距离；A/B同屏、慢慢接近、遮挡B、遮挡A、移出再回来各做至少3次。分别记录是否暂停/隐藏、恢复耗时、误连接与跳变，不能用桌面勾选模拟填表。随后运行10分钟观察帧率与温升，再测试总卡C和接收者独立导入。三件实物重建输入及GLB减面结果也须保留来源记录。

重新编译：打开 `/compile.html`，点开始并下载文件，放回 `apps/studio/public/targets/scene-cards.mind`。维护脚本 `save_targets.py` 可保存浏览器工具的 base64 结果。

## 打印验证工具

可在自己的 agent-browser 会话打开 cards.html 后，用 `agent-browser --session <name> get cdp-url` 获取本任务浏览器地址，再执行 `node scripts/print_cards.mjs <browser-cdp-url>`。脚本用 Chromium 原生打印、按 CSS A4 尺寸输出 C / A+B / 全套 PDF 和图案尺寸 JSON 到忽略的 `output/pdf/`。仅连接显式传入的本地 loopback 地址，不复用其他人的浏览器。不要使用默认 Letter 的简化 PDF 命令来验证实体卡尺度。

## 质量检查

```powershell
npm test
npm run build
```

测试覆盖真实的坐标与状态不变量、包往返和 Rapier 对照，而不是只检查页面文字。浏览器实际操作与限制见 [验证记录](VALIDATION.md)。构建目前有较大分块警告，Rapier compat 内嵌 WASM 使首屏资源较大；它不代表目标手机已达到帧率指标。核心资源本地打包，未引入 CDN 运行时依赖。
