# 启元 ORIGINEX 社区官网 · 架构、内容、共建与文化规划方案（v1.0）

> **适用目标**：基于现有融合版原型（`originnex-demos` v1.3）与唯一生产服务器 `originex-server`（`203.195.243.62`），规划一套**低成本、高弹性、平滑可扩展**的官网技术架构，并同步明确**内容规划、社区共建机制与社区文化建设**落地路径。

---

## 一、现状诊断与单机硬件约束

### 1.1 服务器实测基线（`originex-server` / `203.195.243.62`）

| 维度 | 实测规格 | 架构影响与约束 |
|---|---|---|
| **计算与内存** | 4 vCPU / **3.6 GiB RAM**（+ 1.9 GiB Swap） | 必须严控常驻内存，拒绝重型 CMS 与容器化运行时；禁止在生产机执行前端构建 |
| **磁盘空间** | 40 GB 总量 / **25 GB 可用** | 必须实行「代码与大媒体分离」，高清图片/视频直传对象存储，日志强制轮转 |
| **已装服务与运行时** | **Caddy v2.11.7**（已运行，服务 `/var/www/originex`）、Node.js v22.23.4、Python 3.12.3 | 原生托管零额外开销；不安装 Docker，节省 ~400 MB 内存与 5–8 GB 磁盘 |

### 1.2 现有原型（v1.3）资产盘点与痛点

**可完整复用的优质资产：**
1. **设计系统契约**：`assets/fusion.css`（唯一 CSS Token 源）、`fusion-enhance.css`、`inner.css` 已建立「启元蓝白星轨」视觉规范，满足 WCAG ≥ 4.5:1 对比度、`≥44px` 触控命中区、减少动效回退与多视口零溢出。
2. **结构化数据雏形**：`assets/site-data.js`（`window.ORIGINEX_DATA`）已抽离 `meta / projects / events / joinSteps / faq / defaultIntent`，内页由 `inner.js` 统一转义渲染。
3. **稳健的交互回退**：剪贴板三级回退（异步 Clipboard API → `execCommand('copy')` → 选中文本手动复制）与行内 `aria-live` 反馈可直接保留为网络异常兜底。

**正式上线必须解决的痛点：**
1. **首页锁屏与示例内容**：首页当前处于 `body.is-locked` + `.coming-overlay`（「启元伊始 万物待新」）状态，全站项目、活动、头像、证言为 DEMO 示例，`assets/mark.svg` 为示意标记，缺少正式 Logo、隐私政策与真实报名落库闭环。
2. **双源维护割裂**：首页 `index.html` 的卡片为硬编码 DOM，内页却读 `site-data.js`，新增内容需双改并手动同步 `dist/`。
3. **SEO 与社交分享缺失**：详情页采用 `pages/project.html?id=<slug>` 客户端参数渲染，搜索引擎与微信/飞书转发无法抓取独立标题与 OpenGraph 预览卡片。
4. **外链阻塞风险**：`fusion.css` 顶部 `fonts.googleapis.com` 与 `fusion-enhance.js` 动态加载 `esm.sh/morphicons@2.0.2` 在弱网/大陆环境下存在首屏阻塞或抖动风险。

---

## 二、总体演进路线（三阶段平滑升级）

