# 推荐逻辑说明（Recommendation Logic）

BottleWise 的推荐引擎位于 `src/features/recommendation/engine.ts`，是**纯函数、确定性、可解释的规则系统**，不调用任何外部 AI 服务（界面中的 “AI Recommendation / AI Smart Recommendation” 只是产品名称）。同一组答案和同一份产品目录始终产生相同的结果。

## 1. 输入与输出

**输入**

- `answers: QuestionnaireAnswers`
  - `budget: BudgetBand | null`（`under-20 | 20-30 | 30-50 | above-50`）
  - `design: DesignPreference | null`（`classic | sport | pastel | modern`）
  - `usage: Usage[]`（`daily | sports | temperature | work | outdoor`，至少 1 项）
  - `priorities: Priority[]`（`heat | cold | leak | capacity | material | appearance | durability`，至少 1 项）
- `catalogue: Product[]`（当前为 `src/data/products.ts` 的 4 款示例产品）

**完整性要求**：`hasCompleteAnswers(answers)` 要求预算、设计均非空，且使用场景、优先因素各至少 1 项。不完整时 `generateRecommendations` / `generateRecommendation` / `scoreProduct` 返回 `null`；结果页据此显示 “No recommendation yet” 空状态，而不是编造分数。

**输出**（`RecommendationOutcome`）

| 字段 | 说明 |
| --- | --- |
| `top` | 排名第 1 的 `ScoredProduct` |
| `alternatives` | 其余产品（按相同规则排序） |
| `all` | 全部已评分产品（含 `rank`，从 1 开始） |
| `answers` | 本次计算使用的答案副本 |
| `weights` | 权重表 `{ budget: 0.3, usage: 0.25, priority: 0.35, design: 0.1 }` |

每个 `ScoredProduct` 包含：`product`、`rank`、`score`（0–100，1 位小数）、`scoreBreakdown`（4 个 `ScoreComponent`）、`reasons`（最多 5 条）、`summary`、`strengths`、`mismatches`、`missingInfo`、`matchedPriorities`、`matchedUsage`、`caveat`。

## 2. 权重与总分

| 维度（`key`） | 界面标签 | 权重 | 满分 |
| --- | --- | --- | --- |
| `budget` | Budget compatibility | 30% | 30.0 |
| `usage` | Usage suitability | 25% | 25.0 |
| `priority` | Priority matching | 35% | 35.0 |
| `design` | Design preference | 10% | 10.0 |

对每个产品：

1. 各维度先计算原始匹配率 `raw ∈ [0, 1]`。
2. 各维度加权分 `weightedScore = roundTo(raw × weight × 100, 1)`（四舍五入到 1 位小数，`+1e-9` 容差用于吸收二进制浮点误差）。
3. 总分 `score = roundScore(Σ weightedScore)`，即**四项已四舍五入的分项分之和**，再四舍五入到 1 位小数。这保证界面上展示的分项分相加等于总分（引擎测试对每个场景校验 `sum(weightedScore) ≈ score`）。
4. `formatScore(score)` 使用 `toFixed(1)`，界面显示为 `xx.x/100`。

`rawScore` 在组件中以 4 位小数保存（`roundTo(raw, 4)`），用于展示与平局比较。

## 3. 各维度评分规则

### 3.1 预算兼容性（30%）

预算区间（`BUDGET_RANGES`，单位 RM）：

| `budget` | 标签 | 区间 |
| --- | --- | --- |
| `under-20` | Under RM20 | `[0, 20)` |
| `20-30` | RM20–RM30 | `[20, 30]` |
| `30-50` | RM30–RM50 | `[30, 50]` |
| `above-50` | Above RM50 | `(50, 100]` |

`isPriceInBudgetBand(price, band)` 与上述边界一致（例如 RM30 同时属于 `20-30` 与 `30-50`；RM50 属于 `30-50`，不属于 `above-50`）。

设产品示意价 `price = product.priceValue`：

1. **在区间内**：`raw = 1`，`status = match`，加权 `30.0`。摘要：“{priceLabel} fits your {budget label} budget (illustrative price).”
2. **低于区间下限**（`price < range.min`）：`raw = 0.75`，`status = partial`，加权 `22.5`。当 `budget = above-50` 时附带 `caveat`：“No starter bottle is priced above RM50 in the illustrative catalogue, so budget fit is capped at partial.”
3. **高于区间上限**：
   - `over = price - range.max`
   - `span = max(range.max - range.min, 20)`（`20-30` 档因跨度为 10，使用最小跨度 20）
   - `raw = clamp(1 - (over / span) × 0.75, 0.2, 0.9)`
   - `status = raw >= 0.5 ? partial : mismatch`
   - `caveat`：若 `budget = under-20` → “No starter bottle is under RM20, so this is the closest budget-aware option in the illustrative catalogue.”；否则 → “{shortName} is about RM{over} over your {budget label} range (illustrative price).”

