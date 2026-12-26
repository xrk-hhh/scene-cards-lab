---
title: "第三方代码与素材"
---

# 第三方代码与素材

| 组件 | 固定版本 | 许可 | 保存方式 |
| --- | --- | --- | --- |
| Three.js | 0.160.1 | MIT | npm lock；构建可访问 `/licenses/Three-MIT.txt` |
| Rapier JS compat | 0.19.3 | Apache-2.0 | npm lock；`/licenses/Apache-2.0.txt` |
| MindAR | 1.2.5 | MIT | `apps/studio/vendor/mindar/`，保留原分发与 LICENSE，manifest 含 SHA-256 |
| Vite | 6.4.6 | MIT 与其依赖通知 | 开发构建依赖，npm 包 LICENSE.md 含依赖说明 |
| fflate | 0.8.4 | MIT | 拍摄素材 ZIP，按需加载；完整通知 `/licenses/fflate-MIT.txt` |
| Lucide Static | 1.96.0 | ISC 与部分 Feather MIT | 选用 30 个本地 SVG，完整通知在 `/licenses/Lucide.txt` |
| Cormorant Garamond | Fontsource 6.0.0 | SIL OFL-1.1 | 两个本地 WOFF2，许可在 `/licenses/Cormorant-Garamond-OFL.txt` |
| Avocado 示例 | Microsoft / Khronos Sample Assets | CC0-1.0 | `apps/studio/public/samples/avocado/Avocado.glb`；metadata 在 `resources/samples/avocado`；手绘纹理样例，不是本项目扫描 |

MindAR 的官方分发包含 TensorFlow.js 等传递代码，自带许可证注释未修改。该框架分发的来源是 `https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/`；manifest 为固定版本原文哈希，不是我们重新打包后的产物哈希。TensorFlow.js 与 mathjs 等 Apache-2.0 通知见官方分发源头及保留的注释，Apache-2.0 全文随应用提供。本轮检查的是直接组件及所保留分发的许可，不宣称已完成所有传递依赖、服务条款和后续商用发布的法律审计。

卡面 A/B/C 是 `scripts/generate_cards.py` 自行生成的 SVG；小屋、树、船是本项目代码生成的验证几何，未下载付费素材；另附上表明确标注来源的第三方 Avocado 样例。`tests/fixtures/pipeline-cube.glb` 为原始合成测试样例，不是扫描数据。用户导入资产的权利由输入来源决定，应用不会默认将导入资产上传到服务端。

重新获取 MindAR：`python scripts/fetch_vendor.py`。下载仅从固定包版本及其相对 JS 依赖获取，保留校验记录；它不会安装 GPU 重建套件、下载模型权重或读取凭据。Three 与 MindAR 通过 Vite 使用同一份 Three 依赖。`public/vendor/three/` 是早期下载留存的未使用副本，当前不被入口引用；清理命令被自动审批拒绝后保留，未绕过删除限制。它随 public 复制，额外占用磁盘但不增加页面运行时请求。
