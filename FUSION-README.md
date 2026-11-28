# 融合版官网 · 维护手册（v1.3）

设计约束与验收标准以 `DESIGN.md` 为准；本文件只说明「怎么改」。`README.md` 是目录与范围说明。

## 打开方式

直接打开根目录 `index.html`（或 `dist/index.html`），不需要启动本地服务、安装依赖或构建。所有脚本都是 classic script，特意没有用 ES module —— `file://` 下模块会被 CORS 拦截。

## 页面与路由

```
index.html
 └─ pages/projects.html ──────→ pages/project.html?id=<slug>
 └─ pages/events.html   ──────→ pages/event.html?id=<slug>
 └─ pages/join.html
```

`assets/inner.js` 读取 `document.body.dataset.page`，在 `routes` 里分派到 `renderProjectList / renderProjectDetail / renderEventList / renderEventDetail / renderJoin`。详情页用 `new URLSearchParams(location.search).get('id')` 按 `slug` 查找；查不到就调用 `showNotFound()` 隐藏 `#detail-content`、显示 `#not-found`。新增页面时：建 HTML → 设 `data-page` → 在 `routes` 注册 → 从导航或卡片接入链接。

## 唯一数据源

`assets/site-data.js` 挂载 `window.ORIGINNEX_DATA`：

```js
{
  meta: { demo, banner, notice, copyNote },
  projects: [ { slug, title, en, status, statusLabel, icon, graphic,
                summary, lead, intro[], tasks[], steps[], audience[], intent, related[] } ],
  events:   [ { slug, title, en, type, image, alt, icon,
                summary, lead, intro[], formats[], prepare[], steps[], intent, related[] } ],
  joinSteps: [ { title, body } ],
  faq:      [ { q, a } ],
  defaultIntent
}
```

首页 `assets/fusion.js` 也读 `D.meta.banner` 与 `D.defaultIntent`。所有动态文本经 `inner.js` 的 `h()` 转义，不要直接拼接未转义的 HTML。

### 新增一个项目方向 / 活动场景

1. 在 `projects` 或 `events` 追加一条记录，`slug` 用小写连字符且保持唯一。
2. 在 `index.html` 的对应卡片加上 `pages/project.html?id=<slug>` 或 `pages/event.html?id=<slug>` 链接（标题与图标按钮各一处）。
3. 相关推荐用 `related: ['<slug>']`，详情页会自动生成卡片；上一/下一翻页按数组顺序自动计算，无需手改。
4. 同步 `dist/`（见下）。

### 未来接后端

只需把 `assets/site-data.js` 换成产出同样结构的 adapter（例如先 `fetch` 再赋值 `window.ORIGINNEX_DATA`，并在数据就绪后再加载 `inner.js`）；页面 HTML、`inner.css`、`fusion.css` 不用改。当前没有网络请求、表单提交或数据收集。

## 样式分工

| 文件 | 职责 | 不要做 |
|---|---|---|
| `assets/fusion.css` | 唯一 token 源（`:root`）、全站基础样式、按钮/导航/卡片、响应式骨架 | 不要在这里写内页专属组件 |
| `assets/fusion-enhance.css` | 图标尺寸、抽象几何装饰、hover/focus、首屏签名动效、减少动效回退 | 不要重定义 token |
| `assets/inner.css` | 页头、面包屑、列表栅格、详情栅格、侧栏、步骤、FAQ、空状态 | 不要重定义 token、不要覆盖首页布局 |

内页 HTML 的加载顺序固定：`fusion.css` → `fusion-enhance.css` → `inner.css`；脚本：`site-data.js` → `inner.js` → `fusion-enhance.js`（defer）。

## 交互与状态约定

- 所有可点击元素命中区 ≥44px。句内文字链（如首页 `.join-note a`）用 `padding:14px 0` 扩大命中区，**不要**改成 `inline-flex` + `min-height`，否则基线会被抬高。
- 反馈一律用行内 `role="status"` / `aria-live="polite"`；空输入用 `aria-invalid="true"` 并保留已输入内容；不要用全局 toast。
- 复制采用三级路径：异步剪贴板 → `document.execCommand('copy')` → 选中文本并提示手动复制。首页抽屉与内页编辑器共用同一套逻辑，改动时要两边一致。
- 移动菜单由 `menu:change` 事件通知 `fusion-enhance.js`；抽屉打开时由抽屉独占 Esc，菜单不抢键盘事件。
- 未知 `?id=` 必须显示空状态并改写 `document.title`；筛选无结果必须显示带「显示全部方向」按钮的恢复路径。

## 同步 `dist/`

`dist/` 是根目录的可托管副本，内页使用 `../assets/`、`../index.html`、`../archive/index.html` 相对路径，因此 `dist/pages/` 必须与 `dist/assets/`、`dist/index.html`、`dist/archive/` 一起存在。改动后执行：

```bash
cp -f index.html dist/index.html
cp -f assets/site-data.js assets/inner.css assets/inner.js \
      assets/fusion.css assets/fusion-enhance.css \
      assets/fusion.js assets/fusion-enhance.js dist/assets/
cp -f pages/*.html dist/pages/
```

用 `cmp -s` 逐个校验，再用浏览器打开 `dist/index.html` 与 `dist/pages/*.html` 各跑一遍，确认脚本、样式、插画与卡片跳转都指向 `dist/` 内部。

## 上线前必须替换

项目 / 活动 / 成员证言 / 头像均为示例；`assets/mark.svg` 是示意自绘标记而非授权原始 Logo；没有真实报名渠道、隐私政策、联系入口与项目数据库。上线前必须替换为已核实、已授权内容并把 DEMO 标识改为真实信息。
