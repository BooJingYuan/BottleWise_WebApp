# BottleWise 测试报告

本报告记录 BottleWise MVP 的自动化测试、静态检查、生产构建与浏览器回归验证结果。所有结果均来自本机实际运行（Windows，Node v26.15.0，npm 11.21.3，Edge headless）。

## 1. 结果总览

| 检查项 | 命令 / 方式 | 结果 |
| --- | --- | --- |
| 单元与组件测试 | `npm.cmd run test:run` | **5 个测试文件，68 / 68 通过**（约 12–13 秒） |
| 代码检查 | `npm.cmd run lint`（oxlint） | 通过，退出码 0，无错误/警告输出 |
| 类型检查 | `npm.cmd run typecheck`（`tsc -b`） | 通过，退出码 0 |
| 生产构建 | `npm.cmd run build`（`tsc -b && vite build`） | 通过；`index-D1j-Kr0g.js` 372.73 kB（gzip 109.69 kB）；`index-a_hZ4a4m.css` 57.67 kB（gzip 10.83 kB） |
| 浏览器回归 | headless Edge + CDP（临时脚本，不在仓库内） | **353 项通过 / 0 项失败**；控制台错误 0、未捕获异常 0、意外原生弹窗 0 |

## 2. 自动化测试明细（Vitest + React Testing Library + jsdom）

配置：`vite.config.ts` 使用 `vitest/config`（`environment: 'jsdom'`、`globals: true`、`setupFiles: './src/test/setup.ts'`）。`src/test/setup.ts` 注册 jest-dom、在每个测试后清理 DOM 与 `localStorage`，并 stub `window.scrollTo` 与 `matchMedia`。`src/test/utils.tsx` 提供 `renderApp(route)`（`MemoryRouter` + `AppDataProvider` + `AppRoutes`）、`seedAnswers`、`travelAnswers`、`sportAnswers`、`matchingName` 等辅助函数。

| 测试文件 | 数量 | 通过 | 覆盖内容 |
| --- | --- | --- | --- |
| `src/features/recommendation/engine.test.ts` | 27 | 27 | 权重、格式化、预算边界、11 组 `it.each` 场景、动态切换、缺失值、平局、输入不完整、描述函数 |
| `src/services/storage.test.tsx` | 12 | 12 | 版本化键、读写删校验、sanitize、作用域清理、重挂载持久化、损坏数据回退、收藏/对比/重置操作 |
| `src/pages/RecommendationPage.test.tsx` | 4 | 4 | 全部 Q1–Q4 选项、单选/多选、校验、导航、键盘、刷新续答、重置确认与作用域 |
| `src/pages/ResultPage.test.tsx` | 6 | 6 | 空状态、Part 1/2/3 渲染、收藏/对比、备选操作与重启、答案变化重算、预算提示 |
| `src/pages/pages.test.tsx` | 19 | 19 | Home、导航、404、Explore、Product Details、Compare、Favorites、Profile、Settings |
| **合计** | **68** | **68** | |

### 2.1 推荐引擎（27 个）

- 权重严格为 30% / 25% / 35% / 10%，总和 100%；`formatScore` 固定 1 位小数。
- `isPriceInBudgetBand` 边界：19.99 / 20 / 30 / 50 / 50.01（RM30 同属 `20-30` 与 `30-50`；RM50 不属于 `above-50`）。
- 11 组 `it.each` 答案组合断言第一名（见 [RECOMMENDATION_LOGIC.md](./RECOMMENDATION_LOGIC.md) §7）。
- 30-50 / modern / outdoor / capacity+cold → `tyeso-750` **98.3**，分项 `[30, 25, 33.3, 10]`，四项均为 `match`；备选顺序 `tyeso-sport`（87.5）、`tyeso-600`、`tyeso-pastel`，分差 10.8；全部产品按分数降序且 `rank` 连续。
- 仅改变设计偏好：classic → `tyeso-600` 86.3；modern → `tyeso-750` 89.8；摘要与理由同步变化，设计分项分别为 10.0 与 raw 1.0。
- 仅改变优先因素（固定 30-50 / classic / sports+outdoor）：durability+leak → `tyeso-sport` **91.1**；durability+capacity → `tyeso-750` **91.8**；`matchedPriorities` 按得分降序（capacity 10 在 durability 9 之前）。
- 答案变化时 `reasons` 标题、预算摘要、`matchedUsage`、`summary` 均随之变化。
- 预算：under-20 → `tyeso-600`，预算分项 `partial`、加权 18.8、`caveat` 匹配 “No starter bottle is under RM20…”；above-50 → `partial`、raw 0.75、加权 22.5、`caveat` 匹配 “No starter bottle is priced above RM50…”，总分低于 100。
- 缺失数据：`tyeso-pastel` 的 durability `null` 按 0 计；无使用场景/优先因素/设计数据的产品只得到预算分；多项优先因素均值中的缺失值被计为 0（惩罚）。
- 平局：总分相同按产品 id 稳定排序且与输入顺序无关；在使用 id 之前优先比较 priority、usage、budget、design 的 raw 分项。
- 不完整答案（缺任一项）返回 `null`；空目录返回 `null`；`describeAnswers` 输出标签正确。

