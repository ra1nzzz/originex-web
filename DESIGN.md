# 启元 ORIGINNEX · 官网设计约束与系统契约（融合版 v1.3）

面向首次到访的中文创作者与共建者；核心任务是「了解社区 → 找到参与方向 → 看清方向/场景说明 → 表达参与意向」。范围：`index.html` 首页、`pages/` 五个前端内页及其 CSS/JS 资产（同步副本在 `dist/`）。证据来自 Chrome 156 无头浏览器在 1440 / 1024 / 768 / 540 / 375 / 320 多档视口的真实渲染、交互状态回放、WCAG 相对亮度计算与源码静态检查；**没有真机、读屏软件、真实用户测试或生产数据**。假设：这是官网概念演示，不是可发布的产品；正式 Logo、真实项目/活动/成员内容与报名渠道均未提供。

文件：`index.html`（首页）；`pages/projects.html` `pages/project.html` `pages/events.html` `pages/event.html` `pages/join.html`（五个内页）；`assets/site-data.js`（**唯一静态数据源**，挂载 `window.ORIGINNEX_DATA`）；`assets/inner.css`（内页样式，不重定义 token）；`assets/inner.js`（内页路由、渲染、筛选、意向复制、移动导航）；`assets/fusion.css`（唯一 token 源 + 基础样式）；`assets/fusion-enhance.css`（图标、装饰、状态、动效）；`assets/fusion.js`（首页导航、筛选、快捷加入抽屉、意向复制）；`assets/fusion-enhance.js`（可选的菜单图标形变）；`assets/*.svg`、`assets/lucide-sprite.svg`；`dist/` 为已同步副本。`UX-REVIEW-IMPECCABLE.md` 是 2026-11-02 的历史静态审阅，结论已被 v1.2 / v1.3 复测取代。

**v1.3 变更**：首页的项目卡 / 活动卡 / 导航 / 页脚不再打开占位详情抽屉，改为链接到独立说明页；详情内容统一从 `site-data.js` 渲染。全部为纯前端：无构建、无后端、无数据库、无统计脚本，`file://` 直接打开可用。

---

## 1. 视觉主题

模式：Persuade（品牌 / 营销官网），信息顺序保持「社区理念 → 项目共创 → 活动回顾 → 成员故事 → 共创邀约」。主视觉谱系只有一个：**启元蓝白星轨**（深海军蓝、科技蓝、白色、星轨几何、大留白）；不引入第二种风格、不复制外部品牌皮肤。唯一张力是「概念演示必须诚实」，通过顶栏 DEMO 标识、每区示例声明和弹层状态文案解决，不靠装饰。

- 层级：首屏标题 > 区块标题 > 卡片标题 > 正文 > 元数据。一个主 CTA；次级动作只用描边按钮或文字链。
- 密度：balanced（阅读型官网），区块间距 70–92px，卡片内 16–24px，同组间距小于组间距。
- 能量与边缘：quiet / confident；卡片 14px 受控圆角，按钮 100px 胶囊，装饰只用抽象蓝色几何。
- 图像角色：品牌氛围（星轨、活动概念插画）+ 人物示意插画；不作为真实成果证明。
- 动效角色：仅首屏星轨入场一处签名动效（750ms），其余为状态反馈。

观察与推断分开：以上为对现有资产的观察与本次改造决定；没有任何用户研究或效果数据支撑「更现代 / 更高级」这类判断。

## 2. 色彩系统

单一 token 源位于 `fusion.css :root`，`fusion-enhance.css` 不重复定义。颜色按语义角色使用，不靠颜色单独承载状态（筛选有 ✓ 与 `aria-pressed`，状态徽章有文字与 ●，反馈有文字）。