| 阶段 | 周期建议 | 核心交付目标 | 架构形态 | 升级触发条件 |
|---|---|---|---|---|
| **Phase 1：MVP 正式上线** | 第 1–2 周 | 1. 替换正式 Logo、真实项目/活动/成员内容，补齐《隐私政策》与联系入口；<br>2. 移除 `.coming-overlay` 锁屏与全站 DEMO 声明；<br>3. 本地化字体与 `morphicons`，消除外链阻塞；<br>4. 打通**在线提交参与意向 + 飞书群实时通知 + 剪贴板兜底**闭环。 | 静态前端（保留现有 6 页最小工程化，或直切 Astro SSG）+ **PocketBase** 单二进制 | 真实在研项目 > 6 个，或单场活动需沉淀图文复盘、成员频繁更新任务清单 |
| **Phase 2：内容与社区扩展** | 第 1–2 月 | 1. 全面完成 **Astro 5 SSG + Content Collections** 改造，消除首页/内页双源维护；<br>2. 信息架构升级为「共创方向 → 在研项目 → 可认领微任务」及「活动预告/报名 → 图文复盘归档」；<br>3. 接入 **Pagefind** 中文静态搜索、RSS、每页独立 OpenGraph 分享图与轻量隐私统计。 | Astro 5 纯静态预渲染 + Git PR 内容共创流 + Pagefind + PocketBase API | 需要 GitHub/飞书登录认领任务、活动限额核销或成员个人贡献记录 |
| **Phase 3：交互与账号扩展** | 第 3 月+（按需） | 1. 接入 GitHub OAuth / 飞书登录 / 邮箱 Magic Link；<br>2. 通过 **Astro Islands（局部水合）** 在详情页嵌入动态任务认领面板与活动实时余量；<br>3. 上线共建者名录、项目周报提交台与贡献勋章体系。 | Astro（SSG 主体 + Islands / 按需局部 SSR）+ PocketBase + Node v22 / Python 3.12 微接口 | 日活破万、并发写 TPS > 500，或需多地域高可用时迁出静态层至边缘节点 |

---

## 三、推荐技术栈选型与单机资源预算

### 3.1 核心选型矩阵

| 层级 | 推荐方案 | 为什么适合 `4C / 3.6G / Caddy` 单机 |
|---|---|---|
| **前端框架 / SSG** | **Astro 5**（默认 SSG + 按需 Islands） | 100% 原样继承 `fusion.css` / `inner.css` 视觉资产；静态页 0 KB 客户端框架 JS；预渲染 `/projects/[slug]` 解决 SEO；未来需 SSR 仅加 `@astrojs/node` 即可局部开启 |
| **内容源（CMS）** | **Astro Content Collections**（Git Markdown/MDX + Zod 校验）+ **PocketBase Admin** | 方向、项目、复盘、故事走 Git PR 共创（非技术运营可接零后端的 **Pages CMS / Decap CMS**）；活动排期开关与报名数据走 PocketBase 后台。弃用 Strapi/WordPress（空载即占 1G+ 内存） |
| **后端与数据库** | **PocketBase**（Go 单二进制 + SQLite WAL）+ **Node v22 (`Hono`) / Python 3.12 (`FastAPI`)** 按需扩展 | PocketBase 仅 ~18 MB 单文件、常驻 **30–60 MiB**，内置 SQLite WAL（读 5000+ QPS / 写 300+ TPS）、REST API、权限规则、后台与 OAuth；复杂飞书卡片或 AI 审稿再用现有 Node/Python 写微接口挂载 `127.0.0.1:8091` |
| **表单与报名闭环** | **原生 API 落库 + 飞书 Webhook 双写 + 剪贴板回退** | 保留「我的参与意向」编辑器，增加称呼/联系方式/方向/隐私勾选；主按钮提交 `POST /api/v1/intents`，失败自动回退三级剪贴板复制；用蜜罐字段 + 渲染时间戳 + IP 限流（必要时加 Cloudflare Turnstile）防刷 |
| **搜索 / 统计 / 缓存** | **Pagefind** + **Cloudflare Web Analytics**（或 `GoatCounter`）+ **三级无 Redis 缓存** | Pagefind 构建期生成分片索引，服务端 **0 内存**且支持中文；统计 0 开销（或 GoatCounter ~20 MiB）；缓存靠「CDN 边缘 → Caddy + Linux Page Cache → 进程内短 TTL 缓存」 |

### 3.2 单机资源预算账本（4 vCPU / 3.6 GiB RAM / 25 GB 可用磁盘）