### 2.2 存储服务与 Provider（12 个）

- `STORAGE_KEYS` 为 6 个带 `bottlewise.` 前缀与 `.v1` 后缀的键。
- `readStorage / writeStorage / removeStorage` 往返、缺失返回默认值、非法 JSON 不抛错。
- 校验器：问卷答案（枚举、类型、多选数组）、步骤（0–3 整数范围）、id 数组、显示名称（≤40 字符、trim）、设置（严格布尔形状）。
- `sanitizeAnswers` 去重并移除未知选项。
- `clearBottleWiseStorage` 只删除 BottleWise 键，保留同域其他键。
- 非法/损坏的存储回退为默认设置或安全子集（未知产品 id 被过滤；对比最多 3 个；重复项去重）。
- `AppDataProvider` 重挂载后恢复答案、步骤、收藏、对比、名称与设置。
- 收藏切换/去重；对比切换、最多 3 个与移除；仅重置问卷保留收藏/对比；重置全部恢复到默认且不触碰其他键。

### 2.3 问卷页（4 个）

- Q1 四个预算选项、Q2 四个设计选项全部可点击并选中；未选择时 `Next` 显示 `role="alert"` 阻止前进；第 1 步为 `Back to Home`，其余为 `Previous`。
- Q3 五个使用场景、Q4 七个优先因素全部可作为多选切换（可取消），选齐后到达 Result。
- 单选框组支持方向键、Home、End 切换并移动焦点（含循环）。
- 选择与步骤持久化；重挂载后恢复到同一题并保留已选；重置先确认，取消不变，确认后只清问卷数据并保留收藏/对比。

### 2.4 结果页（6 个）

- 无完整答案时显示 “No recommendation yet” 空状态与问卷链接。
- 完整 Part 1/2/3：三个标签页及对应 `tabpanel`；Top match `TYESO 750 ml Insulated Bottle` 98.3；匹配的优先因素；局限性；分项卡 30.0 / 25.0 / 33.3 / 10.0 pts；理由、优势、劣势、规格、缺失/未核实提示、答案回显；备选 87.5 / 71.8 / 64.8 与分差 −10.8 / −26.5 / −33.5；“Back to top pick” 回到 Part 1。
- Top pick 的收藏与对比切换及 `role="status"` 反馈。
- 备选产品的 `Compare` / `Add to Favorites`；`Restart Recommendation` 确认取消不变，确认后清空答案与步骤但保留收藏/对比。
- 更换答案为另一组时：`TYESO 600 ml` 85.5；pastel 备选带缺失 durability 说明；若选 pastel 设计并以 durability 为优先因素则优先分项 28.0 pts、设计分项 5.0 pts（部分匹配文本）。
- under-20 预算提示：`tyeso-600` 79.3 并显示预算 caveat。

### 2.5 其余页面（19 个）

- **Home**：精确主标题 “Sip smarter, stay hydrated.”、`Start AI Recommendation` 与 `Explore Products` CTA、特色产品、页面链接，以及 “Demo product information for academic project purposes.” 提示。
- **导航与 404**：6 项桌面与移动导航、激活态；未知路由显示 404 页面。
- **Explore**：按品牌/名称搜索与空状态；类别 + 设计 + 预算 + 价格区间组合筛选；按价格升/降序；按保存答案的匹配分排序；清除筛选恢复全部；卡片匹配徽标；收藏切换；对比上限 3 个。
- **Product Details**：2 张图库缩略图切换；规格、优缺点、验证状态；收藏/对比添加与移除及反馈链接；`Not provided — …` 缺失 durability；返回 Explore；未知 id 空状态。
- **Compare**：空状态 → 快速添加 1 款 → “One more bottle needed” → 选择第 2 款 → 11 行对比表、价格、容量、热/冷、durability 缺失 “Not specified”、用途适配；第 3 款后选择框禁用；移除回到 1 款；清空确认（拒绝/接受）；重挂载持久化与 `Your match` 徽标。
- **Favorites**：空状态链接；已保存卡片；单个移除；清空确认（拒绝/接受）与状态反馈。
- **Profile**：访客模式；保存/trim 显示名称并重挂载恢复；空状态；已保存推荐摘要、答案、收藏与对比概览。
- **Settings**：偏好开关应用到 `<html>` 且重挂载持久化；数据集说明；应用信息；列出 6 个存储键；重置问卷（确认，保留收藏/对比）；分别清空收藏与对比（确认）；全部重置先拒绝后确认，清空 BottleWise 数据并保留无关键 `other.website`。