| 角色 | 变量 | 值 | 用途 |
|---|---|---|---|
| 画布 | `--canvas` | `#ffffff` | 页面、卡片、弹层 |
| 浅表面 | `--surface` / `--surface-soft` / `--surface-strong` | `#f6f9fe` / `#f1f7ff` / `#eaf3ff` | 区块底色、图标底、提示底 |
| 公告底 | `--announce-bg` | `#edf5ff` | 顶栏 |
| 主文本 | `--ink` | `#0a2b5e` | 标题、强调文字 |
| 次要文本 | `--text-secondary` | `#486482` | 正文、说明、元数据、免责声明 |
| 辅助标签 | `--text-helper` | `#405f84` | 卡片英文脚注 |
| 反色文本 | `--on-brand` | `#ffffff` | 主按钮、选中筛选 |
| 品牌动作 | `--brand` / `--brand-strong` | `#0967ee` / `#0856cc` | 主按钮、链接、强调、hover |
| 边线 | `--line` / `--line-strong` | `#d8e5f5` / `#b8d3f2` | 分隔、卡片边界、控件边界 |
| 焦点 | `--focus` | `#0054ca` | `:focus-visible` 3px 轮廓 |
| 成功 / 信息 / 错误 | `--success` `--info` `--danger` | `#126b55` / `#275fa9` / `#a0271f` | 状态徽章与行内反馈（各自有浅底） |

```css
:root{--canvas:#fff;--surface:#f6f9fe;--surface-soft:#f1f7ff;--surface-strong:#eaf3ff;
--ink:#0a2b5e;--text-secondary:#486482;--text-helper:#405f84;--brand:#0967ee;
--line:#d8e5f5;--focus:#0054ca;--success:#126b55;--danger:#a0271f}
```

**已计算**（WCAG 相对亮度公式，样本色对，非逐像素截图采样）：`#486482` 对白 6.14:1、`#f6f9fe` 5.82:1、`#f1f7ff` 5.70:1、`#edf5ff` 5.59:1、`#eaf3ff` 5.48:1、`#e1efff` 5.26:1、`#e6f2ff` 5.41:1；`#405f84` 对 `#e1efff` 5.64:1；白字对 `#0967ee` 5.02:1；焦点环 6.73:1；`#126b55`/`#e9f8f3` 5.89:1；`#275fa9`/`#edf4ff` 5.76:1；`#a0271f`/`#fdf0ee` 6.73:1。全部 ≥ 4.5:1。复杂渐变背景按代表性色标计算，**尚未做渲染后逐像素采样**。

## 3. 排版

`lang="zh-CN"`；拉丁品牌/标签片段加 `lang="en"`。字体栈 `'DM Sans','Noto Sans SC','PingFang SC','Microsoft YaHei',system-ui,sans-serif`，远程只请求 400/600/700 三个字重并带 `font-display=swap`；离线或字体失败时本地 CJK 栈保持可读。无在线字体授权变更，Noto Sans SC / DM Sans 为开源字体；远程 Google Fonts 在本次测试中 HTTP 200 可达，但无头 `file://` 下 Noto Sans SC 字重未观察到加载，`document.fonts` 显示中文由回退栈渲染——**未做 FOUT/CLS 与字重合成测量**。

| 角色 | 桌面 | 移动 | 行高 / 字重 |
|---|---|---|---|
| 首屏标题 | 70px（`clamp(46,4.9vw,70)`） | 34–44px（≤540）；56px（≤810） | 1.26 / 700 |
| 区块标题 | 32–45px | 30px | 1.3 / 700 |
| 卡片标题 | 20–21px | 同 | 1.4 / 700 |
| 正文 | 15–16px | 15px | 1.7–1.8 / 400 |
| 控件 / 导航 | 13–14px | 14–15px | 1.5 / 600–700 |
| 元数据 / 提示 | 12–13px | 12–13px | 1.5–1.7 / 500–700 |

所有文本 `letter-spacing:0`（含中文标题，取消原有负字距与宽字距）；首屏取消 `white-space:nowrap`，保留语义明确的 `<br>` 并允许在 320px 自然换行；不使用截断。实测 1440/1024/768/375/320 下 `<12px` 文本数量均为 **0**。

## 4. 组件样式

只用页面真实存在的组件。尺寸在 default / hover / focus / active / disabled 间不变化。

