# BottleWise Web App

BottleWise 是一个帮助用户根据预算、设计偏好、使用场景和优先考虑因素挑选保温杯的 Web App。当前仓库是 **React + TypeScript + Vite** 构建的完整可运行 MVP：包含 9 个功能页面 + 404 页面、4 步交互问卷、透明规则式推荐引擎、产品探索/详情/对比/收藏、本机资料与设置、LocalStorage 持久化以及自动化测试。

> 当前状态：**MVP 功能完整、测试通过、生产构建成功**。商品数据仍为示例（illustrative）数据，详见下方「数据说明」。

## 快速开始

环境要求：Node.js（本机验证版本 v26.15.0）与 npm（11.21.3）。

```powershell
cd "C:\Users\NITRO\OneDrive\Documents\Default Project\BottleWise_WebApp"
npm.cmd install
npm.cmd run dev
```

若 PowerShell 拦截了 `npm.ps1`，请统一使用 `npm.cmd`。开发服务器默认地址：`http://localhost:5173/`。

生产构建与本地预览：

```powershell
npm.cmd run build
npm.cmd run preview
```

质量检查：

```powershell
npm.cmd run lint        # oxlint
npm.cmd run typecheck   # tsc -b
npm.cmd run test:run    # vitest run（68 个测试）
```

## 页面与路由

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | Home | 品牌区、主标题 “Sip smarter, stay hydrated.”、两个主 CTA、特色产品、推荐流程说明、全部页面快捷入口 |
| `/recommendation` | Recommendation | 4 步问卷（预算 / 设计 / 使用场景 / 优先因素），单选 + 多选，进度保存、续答、重置确认 |
| `/result` | Result | 三段式结果：Top recommendation、Why it fits（权重拆解与理由）、Alternatives（其余产品排名） |
| `/explore` | Explore | 搜索名称/品牌，按类别、设计、预算、价格区间筛选，按价格或匹配分排序，收藏与对比快捷操作 |
| `/product/:id` | Product Details | 图片画廊、品牌/名称/价格、验证状态、规格、优缺点、收藏/对比切换、未知 id 空状态 |
| `/compare` | Compare | 至少 2 款（最多 3 款）并排对比 11 个维度，缺失信息明确标注，支持添加/移除/清空 |
| `/favorites` | Favorites | 收藏列表、移除、清空（带确认）、空状态 |
| `/profile` | Profile | 明确访客模式（无账号/登录）、显示名称、已保存推荐摘要、问卷答案摘要、收藏与对比概览 |
| `/settings` | Settings | 应用偏好（减少动效、大字号）、问卷/收藏/对比分别管理、全部重置（带确认）、应用与存储键信息 |
| 其他 | Not Found | 404 页面，引导返回首页/探索/问卷 |

桌面端（≥1024px）使用顶部导航与 CTA 按钮；移动端与平板（<1024px）使用 6 项底部导航栏，当前页有激活态。移动端触控目标高度 ≥ 44px。

## 核心功能

- **问卷**：Q1 预算（单选：Under RM20、RM20–RM30、RM30–RM50、Above RM50）、Q2 设计（单选：TYESO Classic、Sport、Pastel、Modern，4 个带 TYESO 图片的选项卡）、Q3 使用场景（多选 5 项：Daily use、Sports、Keeping drinks hot or cold、University or office、Outdoor activities）、Q4 优先因素（多选 7 项：Heat retention、Cold retention、Leak-proof design、Capacity、Material quality、Durability、Appearance and design）。整卡可点击、选中态清晰、必填校验、上一步/下一步、进度条、单选项方向键/Home/End 支持、刷新与重新打开后续答，重置需确认。
- **推荐引擎**：纯规则、无外部 AI API。权重：预算 30%、使用场景 25%、优先因素 35%、设计 10%，得分 0–100（保留 1 位小数）。输出分数拆解、理由、优势、劣势/权衡、缺失信息提示、备选排名。详见 [RECOMMENDATION_LOGIC.md](./RECOMMENDATION_LOGIC.md)。
- **LocalStorage 持久化**：集中式版本化服务，读取时严格校验并在数据损坏时安全回退；存储不可用时自动降级为内存状态。仅清除 `bottlewise.` 前缀的键，不影响同域其他数据。
- **错误处理**：React Error Boundary、404 页面、空状态、表单内联错误、操作反馈（`role="status"`）、破坏性操作确认。
- **响应式**：在 390×844（手机）、768×1024（平板）、1440×900（桌面）视口下无页面级横向溢出；对比表格在自身容器内横向滚动。