## 3. 浏览器回归（headless Edge + CDP）

**说明**：回归使用临时 Node 脚本 `C:\Users\NITRO\AppData\Local\Temp\opencode\bw-cdp-regression.cjs`，通过 Edge DevTools Protocol 驱动 `vite preview` 生产构建（`http://127.0.0.1:4173`）。该脚本与截图位于临时目录，**不属于仓库**，也不是可重复运行的 CI 套件。结果写入 `bw-regression-result.json`：`passes: 353`、`failures: []`、`consoleErrors: []`、`exceptions: []`、`nativeDialogs: []`。

### 3.1 布局巡检（10 条路由 × 3 种视口）

路由：`/`、`/recommendation`、`/result`、`/explore`、`/product/tyeso-600`、`/compare`、`/favorites`、`/profile`、`/settings`、`/missing-page`；视口：390×844、768×1024、1440×900。

- 页面级横向溢出（`documentElement.scrollWidth > clientWidth`）为 0；无未裁剪的超宽元素。
- `<1024px`（手机 + 平板）显示 6 项底部导航、隐藏桌面导航；导航项无重叠、文字不裁剪、每项触控高度 ≥44px；`≥1024px` 显示 6 项桌面导航 + 头部 CTA，导航不溢出。
- 当前路由对应的导航项恰好 1 个激活（`aria-current="page"`）；每页有且仅有 1 个 `h1`；未知路由渲染 404。
- 手机端筛选 chips 与主要按钮触控高度达标。

### 3.2 端到端流程（390×844 为主，另含 768×1024 与 1440×900 检查）

1. **问卷**：逐步触发必填校验 → 完成 Q1–Q4 → Q2 与 Q4 刷新续答并保持步骤/选中 → 提交进入结果。
2. **结果**：问卷填写的 `RM30–RM50 / Modern / Outdoor activities + Daily use / Capacity + Cold retention` 进入结果页后显示 `TYESO 750 ml Insulated Bottle` **95.8**（两项使用场景 outdoor 10 + daily 8 取平均 9/10 → 22.5 pts），分项 30.0 / 22.5 / 33.3 / 10.0；Part 1 收藏/对比反馈；Part 2 环形分数标签与 4 项分项；Part 3 备选 85.0 / 75.6 / 69.8 按分数与分差（−10.8 / −20.2 / −26.0）排序、备选收藏/对比、返回顶部；标签切换。
3. **Explore**：匹配分排序（4 个徽标降序）、搜索 “Pastel”、`Above RM50` 空状态、`Clear all filters` 恢复全部、进入详情。
4. **Product Details**：`tyeso-600` 图库切换（第 2 张图 alt）、验证状态 3 项 illustrative、12 项规格行、对比 + 收藏切换、移除收藏；`tyeso-pastel` durability 显示 `Not provided — …`；未知产品空状态。
5. **Compare**：加入 3 款 → 11 行表格、`Your match` 徽标、选择框禁用、表格容器内部横向滚动且页面不溢出（手机/平板/桌面）；移除 600 剩 2/3；添加 pastel → durability 单元格 `Not specified`；清空确认拒绝/接受；单款提示与再添加；刷新后持久化。
6. **Favorites**：2 张卡片 → 清空确认拒绝/接受 → 空状态。
7. **Profile**：访客模式、已保存推荐摘要、答案摘要、收藏空状态与 2 项对比概览、`Open comparison (2/3)`；显示名称保存与重载恢复。
8. **Settings**：6 个存储键、偏好开关与重载持久化、空列表按钮禁用、列表摘要（Favorites (0) / Comparison list (2/3)）、`Clear comparison` 确认拒绝/接受与反馈、`Reset all` 先拒绝后确认；重置后 6 个 BottleWise 键清除、偏好属性移除、无关键 `other.website` 保留。
9. **重置后空状态**：`/result`、`/favorites`、`/compare`、`/recommendation` 均正确显示空/初始状态；问卷部分答案立即保存。
10. **答案变化**（通过 localStorage 写入已保存答案并重新加载 `/result`）：`30-50 / sport / sports / durability + leak` → `TYESO Sport Lid Insulated Bottle` **98.3**（Durability 10/10、Leak-proof design 9/10）；`Restart Recommendation` 拒绝确认后仍保留该答案（design 仍为 sport）。