因为示例目录最便宜为 RM30、最贵为 RM35：选 `Under RM20` 时所有产品都超预算（600 ml 超 RM10 → `raw = 1 - 10/20×0.75 = 0.625` → `18.8 pts`）；选 `Above RM50` 时所有产品都低于区间（`raw = 0.75` → `22.5 pts`）。引擎会给出部分匹配与明确提示，而不是假装存在完美预算匹配。

### 3.2 使用场景适配（25%）

- 产品有 `usageScores: Record<Usage, number | null>`（0–10 的示例分数）。
- 对所选 `usage` 列表：
  - `raw = Σ(score_i ?? 0) / (所选数量 × 10)`；**缺失（`null`）按 0 计入分子**；若所有所选场景都缺失，`raw = 0` 且 `status = missing`。
  - 加权分 `= roundTo(raw × 25, 1)`。
- 状态阈值（`rawToStatus`）：`raw ≥ 0.75 → match`，`raw ≥ 0.5 → partial`，否则 `mismatch`。
- `details` 逐项列出 “{场景}: {score}/10 (illustrative)” 或 “{场景}: not provided”。

### 3.3 优先因素匹配（35%）

- 产品有 `priorities: Record<Priority, { score: number | null; summary: string }>`。
- 对所选 `priorities` 列表：
  - `raw = Σ(score_i ?? 0) / (所选数量 × 10)`（缺失按 0 计入）；全部缺失时 `raw = 0` 且 `status = missing`。
  - 加权分 `= roundTo(raw × 35, 1)`。
- 注意：优先因素权重最高（35%），因此同一组预算/设计/场景下更改优先因素可能改变第一名（见 §6 测试场景 8 与 9）。
- `tyeso-pastel` 的 `durability.score = null`：当用户选择 Durability 时，该产品在此项得 0 分，并在 `missingInfo` 中显示 “Durability is not provided in the illustrative data for TYESO Pastel.”，不会被当作满分。

### 3.4 设计偏好（10%）

- 产品有 `designScores: Record<DesignPreference, number | null>`（0–10）。
- `raw = score / 10`；`null` → `raw = 0`、`status = missing`、加权 `0.0`。
- 加权分 `= roundTo(raw × 10, 1)`。
- `details` 同时给出用户偏好与产品所属设计族，便于解释。

### 3.5 四维设计族分数一览（示例数据）

| 设计偏好 | tyeso-600 | tyeso-750 | tyeso-sport | tyeso-pastel |
| --- | --- | --- | --- | --- |
| classic | 10 | 6 | 4 | 6 |
| sport | 4 | 7 | 10 | 3 |
| pastel | 5 | 3 | 5 | 10 |
| modern | 4 | 10 | 7 | 3 |

## 4. 状态、缺失值与兜底

- **状态枚举**：`match` / `partial` / `mismatch` / `missing`。界面用不同样式与文字呈现，用户能看到每个维度是“匹配 / 部分匹配 / 不匹配 / 无数据”。
- **缺失数据绝不算满分**：`null` 在优先因素与使用场景的均值中按 0 计，在设计维度直接得 0；只有“预算”总有示例价格可评估。
- **无完整匹配时的兜底**：若某产品在所有已选优先因素/使用场景上得分为 0 且没有正向理由，`reasons` 回退为 “Best available overall fit”；`summary` 说明没有单一强匹配，这是基于综合示例分数的折中方案。引擎仍会对全部产品评分并排名，不会返回空结果（只要问卷完整且目录非空）。
- **`caveat`**：当前仅来自预算评估（无符合预算带的示例产品时说明原因）。
- **`missingInfo`**：逐条列出所选优先因素、使用场景或设计偏好在产品示例数据中缺失的项。
- **`mismatches`**：预算部分匹配/不匹配、设计 `raw < 0.5`、使用场景得分 `< 6`、优先因素得分 `< 6`（仅非缺失项）。
- **`strengths`**：预算匹配、设计 `raw ≥ 0.8`、使用场景得分 `≥ 7`、优先因素得分 `≥ 8`。
- **`reasons`**（按顺序生成，最多 5 条）：
  1. 预算匹配（“Fits your budget”）或部分匹配（“Closest available budget fit”）；
  2. 设计 `rawScore ≥ 0.7`（“Matches your bottle design preference”）；
  3. 得分最高的使用场景（`score ≥ 7`，仅 1 条，如 “Good fit for outdoor activities”）；
  4. 优先因素得分 `≥ 6` 的前 3 项（按得分降序，如 “Matches your capacity priority”）；
  5. 若以上都没有，追加兜底理由 “Best available overall fit”。
