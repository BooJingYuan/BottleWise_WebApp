# BottleWise 项目结构

本文档说明 `BottleWise_WebApp` 的目录、模块职责与数据流。所有路径相对于 `BottleWise_WebApp/`。

## 顶层目录

```text
BottleWise_WebApp/
├─ .git/                      # 本地 Git 仓库（已 init，尚无 commit）
├─ .gitignore                 # 忽略 node_modules、dist、.env、凭证、日志、缓存等
├─ .oxlintrc.json             # oxlint 配置
├─ index.html                 # Vite HTML 入口
├─ package.json               # 依赖与脚本（dev / build / lint / preview / test / test:run / typecheck）
├─ package-lock.json
├─ tsconfig.json / tsconfig.app.json / tsconfig.node.json
├─ vite.config.ts             # Vite + Vitest 配置（jsdom、globals、setupFiles）
├─ public/favicon.svg
├─ src/                       # 应用源码
├─ README.md                  # 项目总览、运行方式、Git 状态
├─ PROJECT_STRUCTURE.md
├─ FEATURES.md
├─ RECOMMENDATION_LOGIC.md
├─ TEST_REPORT.md
├─ dist/                      # 生产构建输出（已忽略）
└─ node_modules/              # 依赖（已忽略）
```

## `src/` 目录

```text
src/
├─ main.tsx                   # 挂载 React；按 tokens → base → components → pages → enhancements 顺序引入 CSS
├─ App.tsx                    # BrowserRouter、ScrollToTop、ErrorBoundary、全部路由
├─ assets/
│  └─ products/
│     ├─ tyeso-bottle.png     # 复制自 tyeso_assets（经典款主图）
│     ├─ tyeso-blue.webp      # 旅行款
│     ├─ tyeso-sunshine.webp  # 运动款
│     ├─ tyeso-pastel.webp    # 粉彩款
│     └─ tyeso-600-original.png # 经典款第二张画廊图（candidate3_png.png）
├─ types/
│  ├─ product.ts              # BudgetBand / DesignPreference / Usage / Priority / Product / ProductVerification 等
│  ├─ questionnaire.ts        # QuestionDefinition / QuestionOption / QuestionnaireAnswers
│  ├─ recommendation.ts       # ScoreComponent / ScoredProduct / RecommendationOutcome / Reason 等
│  └─ settings.ts             # AppSettings、DEFAULT_SETTINGS
├─ data/
│  ├─ products.ts             # 4 款示例产品、PRODUCT_DATA_NOTICE、PRODUCT_VERIFICATION、CATEGORY_LABELS、getProductById
│  └─ questionnaire.ts        # 标签映射、排序数组、4 个问题定义（含 Q2 图片选项）
├─ services/
│  ├─ storage.ts              # 版本化键、读取/写入/删除、校验器、sanitize、clearBottleWiseStorage
│  └─ storage.test.tsx        # 存储服务与 AppData 持久化测试（12 个）
├─ context/
│  ├─ appData.ts              # Context 定义与 useAppData Hook
│  └─ AppDataContext.tsx      # 全局状态 Provider：加载/校验存储、状态操作、副作用写回、设置应用
├─ features/
│  └─ recommendation/
│     ├─ engine.ts            # 规则式评分引擎（纯函数）
│     └─ engine.test.ts       # 引擎测试（27 个）
├─ hooks/
│  └─ usePageTitle.ts         # 设置 document.title
├─ components/
│  ├─ AppShell.tsx            # 顶部品牌栏 + 桌面导航 + 移动底部导航 + 主内容区
│  ├─ Brand.tsx               # 品牌标识
│  ├─ ProductCard.tsx         # 探索/收藏/首页使用的产品卡片
│  ├─ EmptyState.tsx          # 通用空状态
│  ├─ Notice.tsx              # 信息/提示条
│  ├─ PageHeader.tsx          # 页面标题区
│  └─ ErrorBoundary.tsx       # 渲染错误兜底
├─ pages/
│  ├─ HomePage.tsx            # /
│  ├─ RecommendationPage.tsx  # /recommendation
│  ├─ ResultPage.tsx          # /result
│  ├─ ExplorePage.tsx         # /explore
│  ├─ ProductDetailsPage.tsx  # /product/:id
│  ├─ ComparePage.tsx         # /compare
│  ├─ FavoritesPage.tsx       # /favorites
│  ├─ ProfilePage.tsx         # /profile
│  ├─ SettingsPage.tsx        # /settings
│  ├─ NotFoundPage.tsx        # *
│  ├─ RecommendationPage.test.tsx  # 4 个测试
│  ├─ ResultPage.test.tsx          # 6 个测试
│  └─ pages.test.tsx               # 其余页面测试（19 个）
├─ styles/
│  ├─ tokens.css              # 颜色、圆角、阴影、间距变量
│  ├─ base.css                # reset、排版、容器、导航布局断点（1024px）
│  ├─ components.css          # 按钮、卡片、表单、chips 等
│  ├─ pages.css               # 基础版页面样式
│  └─ enhancements.css        # MVP 新增样式（最后引入，可覆盖前面规则）
└─ test/
   ├─ setup.ts                # jest-dom、清理 DOM/localStorage、stub scrollTo/matchMedia
   └─ utils.tsx               # renderApp(route)、seedAnswers、travelAnswers、sportAnswers 等辅助
```