| 组件 | 参数与状态 |
|---|---|
| 按钮 `.btn` | `min-height:48px`（small 44px），padding 12/24px，胶囊圆角，14px/700；hover 上移 2px；`:focus-visible` 3px 焦点环；`[disabled]` 仅降透明度不改尺寸 |
| 导航链接 / 文字链 / 页脚链接 | `min-height:44px` 的 inline-flex 命中区；hover 改色或下划线 |
| 筛选 `.filter` | `min-height:44px`；`aria-pressed` + `.active` 蓝底白字 + `::before` ✓；无结果的 `.filter-empty` 带「显示全部方向」恢复按钮 |
| 项目卡 / 活动卡 | 14px 圆角、1px `--line` 边框；hover/focus-within 仅改边框色，不抬高、不加阴影 |
| 图标按钮 `.project-open` | 44×44 圆形、实白底 + `--line-strong` 边框，保证叠在装饰几何上仍可辨 |
| 装饰 `.project-graphic` | 4 个统一抽象几何（层叠方框 / 球体 / 六边形 / 同心环），112×92px、opacity .5；**禁止把 Lucide UI 图标放大当插画** |
| 抽屉 `.dialog` | 右对齐居中面板 460px，桌面 `max-height:calc(100dvh - 48px)`；`.dialog-scroll` 内部滚动，`.dialog-actions` 固定底部保证主按钮始终可见；移动端 92dvh 底部面板 |
| 反馈 | 行内 `.dialog-feedback` / `.intent-feedback`（`role="status"` + `aria-live="polite"`），success/error 带文字；空输入时 `aria-invalid` + 相邻错误文案；复制失败自动选中文本给出手动复制路径 |
| 图标 | 内联 Lucide `<symbol>`（ISC，24 网格 / 2px stroke）；Logo 与 UI 图标严格分离；内页由 `inner.js` 注入同一套 sprite |
| 内页页头 `.page-hero` / 面包屑 | `h1` 32→52px；面包屑链接 `min-width/min-height:44px` 的 inline-flex 命中区；`aria-current="page"` 同时作用于桌面导航、移动导航与面包屑 |
| 内页列表卡 `.dir-card` / `.event-list-card` | 复用首页的 14px 圆角 + 1px 边框 + 抽象几何装饰；列表 2 列（活动 3 列），≤540 改 1 列；整卡可点，命中区远大于 44px |
| 详情栅格 `.detail-layout` / `.join-grid` | `minmax(0,1.75fr) + minmax(280px,1fr)`，gap 48px；≤810 合并单列；侧栏 `.side-card` 只承载概览、适合谁与意向编辑器 |
| 步骤 / FAQ | `.step-list` 用计数器编号，不依赖图片；FAQ 用原生 `<details>/<summary>`，summary 48px 命中区 |
| 空状态 `.empty-state` | 未知 `?id=` 时隐藏详情容器、显示虚线空状态与「返回列表」链接，同步改写 `document.title` |
| 意向编辑器 `.intent-editor` | 可见 `<label for>` + `aria-describedby`；textarea `min-height:168px`；复制 / 恢复按钮均为 44px 命中区；复制采用「异步剪贴板 → `execCommand('copy')` → 选中文本手动复制」三级回退 |

## 5. 布局

`--content:1220px`，`width:min(1220px, 100% - 90px)`；≤1120 减到 54px 边距，≤810 减到 38px。间距刻度 `--sp-2/3/4/6 = 8/12/16/24px`，关系保持「内部 < 同组 < 组间 < 区块间」。栅格：项目 4→2→1 列，活动 3→2→1 列，故事 3→1 列，价值观 3→1 列。首屏 52%/48% 双轨，星轨用 `right:calc((100% - 100vw)/2)` 精确出血到视口右缘，`html,body{overflow-x:clip}` 兜底。

阅读/操作流程：顶栏 DEMO 说明 → 首屏定位与两个入口 → 价值观 → 项目方向（筛选 → 卡片进入详情内页）→ 活动 → 成员故事 → 宣言 → 加入抽屉或加入说明页（填写意向 → 复制 / 恢复 / 错误恢复）。长内容用换行与内部滚动处理；筛选无结果时显示空状态而不是留白。