## 数据说明（示例 / 未核实）

当前没有经过独立核实的真实商品价格、容量、材质、评分或卖家信息。`src/data/products.ts` 中的 4 款 TYESO 产品为 **illustrative（示例）数据**：

| id | 名称 | 类别 / 设计族 | 示意价格 | 容量示意 | 特点 |
| --- | --- | --- | --- | --- | --- |
| `tyeso-600` | TYESO Stainless Steel Insulated Bottle | everyday / classic | Around RM30 | 600 ml | 经典日常款，2 张图片 |
| `tyeso-750` | TYESO 750 ml Insulated Bottle | travel / modern | Around RM35 | 750 ml | 大容量旅行/户外款（Modern 设计族） |
| `tyeso-sport` | TYESO Sport Lid Insulated Bottle | sport / sport | Around RM32 | 750 ml | 运动盖与提环、运动场景 |
| `tyeso-pastel` | TYESO Pastel Insulated Bottle | lifestyle / pastel | Around RM34 | 600 ml | 柔和配色；**durability 数据缺失（null）** |

- 界面中展示统一提示 “Demo product information for academic project purposes.”，并标注 “illustrative / unverified”；所有性能分数为 0–10 的示例估计；`null` 表示未提供，不会被当作满分。
- 目录中没有 RM20 以下或 RM50 以上的产品，因此这两个预算档位会得到部分预算匹配与提示说明。
- 商品图片复用自现有 `tyeso_assets`，仅复制到 `src/assets/products/`，未修改原始素材。
- 推荐结果是演示性的规则匹配，不构成购买保证。上线前请用核实后的真实数据替换 `src/data/products.ts`。

## 目录结构（概览）

```text
BottleWise_WebApp/
├─ public/favicon.svg
├─ src/
│  ├─ assets/products/          # TYESO 图片（从 tyeso_assets 复制）
│  ├─ components/               # AppShell、Brand、ProductCard、EmptyState、Notice、PageHeader、ErrorBoundary
│  ├─ context/                  # AppDataContext（全局状态 + 持久化）、appData.ts
│  ├─ data/                     # products.ts（示例目录）、questionnaire.ts（问卷定义与标签）
│  ├─ features/recommendation/  # engine.ts + engine.test.ts（27 个测试）
│  ├─ hooks/usePageTitle.ts
│  ├─ pages/                    # 9 个页面 + NotFound + 4 个页面测试文件
│  ├─ services/storage.ts       # 版本化 LocalStorage 服务 + storage.test.tsx
│  ├─ styles/                   # tokens / base / components / pages / enhancements
│  ├─ test/                     # setup.ts、utils.tsx
│  ├─ types/                    # product / questionnaire / recommendation / settings
│  ├─ App.tsx                   # 路由与 ErrorBoundary
│  └─ main.tsx
├─ index.html
├─ package.json
├─ vite.config.ts
└─ 文档：README.md、PROJECT_STRUCTURE.md、FEATURES.md、RECOMMENDATION_LOGIC.md、TEST_REPORT.md
```

完整说明见 [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)。

## 技术栈

- React 19、TypeScript 7（`tsc -b` 类型检查）、Vite 8
- React Router 7（`BrowserRouter`）
- Lucide React 图标
- 原生 CSS（设计变量 + 基础/组件/页面/增强样式）
- LocalStorage（无后端、无账号系统、无外部 AI API）
- 测试：Vitest 5 + React Testing Library + jest-dom + user-event + jsdom
- 代码检查：oxlint

## 数据与隐私

- 所有用户数据只保存在当前浏览器的 LocalStorage，键名前缀 `bottlewise.`，带 `v1` 版本后缀：问卷答案、问卷步骤、收藏、对比、显示名称、设置。不会上传服务器，也不会跨设备同步。
- 在 Settings 中可以分别清除问卷/收藏/对比，或 “Reset all local data” 一次性清空全部 BottleWise 键；不会触碰同域其他应用的 LocalStorage 键。Profile 展示已保存数据的概览并链接到 Settings 进行管理。
- 清除浏览器站点数据会同时清除以上内容。
- 项目内不包含任何密钥或凭证。

## 自动化测试与验证结果

