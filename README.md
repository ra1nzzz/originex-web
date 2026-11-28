# 启元 ORIGINNEX · 官网概念演示

纯前端静态官网：融合版首页 + 5 个内页。无构建步骤、无依赖、无后端、无数据库、无统计脚本，双击 `index.html` 用 `file://` 直接打开即可浏览；`dist/` 是可直接静态托管的同步副本。

## 页面

| 入口 | 说明 |
|---|---|
| `index.html` | 首页：社区理念、项目共创、活动回顾、成员故事、加入邀约；项目卡与活动卡链接到内页 |
| `pages/projects.html` | 项目方向列表（4 个示例方向，支持筛选与空状态） |
| `pages/project.html?id=<slug>` | 方向详情：做什么、可认领的小任务、参与路径、概览、相关方向与参与意向 |
| `pages/events.html` | 活动场景列表（3 个示例场景） |
| `pages/event.html?id=<slug>` | 场景详情：常见形式、准备事项、下一步、概览与参与意向 |
| `pages/join.html` | 加入共创说明：三步路径、参与意向、参与须知、常见问题 |

可用 slug：`open-source` `creative-lab` `product-build` `community-tools`；`ai-lab` `niukathon` `community-talk`。未知或缺失 `?id=` 会显示空状态与返回列表链接，不会渲染空白页。

## 资源

- `assets/site-data.js`：**唯一静态数据源**，挂载到 `window.ORIGINNEX_DATA`。包含 `meta` / `projects` / `events` / `joinSteps` / `faq` / `defaultIntent`。首页与内页共用。
- `assets/fusion.css`：唯一设计 token 源 + 全站基础样式与响应式骨架。
- `assets/fusion-enhance.css`：图标尺寸、抽象几何装饰、hover/focus 状态、唯一签名动效与减少动效回退。
- `assets/inner.css`：内页专用样式（页头、面包屑、列表、详情栅格、侧栏、FAQ、空状态），不重复定义 token。
- `assets/inner.js`：内页路由与渲染、筛选、FAQ、意向编辑器、移动导航。
- `assets/fusion.js`：首页导航、项目筛选、快捷加入抽屉、意向编辑器。
- `assets/fusion-enhance.js`：可选的菜单图标形变增强，离线 / 减少动效 / 未交互时自动退回原生 SVG。
- `assets/*.svg`：本地视觉素材与图标 sprite；`assets/mark.svg` 是示意自绘标记，**不是授权原始 Logo**。
- `archive/`：2026 年的三套历史视觉方案（`demo-a/b/c.html`）与对比页，仅作存档。
- `DESIGN.md`：现行设计约束、组件契约、无障碍要求与复测记录（v1.3）。
- `FUSION-README.md`：维护手册（如何加数据、改样式、同步 `dist/`）。
- `UX-REVIEW-IMPECCABLE.md`：2026-11-02 的历史静态审阅，结论已过期，仅作记录。

## 数据与范围

全部内容为**示例**：项目方向、活动场景、成员故事、状态文案均为前端演示数据，不代表已启动的项目、真实活动记录或招募信息。页面顶栏、页头与详情区都有 DEMO / 示例说明。

「复制参与意向」只把文字写入本机剪贴板，不提交、不保存、不发送到任何服务器；优先使用异步剪贴板 API，失败时回退 `document.execCommand('copy')`，仍失败则自动选中文本并提示手动复制。没有账号、报名表、后台或表单提交。

## 上线前必须替换

接入社区真实的项目清单与任务、活动记录与照片、经本人授权的成员故事；验证报名渠道；提供隐私政策、联系入口与正式 Logo；把 DEMO 标识改为真实信息。在此之前的任何页面都不得作为真实招募或成果证明发布。

## 验收状态

已在 Chrome 156 无头浏览器完成 1440 / 1024 / 768 / 540 / 375 / 320 多档视口的溢出、小字、命中区、焦点、筛选空态、复制成功/失败/回退、not-found、移动菜单与减少动效复测，详见 `DESIGN.md` 第 8 节。**尚未执行**真机触摸、读屏软件、200% 缩放、跨浏览器与复杂渐变逐像素对比度检查。