- **`matchedPriorities` / `matchedUsage`**：仅包含得分 `≥ 7` 的已选项，按得分降序（同分保持用户选择顺序），并带 `rating`：`strong`（≥ 8）、`moderate`（≥ 6）、`weak`（< 6）、`missing`（`null`）。

## 5. 排序与平局规则

`generateRecommendations` 对全部产品评分后按以下顺序确定性排序：

1. 总分 `score` 降序；
2. 优先因素 `rawScore` 降序；
3. 使用场景 `rawScore` 降序；
4. 预算 `rawScore` 降序；
5. 设计 `rawScore` 降序；
6. 产品 `id` 升序（`localeCompare`）。

因此平局结果与目录输入顺序无关；调整目录顺序不会改变同分产品的相对排名。

## 6. 示例数据（仅用于说明计算，全部为 illustrative）

| id | 短名 | 示意价格 | 预算带 | 容量 | 设计族 | heat | cold | leak | capacity | material | appearance | durability |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tyeso-600` | TYESO 600 ml | Around RM30（30） | 20-30 | 600 ml | classic | 8 | 7 | 8 | 6 | 8 | 8 | 8 |
| `tyeso-750` | TYESO 750 ml | Around RM35（35） | 30-50 | 750 ml | modern | 8 | 9 | 7 | 10 | 8 | 6 | 9 |
| `tyeso-sport` | TYESO Sport Lid | Around RM32（32） | 30-50 | 750 ml | sport | 7 | 8 | 9 | 8 | 7 | 7 | 10 |
| `tyeso-pastel` | TYESO Pastel | Around RM34（34） | 30-50 | 600 ml | pastel | 7 | 6 | 7 | 5 | 9 | 10 | **null** |

使用场景分数（0–10）：

| id | daily | sports | temperature | work | outdoor |
| --- | --- | --- | --- | --- | --- |
| `tyeso-600` | 9 | 6 | 8 | 9 | 6 |
| `tyeso-750` | 8 | 8 | 8 | 6 | 10 |
| `tyeso-sport` | 7 | 10 | 7 | 5 | 9 |
| `tyeso-pastel` | 9 | 5 | 7 | 8 | 5 |

> 这些价格、容量、材质与分数均未经独立核实；`null` 表示未提供。

## 7. 已测试的答案组合与结果（与 `engine.test.ts` 一致）

下表 12 组组合均来自 `generateRecommendations` 的实际测试（`src/features/recommendation/engine.test.ts`）：其中 11 组是 `it.each` 场景表，另 1 组（#9）是“仅改变优先因素”动态测试中的组合。覆盖不同预算、设计、单/多使用场景与单/多优先因素：

| # | 预算 | 设计 | 使用场景 | 优先因素 | 第一名 | 分数 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 30-50 | modern | outdoor | capacity, cold | tyeso-750 | 98.3 |
| 2 | 20-30 | classic | daily, work | leak, material | tyeso-600 | 90.5 |
| 3 | 30-50 | sport | sports | durability, leak | tyeso-sport | 98.3 |
| 4 | 30-50 | pastel | daily, work | appearance, material | tyeso-pastel | 94.6 |
| 5 | under-20 | classic | daily, work | material, leak | tyeso-600 | 79.3 |
| 6 | above-50 | modern | outdoor | capacity, cold | tyeso-750 | 90.8 |
| 7 | 30-50 | classic | temperature | heat, cold | tyeso-600 | 86.3 |
| 8 | 30-50 | classic | sports, outdoor | durability, leak | tyeso-sport | 91.1 |
| 9 | 30-50 | classic | sports, outdoor | durability, capacity | tyeso-750 | 91.8 |
| 10 | 30-50 | pastel | daily, work | durability | tyeso-600 | 85.5 |
| 11 | under-20 | modern | sports | durability | tyeso-sport | 83.5 |
| 12 | 30-50 | classic | 全部 5 项 | 全部 7 项 | tyeso-600 | 85.5 |

> 表中分数由引擎按 §2 的舍入规则计算（例如 #2 中 RM30 产品在 RM20–RM30 预算内得 30.0，而 RM32/RM34/RM35 的产品分别按超预算比例得 27.0 / 25.5 / 24.4）。`engine.test.ts` 直接断言了 #1 的 98.3 与完整分项及备选顺序、#5 的 79.3、#7 的 86.3、#8 的 91.1、#9 的 91.8、#10 的 85.5，以及仅改变设计偏好时 600（86.3）与 750（89.8）的切换。其余分数已通过临时校验按相同规则核对。

### 7.1 完整算例：30-50 / modern / outdoor / capacity + cold → TYESO 750 ml，98.3/100

| 维度 | 计算 | raw | 加权分（1 位小数） |
| --- | --- | --- | --- |
| 预算 30% | RM35 在 RM30–RM50 内 → 满分 | 1.0 | 30.0 |
| 使用场景 25% | outdoor = 10/10 | 1.0 | 25.0 |
| 优先因素 35% | (capacity 10 + cold 9) / 2 = 9.5/10 → 0.95 | 0.95 | 0.95 × 35 = 33.25 → **33.3** |
| 设计 10% | TYESO 750（modern 设计族）对 modern 偏好 = 10/10 | 1.0 | 10.0 |
| **总分** | 30.0 + 25.0 + 33.3 + 10.0 | | **98.3** |

同一组答案下的其余产品：TYESO Sport Lid **87.5**（−10.8）、TYESO 600 ml **71.8**（−26.5）、TYESO Pastel **64.8**（−33.5）。这些数值在 Result 页 Part 3 与测试中被断言。

### 7.2 缺失数据算例：30-50 / pastel / daily + work / durability

- TYESO 600 ml：预算 30.0 + 使用场景（daily 9、work 9 → 9/10）×25 = 22.5 + durability 8/10×35 = 28.0 + design pastel 5/10×10 = 5.0 → **85.5**，排名第 1。
- TYESO Pastel：30.0 + 使用场景（daily 9、work 8 → 8.5/10）×25 = 21.25 → 21.3 + durability `null` → 0.0 + 10.0 = **61.3**；缺失信息提示 “Durability is not provided…”，排名明显下滑（该组合下 750 为 82.0、sport 为 85.0）。

### 7.3 预算兜底算例：under-20 / classic / daily + work / material + leak

- TYESO 600 ml（RM30，超出 RM20 上限 RM10）：预算 raw = `1 − (10/20)×0.75 = 0.625` → 18.75 → **18.8 pts**（partial）；使用场景 9/10 → 22.5；优先因素 8/10 → 28.0；设计 classic 10/10 → 10.0；总分 **79.3**，并带提示 “No starter bottle is under RM20…”。

## 8. Result 页三段展示与引擎字段的对应

- **Part 1 · Top recommendation**：`top.product` 图片/名称/价格、`formatScore(top.score)` 徽标、`top.summary`、`top.matchedPriorities`、`top.matchedUsage`、`top.caveat`、缺失信息提示，以及收藏/对比操作。
- **Part 2 · Why it fits**：`top.scoreBreakdown`（四项的 `weightPercent`、`weightedScore`、`rawScore`、`status`、`summary`、`details`）、`top.reasons`、`top.strengths`、`top.mismatches`、`top.missingInfo`、产品重要规格与 `describeAnswers(answers)` 回显。
- **Part 3 · Alternatives**：`alternatives`（即 `all.slice(1)`）按名次展示 `score` 与与第一名的分差、摘要、优缺点，以及收藏/对比/重启操作。
- Profile 与 Explore 复用 `generateRecommendations` 计算当前匹配与排序，保证全站结果一致。

## 9. 测试保障

`engine.test.ts` 共 27 个测试，覆盖：

- 权重为 30/25/35/10 且总和为 100%；
- `formatScore` 固定 1 位小数；
- 预算区间边界（19.99/20/30/50/50.01）；
- `it.each` 的 11 组答案组合，以及“仅改变优先因素”测试中额外的 durability + capacity → 750（91.8）组合；
- 98.3 完整分项、备选顺序（sport → 600 → pastel）与分差 10.8；
- 仅改变设计偏好时第一名改变（600 86.3 ↔ 750 89.8）且解释文本变化；
- 仅改变优先因素时第一名改变（durability+leak → sport 91.1；durability+capacity → 750 91.8）且 `matchedPriorities` 按得分降序；
- 答案变化导致 `reasons` / 预算摘要 / `matchedUsage` / `summary` 变化；
- 预算更接近时得分更高，以及 under-20 / above-50 的部分匹配与 `caveat`；
- 缺失的优先因素/使用场景/设计数据按 0 计，多项均值中的缺失值被惩罚；
- 平局按优先级/使用场景/预算/设计分项与产品 id 稳定排序，与输入顺序无关；
- 未完成答案与空目录返回 `null`；
- `describeAnswers` 正确输出标签。

## 10. 局限

- 目录只有 4 款示例产品且没有 RM20 以下 / RM50 以上的选项，因此部分预算档位只能给出部分匹配与提示。
- 所有分数、价格、规格均为示例估计，不是实测性能；推荐结果仅用于演示规则逻辑，不构成购买建议。
- 权重固定为 30/25/35/10，未提供用户自定义权重；没有基于历史行为的学习或协同过滤。
