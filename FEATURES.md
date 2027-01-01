# BottleWise 功能清单

本文档按页面列出 BottleWise MVP 已实现的功能、交互状态、响应式与可访问性处理。所有功能均有自动化测试或浏览器回归覆盖（见 [TEST_REPORT.md](./TEST_REPORT.md)）。

## 全局外壳（AppShell）

- **品牌**：BottleWise 标识与文字，点击回到 `/`。
- **主导航（6 项）**：Home `/`、Explore `/explore`、Compare `/compare`、Favorites `/favorites`、Profile `/profile`、Settings `/settings`。
- **桌面端（≥1024px）**：顶部导航 + 头部 CTA（`Find my bottle` → `/recommendation`）；导航使用 React Router `NavLink`，当前页自动带 `is-active` 类与 `aria-current="page"`。
- **移动/平板（<1024px）**：底部固定导航（6 列，图标 + 标签），每个链接触控高度 ≥44px；640–1023px 居中限宽 560px，≤380px 进一步收紧；不会与页面内容重叠（主内容预留底部内边距）。
- **跳转与页脚**：提供 `Skip to main content` 跳转链接；页脚展示品牌与示例数据提示。
- **路由变化**：自动滚动到顶部；`usePageTitle` 更新 `document.title`。
- **错误兜底**：`ErrorBoundary` 捕获渲染异常并给出可恢复界面。
- **颜色与形态**：白色 / 米色 / 浅蓝搭配，圆角卡片、柔和阴影、药丸标签；`prefers-reduced-motion` 与手动「减少动效」偏好均生效。
- 装饰性图标全部 `aria-hidden`；没有无功能的装饰按钮。

## 1. Home (`/`)

- 主视觉卡片：眉题 “Local-first bottle finder MVP”、**精确主标题 `Sip smarter, stay hydrated.`**、介绍文案。
- 两个主 CTA：`Start AI Recommendation` → `/recommendation`；`Explore Products` → `/explore`。
- 信任要点：规则透明、本机保存、示例数据提示。
- 主视觉中展示经典款产品图。
- 「4-question fit check / Explore and compare / Keep your shortlist」三张功能收益卡。
- 「Everything in BottleWise」快捷入口：Explore、Compare、Favorites、Profile、Settings（另含问卷入口）。
- 「Featured products」：4 款产品卡片（可收藏、进入详情）。
- 「From quick answers to a clearer shortlist」三步流程说明 + 底部 CTA。
- 示例数据提示条（`PRODUCT_DATA_NOTICE`，以 “Demo product information for academic project purposes.” 开头）。

## 2. Questionnaire (`/recommendation`)

- **4 个问题**：
  1. **Q1 预算**（单选）：`Under RM20`、`RM20–RM30`、`RM30–RM50`、`Above RM50`。
  2. **Q2 设计**（单选）：4 个带 TYESO 图片的选项卡（TYESO Classic / Sport / Pastel / Modern，对应值 classic / sport / pastel / modern），可访问名称包含图片 alt 与标签。
  3. **Q3 使用场景**（多选 5 项）：Daily use、Sports、Keeping drinks hot or cold、University or office、Outdoor activities。
  4. **Q4 优先因素**（多选 7 项）：Heat retention、Cold retention、Leak-proof design、Capacity、Material quality、Durability、Appearance and design。
- **交互**：整张选项卡可点击；单选为 radio 语义（`role="radio"` + `aria-checked`），多选为复选语义；选中态清晰（边框、底色、勾选图标）；可返回上一步修改答案。
- **步骤导航**：进度条与 “Question X of 4”；第 1 步按钮为 `Back to Home`，之后为 `Previous`；前 3 步为 `Next`，最后一步为 `Get My Recommendation`。
- **必填校验**：未选择时阻止前进，显示内联错误（`role="alert"`）；多选至少 1 项。
- **键盘可访问性**：选项为原生 `<button>`，单选框组支持方向键、Home、End 直接切换选项并移动焦点；多选组中方向键 / Home / End 只移动焦点，Space/Enter 切换选中；焦点样式可见。
- **持久化与续答**：每次选择立即保存答案与当前步骤；刷新或重新打开后回到相同步骤并恢复已选内容；侧栏 “Fit summary” 实时回显所有答案，完整作答后显示 `View current result` 入口。
- **重置**：`Reset answers`（侧栏图标按钮 `aria-label="Reset all questionnaire answers"`）带确认对话框；确认后只清空问卷答案与步骤，保留收藏与对比；取消则不变。
- 完成后跳转 `/result`，结果由已保存答案实时计算。