**内页路由与数据契约**：`document.body.dataset.page` 决定 `inner.js` 调用 `renderProjectList / renderProjectDetail / renderEventList / renderEventDetail / renderJoin`；详情页用 `new URLSearchParams(location.search).get('id')` 在 `window.ORIGINNEX_DATA.projects / .events` 中按 `slug` 查找。数据源是 classic script（不是 ES module），以保证 `file://` 下无 CORS 问题；未来接后端时只需把 `site-data.js` 换成 adapter，页面与样式不用改。所有渲染文本经 `h()` 转义；HTML 静态骨架只放容器与静态文案，动态内容一律由数据层生成。

## 6. 深度与层级

扁平模型：页面与卡片只用 1px 边框 + 浅色底，不做重复抬升阴影。阴影只用于两处真实重叠：主按钮的轻微投影、抽屉在遮罩之上的 `0 30px 100px`。层级顺序：内容（z 0）→ sticky 顶栏（30）→ 抽屉遮罩/面板（50）→ 跳转链接（60，必须高于顶栏）→ 无全局 toast（已移除，改行内反馈）。`.dialog-actions` 用 1px 上边线 + 向上淡阴影表明上方内容可滚动。

## 7. 注意事项

- **上线阻断（未在本次范围解决）**：项目 / 活动 / 成员证言 / 头像均为示例；`assets/mark.svg` 是示意自绘标记而非授权原始 Logo；没有真实报名渠道、隐私政策、联系入口与项目数据库。上线前必须替换为已核实、已授权内容并把 DEMO 标识改为真实信息。不得把本页当作真实招募或成果证明。
- 远程依赖：Google Fonts 与 `esm.sh/morphicons@2.0.2` 都是可选增强；`fusion-enhance.js` 在离线、减少动效或未交互时不加载 CDN，菜单图标退回原生 SVG `d` 切换。Lucide ISC、Morphicons MIT、BoardUI 仅作方法参考，需保留第三方许可声明。
- 只读演退：复制按钮只写本机剪贴板，不提交、不保存；抽屉打开时对 `main / header / footer / 顶栏 / 跳转链接` 设置 `inert`，Esc 与关闭按钮恢复焦点到触发控件。
- 不得恢复：负字距、<12px 文本、`white-space:nowrap` 首屏、被顶栏遮挡的跳转链接、被全局 toast 覆盖的主按钮、放大 UI 图标当装饰、整屏高度的空抽屉。
- 未执行：屏幕阅读器、真机触摸、200% 浏览器缩放（仅以 320px reflow 近似）、慢速网络字体、复杂渐变逐像素对比度、跨浏览器（仅 Chrome 156）。不得把这些写成已通过。
- `UX-REVIEW-IMPECCABLE.md` 含重复段落且结论已过期，仅作历史记录。

## 8. 响应式行为

| 断点 | 变化 |
|---|---|
| ≤1120 | 容器边距收窄、导航字距收紧、首屏标题降到 53px、项目卡内边距缩小、故事卡改纵向 |
| ≤810 | `--header-h:70px`（`scroll-margin-top` 随之变化）；横向导航与顶栏 CTA 隐藏，改 46px 高的移动菜单；首屏改纵向、星轨移到文案下方；项目/活动 2 列、故事 1 列；宣言与页脚改纵向 |
| ≤540 | 项目/活动 1 列；首屏 34–44px；抽屉改底部面板；装饰星轨球隐藏；筛选计数换行 |
| 内页 ≤1120 | 详情栅格 / 加入栅格 gap 收窄到 32px，活动列表 3→2 列 |
| 内页 ≤810 | 详情栅格、加入栅格改单列（gap 36px）；页头与正文内边距收紧；移动菜单接管导航 |
| 内页 ≤540 | 列表、相关卡片、详情切换导航全部改 1 列；区块标题降到 20px |

**已执行复测（Chrome 156 无头，v1.2 首页）**：1440 / 1024 / 768 / 375 / 320 五档下 `scrollWidth == innerWidth`、无溢出元素、`<12px` 文本 0、`<44px` 命中目标 0、跳转链接聚焦时顶层元素为自身；筛选（选中 / 计数 / 合成空结果 / 重置）、菜单（展开 / Esc / 图标切换）、抽屉（8 类内容 / 焦点 / `inert` / Esc 焦点回归 / 草稿保留 / 恢复默认 / 空输入错误 / 复制成功与失败 / 按钮可见）、`prefers-reduced-motion`（`animation:none`、`scroll-behavior:auto`）、控制台错误 0。