| 组件 | 常驻内存 (RAM) | 磁盘增量预估 | 备注 |
|---|---|---|---|
| Linux 内核 + systemd + SSH | ~380 MiB | 已含在已用 15G 中 | 限制 `journald` 日志上限 `500 MB` |
| **Caddy v2.11.7**（静态 + 反代 + TLS + Zstd） | ~50–80 MiB | 日志轮转封顶 `250 MB` | 已有进程，承载主站/预发/灰度/API 网关 |
| **Astro + Pagefind 静态产物**（5 个版本 + staging） | **0 MiB** | `150–300 MB` | GitHub Actions 构建，服务器无 `node_modules` |
| **PocketBase**（API + Admin + SQLite WAL） | ~40–80 MiB | `< 1.5 GB` | `systemd` 设 `MemoryMax=768M` 硬上限保护 |
| **Litestream**（SQLite 实时流式异地备份） | ~15 MiB | `< 50 MB` | 秒级同步 WAL 至 Cloudflare R2 / 腾讯云 COS |
| **GoatCounter / 定制微接口**（Phase 3 按需） | ~20–120 MiB | `< 500 MB` | 按需启用 |
| **整机合计（Phase 1–2 / Phase 3 全开）** | **~500 MiB / ~700 MiB** | **增量 < 2.5 GB** | **内存占用 < 20%，预留 ~2.8 GiB 给 OS Page Cache，Swap 0 抖动** |

---

## 四、弹性扩展与单机运维规范

### 4.1 从 `site-data.js` 平滑迁移与旧链接兼容
1. **Schema 承接**：沿用 `site-data.js` 字段契约，拆分为 `directions`（4 大方向）、`projects`（具体在研项目，通过 `direction` 关联方向并含可认领任务池）、`events`（含 `upcoming / registration_open / archived` 状态）、`stories`、`site` 五个 Collection。
2. **旧 URL 无损 301**：在 Caddy 中将原型期 `/pages/project.html?id=open-source`、`/pages/event.html?id=niukathon`、`/pages/join.html` 301 重定向至语义路由 `/projects/open-source/`、`/events/niukathon/`、`/join/`。
3. **故障隔离与降级**：所有动态读写收口 `/api/v1/*`，即使后端重启或过载，静态官网 100% 可浏览；前端请求设 `3s` 超时，失败自动切回「复制意向文案 / 飞书备用表」。

### 4.2 Caddy 多站点、灰度发布与边缘迁出
- **目录规范**：
  - `/var/www/originex/current -> releases/<sha>`（原子软链切换，0 毫秒停机回滚）
  - `/var/www/originex/staging/`（预发站，Caddy 配 `basic_auth` + `X-Robots-Tag: noindex`，用于真机/读屏验收）
  - `/var/www/originex/canary/`（携带 Cookie `originex_canary=1` 自动分流灰度版本）
  - `/opt/originex/`（后端二进制与 `pb_hooks` / 运维脚本）
  - `/var/lib/originex/`（`pb_data` 持久化数据与本地加密备份，与静态目录物理隔离）
- **CDN 与边缘迁出**：
  - 前期接入 **Cloudflare CDN**（`Full (Strict)` + HTTP/3 + Tiered Cache）；域名完成国内备案后可无痛切至 **腾讯云 EdgeOne**。
  - 若遇黑客松等流量洪峰，5 分钟内可将静态前端接入 **Cloudflare Pages / EdgeOne Pages**，本机专注跑 `api.originnex.org`，单机承载力放大 10 倍以上。

### 4.3 CI/CD 自动化门禁与 3-2-1 容灾备份
- **GitHub Actions 流水线**：Push/PR 在云端 Runner 执行 `Schema 校验 & 断链扫描 → Astro + Pagefind 构建 → Playwright 视口溢出与 <44px 命中区门禁 → rsync 原子发布 + 健康检查（失败自动回滚并飞书告警）`。
- **3-2-1 防丢数备份**：
  1. `Litestream` 实时流式同步 SQLite WAL 至 R2 / COS 私有桶（RPO ≈ 1 秒）；
  2. `systemd timer` 每日 `03:30` 调用 `sqlite3 .backup`（禁止裸 `cp`）打包 `age` 加密归档，本地留 7 天、远端留 30 天；
  3. 外部拨测（Uptime Kuma / Cloudflare Health Checks）每分钟探测首页与 `/api/health`，异常或磁盘 `> 75%` 自动告警至飞书主理人群。