### 3.3 验证过程中发现并修复的问题

| 问题 | 修复 |
| --- | --- |
| 手机端 Explore 筛选 chips 高度约 37px，触控偏小 | 在 `enhancements.css` 为 `.filter-chip` 增加 `display: inline-flex; min-height: 40px; align-items: center; justify-content: center;` |
| Compare 添加下拉框在 390px 下被长 `<option>` 文本撑出面板并造成页面横向溢出 | `.select-field` / `select` 设置 `min-width: 0; max-width: 100%; width: 100%; text-overflow: ellipsis`；满 3 款提示缩短为 “Three selected — remove one first”；回归脚本新增下拉框位于面板内的断言 |
| 平板（768px）底部导航被拉满整行宽度，视觉上过于分散 | `base.css` 在 640–1023px 将 `.mobile-nav` 居中并限制宽度为 `min(560px, 100% - 32px)` |
| 回归脚本自身最初有 5 处错误预期（非应用缺陷）：两项使用场景应取平均（95.8 而非 98.3）、sport+durability+leak 为 98.3（leak 为 9/10）、Profile 对比概览在清空收藏后仍保留 2 项对比、移除按钮使用完整产品名、Part 3 标签文本 | 修正临时脚本并重新运行至 353/353 通过 |
| 最终交付核对发现 Q2 设计选项文字/第 4 项与要求不完全一致（原 classic/pastel/sport/travel 描述） | 统一为 `TYESO Classic / Sport / Pastel / Modern`（内部值 classic/sport/pastel/modern），同步更新产品设计族分数、存储校验、测试与文档；推荐分数逻辑保持等价 |
| 最终交付核对发现 Compare 缺失值文字为 `Not provided`，未使用要求的 `Not specified` | Compare 页两种缺失值渲染与说明文字统一改为 `Not specified`；Product Details 保留原 `Not provided — …` 说明 |
| 界面未出现要求的演示声明原文 | `PRODUCT_DATA_NOTICE` 开头加入 “Demo product information for academic project purposes.”，首页、探索、详情、对比、结果、资料与设置等页面统一展示 |

### 3.4 截图存证（临时目录，未纳入仓库）

`bw-reg-mobile-home.png`、`bw-reg-mobile-result-part1.png`、`bw-reg-mobile-result-part1-actions.png`、`bw-reg-mobile-result-part2.png`、`bw-reg-mobile-result-part3.png`、`bw-reg-mobile-result-sport.png`、`bw-reg-mobile-explore.png`、`bw-reg-mobile-explore-empty.png`、`bw-reg-mobile-explore-score.png`、`bw-reg-mobile-product.png`、`bw-reg-mobile-compare.png`、`bw-reg-mobile-compare-2.png`、`bw-reg-mobile-compare-fixed.png`、`bw-reg-mobile-favorites.png`、`bw-reg-mobile-profile.png`、`bw-reg-mobile-settings-large.png`、`bw-reg-tablet-home.png`、`bw-reg-tablet-explore.png`、`bw-reg-tablet-result.png`、`bw-reg-tablet-compare.png`、`bw-reg-desktop-home.png`、`bw-reg-desktop-home-final.png`、`bw-reg-desktop-result.png`、`bw-reg-desktop-explore.png`、`bw-reg-desktop-compare.png`。

已人工查看代表性截图（手机 Home / Result 三段 / Compare / Settings 大字号、平板 Home、桌面 Result / Compare 等）：卡片、分项拆解、备选列表、示例数据提示、底部导航与对比表格布局正常，无重叠或截断。

## 4. 复现步骤

```powershell
cd "C:\Users\NITRO\OneDrive\Documents\Default Project\BottleWise_WebApp"
npm.cmd install
npm.cmd run test:run
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview   # http://localhost:4173/
```

## 5. 未覆盖 / 已知测试限制

- **无仓库内 E2E / 浏览器测试**：Edge CDP 回归脚本是临时验证工具，未纳入仓库，也没有 CI 工作流；后续可引入 Playwright 并接入 CI。
- **无自动化无障碍审计**（如 axe）与视觉回归快照；无障碍目前依赖语义化实现、键盘测试与人工检查。
- **仅验证了 Microsoft Edge（Chromium）**；未在 Firefox、Safari、真实移动设备上运行。
- **LocalStorage 不可用 / 配额已满** 的降级路径有单元级校验，但没有在真实禁用存储的浏览器环境中端到端验证。
- 未对 `dist/` 产物做独立部署环境（如 GitHub Pages 子路径）验证；`BrowserRouter` 部署到静态托管时需要 SPA 回退配置。
- 商品数据为示例数据，测试验证的是规则与交互一致性，不代表真实商品性能或价格准确性。