## 模块职责与数据流

### 1. 类型层 (`src/types/`)

- `product.ts`：`BudgetBand`（`under-20 | 20-30 | 30-50 | above-50`）、`DesignPreference`（`classic | sport | pastel | modern`）、`Usage`（`daily | sports | temperature | work | outdoor`）、`Priority`（`heat | cold | leak | capacity | material | appearance | durability`）、`ProductCategory`、`ProductVerification` 与 `Product`（含 `priceValue`、`priceLabel`、`budgetBand`、`gallery`、`specs`、`priorities`、`usageScores`、`designScores`、`pros`、`cons`、`verification`）。所有性能字段允许 `null`。
- `questionnaire.ts`：`QuestionDefinition`（`single` / `multi`）与 `QuestionnaireAnswers`（`budget: BudgetBand | null`、`design: DesignPreference | null`、`usage: Usage[]`、`priorities: Priority[]`）。
- `recommendation.ts`：`ScoringWeights`、`ScoreStatus`（`match | partial | mismatch | missing`）、`ScoreComponent`（含 `weightedScore`）、`RecommendationReason`、`PriorityMatch` / `UsageMatch`、`ScoredProduct`、`RecommendationOutcome`。
- `settings.ts`：`AppSettings = { reduceMotion: boolean; largeText: boolean }` 与 `DEFAULT_SETTINGS`。

### 2. 数据层 (`src/data/`)

- `products.ts`：静态目录 `products`（4 款 TYESO，示例数据），`getProductById(id)`；`PRODUCT_VERIFICATION` 对每个产品标注 `price / specs / performance` 均为 `illustrative`。
- `questionnaire.ts`：`BUDGET_LABELS`、`DESIGN_LABELS`、`USAGE_LABELS`、`PRIORITY_LABELS`、各 `*_ORDER` 数组与 `questions`（4 题）。Q2 选项绑定 4 张 TYESO 图片并带 `imageAlt`。

### 3. 存储层 (`src/services/storage.ts`)

- 键（`STORAGE_KEYS`，`STORAGE_SCHEMA_VERSION = 1`）：
  - `bottlewise.answers.v1`
  - `bottlewise.questionnaireStep.v1`
  - `bottlewise.favorites.v1`
  - `bottlewise.compare.v1`
  - `bottlewise.profileName.v1`
  - `bottlewise.settings.v1`
- `readStorage / writeStorage / removeStorage`：安全封装（`try/catch`，受限环境不抛错）。
- 校验器：`isQuestionnaireAnswers`、`isQuestionnaireStep`、`isStringArray`、`isUnknownArray`、`isProfileName`（≤40 字符）、`isAppSettings`（严格布尔形状）。
- `sanitizeAnswers`：去重、过滤未知值、限制在合法枚举内。
- `clearBottleWiseStorage()`：只删除 `STORAGE_KEYS` 中的 6 个键，不触碰同域其他键。