## 3. Result (`/result`)

- 未完成问卷时显示空状态与前往问卷的入口（不渲染假结果）。
- 三段相连内容，通过标签页切换（原生按钮，`aria-label="Part 1: Top recommendation"` 等，`role="tab"` / `aria-selected` / `aria-controls` 对应 `tabpanel`；可用 Tab 聚焦后按 Enter/Space 切换）：
  1. **Part 1 · Top recommendation**：产品图、匹配徽标（如 `98.3/100 match`）、名称、摘要、匹配的优先因素与使用场景标签、局限性提示、示例数据提示、按钮 `View Product Details`、`Continue to analysis`、`Add to Favorites` / `Saved to Favorites`、`Add to compare` / `Remove from compare`，带 `role="status"` 反馈。
  2. **Part 2 · Why it fits**：环形/分数展示（`aria-label="Rule-based match score … out of 100"`）、4 项权重拆解卡（Budget compatibility 30%、Usage suitability 25%、Priority matching 35%、Design preference 10%，显示各项得分 `xx.x pts` 与状态）、匹配理由、优势、劣势与权衡、重要规格、缺失/未核实信息提示、「What BottleWise used」答案回显。
  3. **Part 3 · Alternatives**：其余 3 款产品按分数排名，显示分数与与第一名的分差、优缺点摘要、`Compare` / `Add to Favorites` 切换、`Add top pick to Favorites` / `Compare top pick`、`Restart Recommendation`（确认后清空答案与步骤，保留收藏/对比）。
- 结果完全由引擎根据答案计算：改答案后分数、理由、缺失信息提示与备选顺序都会变化。

## 4. Explore (`/explore`)

- 搜索框：按产品名称或品牌实时搜索（如 “Pastel”、“TYESO”），带清除按钮。
- 筛选：类别（Everyday / Travel / Sport / Lifestyle）、设计族（TYESO Classic / Sport / Pastel / Modern）、预算档位、价格区间（最低价 / 最高价数字输入），可与搜索组合。
- 排序：Featured（默认）、Price: low to high、Price: high to low、Match score（依据已保存问卷答案；没有完整答案时回退为 Featured 并在下拉中同步显示）。
- 结果计数 “X of 4 bottles”、已激活筛选数量、`Clear all filters` 一键清空。
- 产品卡片（`ProductCard`）：图片、品牌、名称、示例价格、容量/类别标签、简评、获取详情链接、收藏切换、加入/移除对比；对比已满 3 个时显示提示（`Compare list is full (3 max). Remove one first.`）。
- 已保存答案时卡片显示匹配分徽标（如 `98.3/100 match`）。
- 无结果时显示清晰空状态与清除筛选按钮。
- 筛选 chips 触控高度 ≥40px，移动端无横向溢出。

## 5. Product Details (`/product/:id`)

- 未知 id 显示空状态（含返回 Explore / 问卷入口）。
- 图片画廊：图片存在时显示缩略图切换（`tyeso-600` 有 2 张图，其余 1 张），带 alt 文本。
- 头部：品牌、名称、价格（标注 illustrative）、验证状态（`Price / Specs / Performance` 均为 illustrative / unverified）、类别与设计族标签。
- 描述、规格表：容量、材质、保温（insulation）、盖子（lid）、重量、适用场景、设计族。
- 性能概览：热保温、冷保温、防漏、容量、材质、外观、耐用性（缺失显示 `Not provided`，如 pastel 的 durability）。
- 优点 / 缺点列表、数据提示条。
- 操作：`Add to Favorites` / `Saved to Favorites — remove`、`Add to comparison` / `Remove from comparison`（满 3 个时提示），操作反馈 `role="status"`；对比添加成功后提供前往 Compare 的链接。
- 返回 Explore 及问卷/结果等导航链接。

## 6. Compare (`/compare`)