**已执行复测（Chrome 156 无头，v1.3 首页 + 内页）**：14 个页面/状态（5 个内页桌面 + 首页 + 2 个 not-found + 6 个移动端）在 1440 / 375 下全部 `scrollWidth == innerWidth`、无溢出、`<12px` 文本 0、`<44px` 命中目标 0、跳转链接置顶、图标 `<use>` 可测量、无损坏图片；另对 1024 / 768 / 540 / 320 共 13 组「断点 × 页面」组合复测同上指标全通过。功能状态：列表筛选（4→2→0 空态→重置，焦点回到「全部方向」）、详情页正文 / 任务 / 步骤 / 侧栏 / 相关 / 翻页渲染、活动插画 `naturalWidth=255`、FAQ 4 条 `<details>`、意向复制成功 / 空输入错误 / 恢复默认、剪贴板异步失败时 `execCommand` 回退成功、再失败时自动选中文本、未知 slug 的 `#not-found` 空状态、首页 22 条内页链接与 4+3 张卡片链接、点击项目卡真实跳转到详情页、移动菜单展开 / Esc 关闭 / 图标形变、`aria-current`、焦点环 3px `solid #0054ca`、`prefers-reduced-motion` 下 `scroll:auto` 与 `transition-duration:0s`、控制台错误 0。`dist/` 副本单独复测：6 个页面 + 首页点击跳转全部可独立运行、无损坏资源。

**未变化的上线阻断**：见第 7 节；内页同样是演示数据，没有真实项目清单、活动记录、报名渠道或隐私政策。

**验收门禁**：核心任务可完成 ✔；无裁切/溢出 ✔；文本与控件对比度 ✔；键盘焦点与 44px 触控 ✔；加载/空/成功/错误/恢复状态 ✔；高风险动作 N/A（无破坏性或支付动作）；资产权利在演示范围标注 ✔（正式 Logo 缺，列为上线阻断）；示例数据已明确标识 ✔。发布验收仍需真实内容与上述未执行检查。

## 9. 智能体提示词指南

> 在 `originnex-demos` 中维护启元 ORIGINNEX 官网概念演示（首页 `index.html` + 内页 `pages/*.html` + `assets/site-data.js` / `inner.css` / `inner.js` / `fusion*.css/js`，同步 `dist/`）。保持 Persuade 模式与「社区理念 → 项目共创 → 活动回顾 → 成员故事 → 加入」顺序；只使用 `fusion.css :root` 的语义 token 与本文档第 4 节的组件参数，不引入第二套视觉谱系、不新增框架、不改信息架构。内页内容一律来自 `window.ORIGINNEX_DATA`，不得在 HTML 里硬编码项目/活动正文；`body[data-page]` + `?id=<slug>` 是唯一路由方式，未知 slug 必须显示空状态。保持纯前端：不接后端、不加统计、不引入需要构建或 `http://` 才能运行的模块。所有中文文本 `letter-spacing:0`、最小 12px；可点击元素命中区 ≥44px（句内文字链用纵向 padding 扩大命中区，不能抬高基线）；跳转链接 z-index 高于 sticky 顶栏；抽屉主按钮在任何视口都可见；每个主要控件具备默认 / hover / focus / 选中 / 禁用 / 成功 / 错误 / 恢复反馈；示例内容必须带 DEMO 标识，不得伪装成真实项目、活动或成员证言。交付前在 1440 / 1024 / 768 / 540 / 375 / 320 复测溢出、小字、命中区、焦点、筛选空态、抽屉 Esc 与 `inert`、复制成功与失败及剪贴板回退、not-found、减少动效，并把结果写回本文件第 8 节；改动首页或内页资产后必须同步 `dist/`。**本文档记录的是已执行的静态与无头浏览器检查，不代表真机、读屏、跨浏览器或生产验收已通过；不得把未运行的检查写成通过。**