### 4. 全局状态 (`src/context/`)

- `AppDataProvider` 在挂载时从 LocalStorage 读取并校验：答案、步骤、收藏、对比、显示名称、设置。
- 读取策略：
  - 问卷答案/步骤/名称/设置：严格校验，不合法则回退为空/默认值。
  - 收藏/对比：宽容读取（数组内非空字符串 + 已知产品 id + 去重；对比最多 3 个）。
- 通过 `useEffect` 将状态写回对应键；`settings` 同步为 `<html>` 上的 `data-reduce-motion`、`data-large-text` 属性。
- 对外暴露状态与操作：设置/重置答案、更新问卷步骤、重置问卷（清答案+步骤，保留收藏/对比）、切换收藏、切换对比、移除对比项、清空对比、清空收藏、保存显示名称、更新设置、重置全部（清全部 BottleWise 键并回到默认值）。
- 组件与页面只通过 `useAppData()` 访问状态，不直接读写 `localStorage`。

### 5. 推荐引擎 (`src/features/recommendation/engine.ts`)

- 纯函数，无 React/浏览器依赖：`hasCompleteAnswers`、`isPriceInBudgetBand`、`scoreProduct`、`generateRecommendations`、`generateRecommendation`、`describeAnswers`、`formatScore`、`SCORING_WEIGHTS`、`BUDGET_RANGES`。
- 详见 [RECOMMENDATION_LOGIC.md](./RECOMMENDATION_LOGIC.md)。

### 6. 页面与组件

- `App.tsx` 注册 10 条路由（含 `*` 404），并在 `BrowserRouter` 内提供 `ScrollToTop`、`AppShell`、`ErrorBoundary`。
- `AppShell` 提供 6 项主导航：Home、Explore、Compare、Favorites、Profile、Settings；`/recommendation` 与 `/result` 不在主导航中，由 Home/Result 等页面链接进入。
- 各页面职责见 [FEATURES.md](./FEATURES.md)。

### 7. 样式

- 断点：`640px`、`760px`、`1024px`、`1040px` 等。
- `<1024px`：底部导航（6 列，`max-width: 380px` 收紧；640–1023px 居中且最大 560px）。
- `≥1024px`：顶部导航 + header CTA，隐藏底部导航。
- 设置生效方式：`html[data-large-text="true"]` 放大根字号；`html[data-reduce-motion="true"]` 关闭动画/过渡。
- 对比表格放在 `.compare-table-wrap`（`overflow-x: auto`）中，页面本身不横向溢出。

## 测试结构

| 文件 | 数量 | 覆盖 |
| --- | --- | --- |
| `src/features/recommendation/engine.test.ts` | 27 | 权重、格式化、预算边界、11 组答案场景、动态变化、缺失值、平局、未完成输入 |
| `src/services/storage.test.tsx` | 12 | 键名/版本、读写删、校验器、sanitize、作用域清理、重挂载持久化、损坏数据回退、收藏/对比操作、重置作用域 |
| `src/pages/RecommendationPage.test.tsx` | 4 | 全部 Q1–Q4 选项、单选/多选、必填校验、上一步/下一步、键盘、刷新续答、重置确认与作用域 |
| `src/pages/ResultPage.test.tsx` | 6 | 无答案空状态、Part 1/2/3 内容、收藏/对比、备选操作与重启、答案变化重算、预算提示 |
| `src/pages/pages.test.tsx` | 19 | Home、导航、404、Explore、Product Details、Compare、Favorites、Profile、Settings |
| **合计** | **68** | |

## 受保护材料

`BottleWise_Inspection/`、`BottleWise_Inspection_Package.zip`、`BottleWise_Inspection_Raw_Extraction.zip`、`BottleWise_Inspection_Report.md`、`tyeso_assets/` 以及 Penpot 文件（ID `d8b5dc91-8a10-80c6-8009-19e35c80e84d`，Revision 242）均位于 `BottleWise_WebApp/` 之外或未被修改，仅作只读参考与素材复制来源。