| 检查 | 结果 |
| --- | --- |
| `npm.cmd run test:run` | 5 个测试文件，**68 / 68 通过**（引擎 27、存储 12、问卷页 4、结果页 6、其余页面 19） |
| `npm.cmd run lint` | 通过，0 error / 0 warning |
| `npm.cmd run typecheck` | 通过 |
| `npm.cmd run build` | 通过（Vite 8.4.6，2299 个模块，JS 约 372.7 kB / gzip 109.7 kB，CSS 约 57.7 kB / gzip 10.8 kB） |
| 浏览器回归（headless Edge + CDP，临时脚本） | **353 项通过 / 0 失败**，覆盖 10 条路由 × 3 种视口布局与主要端到端流程 |

详见 [TEST_REPORT.md](./TEST_REPORT.md)。

## Git 与 GitHub 协作（当前状态）

本工程已执行 `git init`，当前在 `main` 分支，`.gitignore` 已排除 `node_modules`、`dist`、`.env`、凭证类文件与临时文件。**但截至本次交付：**

- 尚无任何提交（`main` 还没有首个 commit）——本机未配置 `user.name` / `user.email`，`git commit` 被 Git 拒绝（`Author identity unknown`）。
- 尚未添加 remote，也没有 GitHub 登录凭据（未安装 `gh`，无 `GH_TOKEN`，凭据管理器中没有 GitHub 账户）。
- 因此 **尚未** 创建 `feature/questionnaire`、`feature/recommendation-engine`、`feature/ui-pages`、`feature/explore-products`、`feature/testing` 分支，也尚未推送任何内容。

在有 Git 身份与私有仓库后，可按以下步骤安全完成（不要使用 `--force`）：

```powershell
cd "C:\Users\NITRO\OneDrive\Documents\Default Project\BottleWise_WebApp"
git config user.name "你的名字"
git config user.email "你的 GitHub 邮箱"
git add -A
git commit -m "feat: complete BottleWise MVP"
git branch -M main
git remote add origin <你的私有仓库地址>
git push -u origin main
# 之后按功能拆分分支（仅本地创建，不会覆盖远端）
git branch feature/questionnaire
git branch feature/recommendation-engine
git branch feature/ui-pages
git branch feature/explore-products
git branch feature/testing
git push -u origin feature/questionnaire feature/recommendation-engine feature/ui-pages feature/explore-products feature/testing
```

通过 GitHub CLI 登录（需先安装 `gh`）或首次 `git push` 时按 Git Credential Manager 提示在浏览器授权。请只在 GitHub 创建**私有**仓库；不要用 OneDrive 同步代替 Git。

## 第二台电脑准备

1. 安装 Node.js（含 npm）与 Git。
2. 通过 GitHub 克隆本仓库后进入 `BottleWise_WebApp`。
3. 执行 `npm.cmd install`。
4. 执行 `npm.cmd run test:run`、`npm.cmd run build` 验证环境。
5. 推送代码前先配置 Git 身份并登录 GitHub 凭据。

## 尚未包含 / 后续方向

- 真实商品数据、官方规格与购买链接（当前为示例数据）。
- 账号体系、云端同步、多设备同步（当前为明确的访客模式）。
- 部署配置（GitHub Pages / Vercel / Netlify 等）与 CI 流水线。
- 真实端到端测试框架（当前浏览器回归使用临时 headless Edge + CDP 脚本，未纳入仓库）。
- 更多产品、更多问卷分支与本地化（当前界面为英文）。

## 设计参考与受保护内容

- 视觉与流程参考来自 `BottleWise_Inspection/screenshots/` 中的 Penpot 原型截图。
- 既有 Penpot 文件 `BottleWise`（ID `d8b5dc91-8a10-80c6-8009-19e35c80e84d`，基线 Revision 242）以及 `BottleWise_Inspection`、`BottleWise_Inspection_Package.zip`、`BottleWise_Inspection_Raw_Extraction.zip`、`BottleWise_Inspection_Report.md`、`tyeso_assets` 等受保护材料均未被本工程修改；`tyeso_assets` 仅被复制引用到 `src/assets/products/`。

## 文档索引

- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) — 目录结构、模块职责与数据流
- [FEATURES.md](./FEATURES.md) — 逐页面功能清单、设计系统、响应式与可访问性
- [RECOMMENDATION_LOGIC.md](./RECOMMENDATION_LOGIC.md) — 评分公式、缺失值处理、平局规则、示例结果
- [TEST_REPORT.md](./TEST_REPORT.md) — 测试范围、运行结果、浏览器回归、已知限制