---

## 五、内容规划与信息架构

### 5.1 全站内容矩阵与真实化标准

| 板块 | 当前原型状态 | 正式上线内容标准 | 更新频率 |
|---|---|---|---|
| **首屏 Hero & 价值观** | 「一个属于 AI 时代创作者的开放社区」+ OPEN / FREE / GIVE | 保留核心定位，替换正式品牌 Logo（SVG + 深浅色适配），精简微文案，去除 `V1 CONCEPT` 演示标签 | 低频（季度微调） |
| **共创方向与在研项目** | 4 个纯方向示例（无真实项目与负责人） | 建立「**方向 → 真实项目 → 可认领微任务**」三级结构：每个项目必须包含**一句话目标、当前阶段、项目发起人、代码/文档仓库链接、2–5 个明确完成标准的小任务** | 周更（随项目推进） |
| **活动预告与复盘归档** | 3 个概念活动场景（无日期与照片） | 区分「**即将举办**（含时间、地点/线上链接、报名截止、名额余量）」与「**往期复盘**（含现场精选图≤5张、嘉宾/共创产出链接、核心结论摘要）」 | 双周/月更 |
| **成员故事与作品集（Showcase）** | 3 条匿名示意访谈 + 占位头像 | 替换为**经本人书面授权的真实成员**（昵称/头像/一句话故事 + TA 参与过的真实项目链接）；新增「社区成果墙」展示已落地的开源工具与创意原型 | 月更 |
| **加入共创与合规页面** | 「复制参与意向」+ 3 步说明 + FAQ | 打通真实意向提交与飞书群/多维表格引导；补齐**《社区隐私政策》**（说明收集字段、用途与删除渠道）、**《开源与共创协议声明》**及主理人公开联系邮箱 | 低频 |

### 5.2 上线前「DEMO 清零」硬性检查清单
1. 全局检索并移除所有 `概念演示`、`示例内容`、`示意访谈`、`V1 CONCEPT` 字样与顶栏 DEMO 横幅。
2. 替换 `assets/mark.svg` 为正式授权 Logo；替换 `fusion-avatar-1/2/3.svg` 为真实成员授权头像或统一插画规范。
3. 移除 `index.html` 的 `body.is-locked` 与 `.coming-overlay` 锁屏遮罩。
4. 为 `/archive/*` 添加 `noindex, nofollow` 响应头，避免历史提案干扰搜索引擎收录。

---

## 六、社区共建机制（让新人进得来、留得住、产得出）

### 6.1 四层参与漏斗模型
1. **围观者（Visitor）**：通过活动复盘、开源工具或成员故事了解启元，零门槛阅读文档或报名公开分享会。
2. **首任务认领者（First-Time Contributor）**：通过官网「新手友好任务（Good First Issue）」或活动现场认领一个 **2–4 小时可完成** 的微任务（如补全一份教程、测试一个原型、整理一次活动纪要）。
3. **长期共建者（Builder）**：连续完成 2 个以上任务或发起一个小型共创实验，进入社区共建者名录，拥有项目仓库协作权限与官网个人署名。
4. **方向主理人（Maintainer）**：负责某一方向或长期项目的节奏维护、任务拆解、新人破冰与复盘沉淀（不设终身制，支持轮值与交接）。

### 6.2 「Git PR + 飞书」双轨协作流（兼顾开发者与非技术创作者）
- **技术/文档向任务（Git 轨道）**：在仓库 Issue 中拆解任务（标注难度、预期耗时、完成标准 `DoD`）→ 认领者在评论区认领 → 提交 PR → Maintainer Review 合并 → 官网自动同步任务状态与贡献者署名。
- **创意/设计/运营向任务（飞书 + 后台轨道）**：非代码创作者通过官网提交意向或直接在飞书任务多维表格认领 → 在飞书协作群同步进度 → 完成后由方向主理人在后台/Git 归档成果并署名。