- 至少 2 款产品才能生成对比；最多 3 款。
- **0 款**：空状态 + 快速添加卡片网格（`.quick-add-card`）+ 前往 Explore。
- **1 款**：展示已选 1 款 + 提示 “One more bottle needed”，可从下拉选择第 2 款或使用快速添加卡片。
- **≥2 款**：对比表格（11 行）：Price、Capacity、Material、Heat retention、Cold retention、Leak-proof design、Durability、Usage suitability、Insulation、Lid、Design family；同时列出示意价格、验证/缺失说明。
- 缺失值：明确显示 `Not specified` 徽标（如 pastel 的 Durability），不伪装成满分。
- 已保存问卷答案时，在对应产品列显示 `Your match` 徽标。
- 控制区：已选 chips（`Remove <full name> from comparison`）、添加下拉（3 款已满时禁用并提示 “Three selected — remove one first”）、`Clear all` 带确认。
- 持久化：对比列表保存在 `bottlewise.compare.v1`，刷新后恢复。
- 响应式：小屏时表格在 `.compare-table-wrap` 内横向滚动，页面本身不横向溢出；添加下拉不会撑出面板。

## 7. Favorites (`/favorites`)

- 空状态：说明 + 前往 Explore / 问卷入口。
- 已收藏：产品卡片网格（含匹配分徽标、移除收藏、加入对比、查看详情）。
- `Clear favorites` 带确认；逐个移除即时生效并有状态反馈。
- 持久化于 `bottlewise.favorites.v1`。

## 8. Profile (`/profile`)

- **明确访客模式**：显示 “Guest mode”、“No account · no sign-in · no fake authentication”，无登录表单或伪造账号。
- 显示名称：可选、最多 40 字符、保存在本机（`bottlewise.profileName.v1`），保存/清除有状态反馈，重载后恢复；未设置时显示 `Guest explorer`。
- 「Your current match」：已完整作答时显示已保存推荐摘要（图片、匹配分徽标、名称、摘要、View full result / Edit answers）；未完成时显示引导空状态。
- 统计卡：收藏数、对比数、问卷状态（Ready / Incomplete）。
- 「Saved questionnaire answers」：预算、设计、使用场景、优先因素回显（未选显示 Not selected yet）。
- 「Favorites overview」与「Comparison overview」：空状态或列表；对比概览显示 `Open comparison (n/3)`；管理入口链接到 Settings。
- 本地数据提示与示例数据提示。

## 9. Settings (`/settings`)

- **App preferences**：两个开关 `Reduce motion`、`Larger text`（原生 `<input type="checkbox">` 包在 `<label>` 内，键盘与读屏语义自然），立即作用于 `<html data-reduce-motion data-large-text>` 并持久化到 `bottlewise.settings.v1`，重载后恢复。
- **Questionnaire data**：`Reset questionnaire` 带确认（仅清答案与步骤，保留收藏/对比）。无答案时按钮禁用。
- **Favorites (n)**：列出已收藏产品（查看详情）、逐个移除、`Clear favorites` 带确认、空列表时按钮禁用。
- **Comparison list (n/3)**：列出对比产品、逐个移除、`Clear comparison` 带确认、空列表时按钮禁用。
- **Application information**：应用名称、版本/模式说明、数据来源与示例数据提示。
- **localStorage keys**：列出全部 6 个 BottleWise 键名（`bottlewise.*.v1`）。
- **Danger zone**：`Reset all local data` 带确认；清空全部 BottleWise 键、恢复默认设置并移除 `<html>` 偏好属性，保留同域其他 LocalStorage 键；完成后页面各列表显示空状态并有状态反馈。

## 10. Not Found (`*`)

- 清晰 404 信息与返回 Home / Explore / 问卷的链接。

## 通用状态与可访问性

- **状态覆盖**：加载由同步 LocalStorage 读取避免闪烁；空状态、错误/校验状态、确认对话框、操作反馈（`role="status"`）、错误提示（`role="alert"`）齐备。
- **确认**：所有破坏性操作（重置问卷、清空收藏、清空对比、全部重置、重启推荐）均先确认，取消不改变数据。
- **语义与键盘**：跳转链接为原生 `<a>`/`<Link>`；按钮为原生 `<button>`；表单控件有 label；标签页与选项组具备 ARIA 角色与键盘支持；图片有 alt 或 `aria-hidden`；焦点环可见。
- **响应式**：390×844、768×1024、1440×900 下无页面级横向溢出或控件重叠；触控目标大小合适。
- **字体与动效偏好**：支持系统 `prefers-reduced-motion` 与手动减少动效；大字号模式使用相对单位缩放并保持布局不溢出。
