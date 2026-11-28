# 启元 ORIGINEX · 社区官网

> 开放、自由、利他的 AI 时代创作者社区官网  
> 线上地址：**https://originex.cn** · 管理后台：**https://originex.cn/_/** · GitHub：**https://github.com/ra1nzzz/originex-web**

---

## 技术栈与架构

- **前端框架**：[Astro 5](https://astro.build/)（纯静态预渲染 SSG，默认 0 KB 框架 JS）
- **内容源（Git-based CMS）**：Astro Content Collections（`web/src/content/`）+ **Pages CMS**（`.pages.yml`）
- **后端与数据库**：[PocketBase](https://pocketbase.io/)（单二进制 + SQLite WAL，负责参与意向收集与后台管理）
- **Web 网关与 TLS**：[Caddy v2](https://caddyserver.com/)（自动申请与续签 Let's Encrypt 证书、HTTP/3、Zstd 压缩、API 反代与原子软链发布）
- **CI/CD**：GitHub Actions（`.github/workflows/deploy.yml`）

---

## 目录结构

```text
.
├── .github/workflows/deploy.yml   # 推送 main 分支自动构建并原子发布至 originex-server
├── .pages.yml                     # Pages CMS 可视化内容管理配置
├── web/                           # Astro 5 主工程
│   ├── public/assets/             # 官方 Logo、CSS 设计系统、SVG 插画
│   ├── src/
│   │   ├── components/            # HeroOrbit（动态主视觉）、GeekTerminal、IntentEditor 等
│   │   ├── content/
│   │   │   ├── directions/        # 共创方向 Markdown（open-source / creative-lab / ...）
│   │   │   └── events/            # 活动场景 Markdown（ai-lab / offline-meetup / ...）
│   │   ├── data/site.ts           # 公告文案、加入步骤与 FAQ
│   │   ├── layouts/BaseLayout.astro
│   │   └── pages/                 # 首页、项目、活动、加入、隐私政策、404
│   └── astro.config.mjs
├── PLAN.md                        # 官网架构、内容规划、共建机制与文化建设方案
├── plan-review.html               # 规划方案浏览器审阅版
└── archive/                       # 历史设计提案归档
```

---

## 本地开发与构建

```bash
cd web
pnpm install
pnpm dev      # 本地预览（http://localhost:4321）
pnpm build    # 构建静态产物至 web/dist/
```

---

## 内容维护与更新方式

### 1. 可视化编辑静态内容（Pages CMS）
仓库根目录已配置 [.pages.yml](.pages.yml)：
1. 访问 **[https://app.pagescms.org](https://app.pagescms.org)** 并使用有仓库权限的 GitHub 账号登录；
2. 选择 `ra1nzzz/originex-web` 仓库，即可在网页端可视化增删改「共创方向」与「活动场景」；
3. 点击保存会自动提交 Commit 至 `main` 分支（配合 GitHub Actions 自动构建上线）。

### 2. 意向管理与后台（PocketBase）
- 访问 **https://originex.cn/_/** 登录管理员后台，可查看、检索与导出访客提交的参与意向（`intents` 集合）。
- 服务端每日 `03:30` 自动执行 SQLite 一致性热备，保留最近 7 天快照。

---

## 自动部署配置

在 GitHub 仓库的 `Settings → Secrets and variables → Actions` 中添加：
- `DEPLOY_SSH_KEY`：部署服务器 `originex-server` 的 SSH 私钥。

配置完成后，每次推送 `web/**` 变更至 `main` 分支即自动完成构建与零停机切换。