### 6.3 「7 天轻量闭环」与防烂尾机制
- **小步快跑**：单个可认领任务颗粒度严格控制在 **1 周内可交付**；超过 1 周的大型目标必须拆分为多个子里程碑。
- **透明交接**：认领后 7 天内未有进度更新，系统/主理人温和提醒；若认领者临时有事，可随时标记「释放回任务池」并留下已做部分，**不指责、不追责**，方便他人顺畅接力。
- **激励与边界**：坚持「**作品署名 + 社区致谢 + 资源倾斜（算力/活动席位/联名展示）**」；所有开源产出明确标注协议（推荐 MIT / Apache-2.0 / CC BY-SA 4.0），商业化衍生需尊重原贡献者署名权。

---

## 七、社区文化建设（「开源 · 自由 · 利他」的日常落地）

### 7.1 核心价值观的行为化翻译
- **开源（OPEN）→ 过程透明、成果可复用**：不只开源最终代码，更鼓励开源「踩坑笔记、Prompt 工程思路、失败实验的复盘结论」；官网所有活动复盘默认对外公开可检索。
- **自由（FREE）→ 不设身份门槛、去头衔化**：社区内不以职级、公司、学历论资排辈；鼓励非科班创作者与资深工程师平等组队，允许大胆试错。
- **利他（GIVE）→ 先帮别人跨出第一步**：鼓励资深成员花 15 分钟帮新人 Review 第一份 PR 或跑通环境；每一次分享都问一句「别人听完能直接带走什么」。

### 7.2 三大社区常态化仪式（官网强绑定）
1. **线下主题活动（双月/季度线下聚会与共创）**：围绕 AI 实践开展面对面主题分享、圆桌交流与轻量共创，官网开设专题页沉淀现场纪要与共创成果。
2. **AI 创作实验（月度轻量共创营）**：围绕最新 AI 工具或工作流（如 Agent、多模态创作、本地端侧模型），小步快跑做实验，官网发布实验报告。
3. **双周 Demo Day & 开源复盘夜**：每次 60 分钟线上连麦，只讲「我这周做出了什么 / 踩了什么坑」，拒绝纯 PPT 吹水；会后纪要自动归档至官网动态。

### 7.3 沟通准则与反内耗机制
- **「先完成，再完美；事中见人，实干为基」**：官网文案与群规统一倡导「先拿出最小可用版本（MVP）再讨论优化」，减少无休止的空谈与完美主义拖延。
- **拒绝纯水群与焦虑制造**：主交流群围绕具体项目、任务与活动展开；纯粹的闲聊或广告分流至专门频道，保持核心共创场域的高信噪比。
- **新人破冰 SOP**：新人加入后收到一份清晰的三步指引（看一次近期复盘 → 自我介绍「我想做/我能帮什么」→ 认领一个微任务），72 小时内有主理人或老成员主动回应。

---

## 八、Phase 1 落地执行 Checklist

- [ ] **内容与合规准备**：确定正式 Logo（SVG）、收集首批 3–4 个真实在研项目与 2–5 个新手任务、整理 3 位授权成员故事、起草《隐私政策》。
- [ ] **服务端基础设施初始化**：在 `originex-server` 创建 `originex` 系统用户与 `/opt/originex`、`/var/lib/originex` 目录；部署 PocketBase（监听 `127.0.0.1:8090`，配置 `systemd` 768M 内存护栏）与 `Litestream` 异地备份。
- [ ] **前端本地化与解锁**：将字体与 `morphicons` 收敛至本地，移除外链阻塞；接入在线意向提交接口 + 飞书 Webhook；移除 `.coming-overlay` 锁屏并发布正式版至 `/var/www/originex/current`。
- [ ] **域名、CDN 与验收**：绑定正式域名并接入 Cloudflare（`Full (Strict)`）；利用 `staging` 环境完成手机真机触摸、Safari/Firefox 与读屏软件实测。
