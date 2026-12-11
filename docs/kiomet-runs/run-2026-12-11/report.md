# 三国博弈实录 — 三个 DeepSeek 指挥官 · 20.6 分钟

> 运行时间：2026-12-11 23:26:36 → 23:47:13（本地 UTC+8），实际时长 **20.6 分钟**
> 模型：`deepseek-v4-flash`（Responses API），3 秒/决策，`max_tokens=300`
> 参战：**魏 Wei**（temp 0.5）· **蜀 Shu**（temp 0.7）· **吴 Wu**（temp 0.9）
> 服务器：`%TEMP%\kiomet-target\debug\server.exe`，`KIOMET_GOD=1`，`--bots 3`，HTTP 8080 / HTTPS 8443
> 原始证据：[game.log](game.log)（4682 行）· [ai_feed.jsonl](ai_feed.jsonl)（1144 条）· [summary.json](summary.json) · [ai_configs.json](ai_configs.json)

---

## 0. 一页摘要

| | 魏 Wei | 蜀 Shu | 吴 Wu |
|---|---|---|---|
| 人格设定 | 谨慎筑防、经济优先 | 守信、合作优先 | 投机、节奏优先 |
| 最终塔数 | 58 | **167** | 106 |
| 最终分数 | 74 | **201** | 130 |
| 峰值兵力伤害 | 395 | **611** | 459 |
| 最终盟友 | 0（末段被两家围） | 1 | 2 |
| 决策次数 | 387 | 386 | 386 |
| 私聊发出 | 368 | 355 | 364 |
| 背刺次数 | 20 | 15 | **46** |

**四句话结论**

1. **没人被打死。** 20.6 分钟、1159 次决策、109 次攻击选择，三家一个都没灭国——赢家是靠"圈地"赢的，不是靠打仗赢的。
2. **扩张压倒作战。** `expand` 占全部动作的 45–59%，`attack` 只有 7–12%。三家的实际对局是"抢空地竞速"，中间夹杂高频但没有后果的宣战。
3. **盟约是廉价的。** 三家共发出 159 次结盟、81 次背刺；第一次背刺发生在开局 **1.6 分钟**，而且是对着 1.5 分钟前刚答应"互不侵犯"的邻居。
4. **科技树被完全无视。** 蜀 386 次决策里 **0 次升级**，魏/吴各只有 19/20 次。结果：整场没有一座火炮/导弹井/发射台，**远程跨格打击这个新功能在真实对局里一次都没被触发**（已用单元测试单独证明它可用，见 §7.2）。

---

## 1. 实验设置

### 1.1 三家配置

```jsonc
// dashboard/ai_configs.json 里的 persona 字段（为排版折行，实际是单行字符串）
{ "name": "Wei", "temperature": 0.5,
  "persona": "You are Wei, the cautious northern state. Fortify and upgrade your economy
              before anything else, avoid early wars, and only attack when your force damage
              clearly exceeds the defense of the target tower. You honour alliances and keep
              your king deep inside your own territory." }
{ "name": "Shu", "temperature": 0.7,
  "persona": "You are Shu, the principled western state. Propose cooperation early and honour
              every alliance you accept; break one only if you are betrayed first. Grow
              steadily, never overextend, and punish betrayers with a slow coordinated push." }
{ "name": "Wu",  "temperature": 0.9,
  "persona": "You are Wu, the opportunistic southern state. Play for tempo: expand aggressively
              into neutral towers, offer alliances whenever convenient, and betray them the
              instant a weakly defended enemy tower or an exposed ruler appears. Speed matters
              more than safety." }
```

同一模型 + 三种人格 + 三档温度，目标是观察"提示词层面的策略差异能否被行为数据看出来"。

### 1.2 AI 每轮看到什么

每次决策向模型投喂一段 JSON 观测（约 3–6 KB）：

- `you`：名字、分数、塔数、供给线数、兵力伤害、阶段（`build`/`pressure`/`attack`）、`king_threat`、王所在塔
- `towers`：每座己方塔的兵种、是否有王、是否产兵、供给线指向
- `frontier`：附近非己方塔（含中立/敌方、估值 `value`）
- `players`：可见玩家（塔数、是否已结盟、是否有待回应的结盟请求）
- `actions`：**当轮合法动作列表**（id + 类型 + 起点 + 终点 + `recommended` + 备注）
- `private_messages`：**只有自己收发的私聊**（最多 8 条、120 秒过期）
- `can_message`：可私聊的指挥官名单

模型只能回一个 JSON：`{"action":"a7","say":"...","to":"Shu"}`。

### 1.3 三家开局

三家开局态势：`expand` 是第一个动作（0.0 分），`supply` 0.1 分，`upgrade` 0.5 分（吴先动手），**结盟 1.4 分，背刺 1.6 分**，第一次真正的攻击（`attack`）4.6 分（蜀），第一次 `wait` 10.9 分（吴），`bombard` 全程未出现。

---

## 2. 时间线

| 时间 | 事件 | 证据 |
|---|---|---|
| 0.1m | 吴→蜀："先互不侵犯"；魏→蜀："分中立区，别冲突" | 见 §6 开局对话 |
| 0.1m | 蜀→吴：**"同意互不侵犯"** | `ai_feed.jsonl` |
| 1.4m | 吴第一次尝试结盟 | `kind: alliance` |
| **1.6m** | **吴背刺蜀**："Alliance served its purpose; your borders are now mine."（盟约达成后 90 秒） | `kind: betray` |
| 1.6m | 同一时刻蜀的发言仍是 **"Alliance holds; expanding toward neutral villages"** —— 它还不知道自己被卖 | 私聊的天然信息差 |
| 2.3m | 蜀第一次背刺吴："Pact no longer serves us." | |
| 2.7m | 魏第一次背刺 | |
| 4.6m | 蜀第一次真正进攻 | `kind: attack` |
| 开局 1–2 分钟内 | 三家先后进入 `attack` 阶段（≥8 塔或 ≥20 兵力伤害），此后全程未回到 `build`（600 余次观测里 `build` 只出现 4 次） | `phase` 字段 |
| 中后期 | 蜀突破 120 塔，一骑绝尘（最终 167） | `state towers=` |
| 10.9m | 吴第一次使用新加的 `wait` 动作 | `kind: wait` |
| 20.5m | 末期：吴劝蜀联手打魏，魏对吴喊"停战"，蜀说"吴在拖时间" | feed 尾部 |

**扩张里程碑顺序**：魏20 → 蜀20 → 吴20 → 吴40 → 蜀40 → **魏40（第三名）** → 蜀80 → 吴80 → 蜀120 → 蜀160。
魏**从未**突破 80 塔——它第三个到 40 塔，之后 16 分钟几乎没有净增长（峰值 59，收尾 58）。

---

## 3. 三家画像

### 3.1 动作直方图（占该 AI 全部动作的比例）

| 动作 | 魏 Wei | 蜀 Shu | 吴 Wu |
|---|---|---|---|
| expand | 180 (47%) | **224 (59%)** | 171 (45%) |
| relocate_ruler | **97 (25%)** | 14 (4%) | 17 (4%) |
| alliance | 33 (9%) | **66 (17%)** | 60 (16%) |
| attack | 26 (7%) | 37 (10%) | **46 (12%)** |
| betray | 20 (5%) | 15 (4%) | **46 (12%)** |
| upgrade | 19 (5%) | **0 (0%)** | 20 (5%) |
| supply | 6 (2%) | 25 (7%) | 13 (3%) |
| wait | 0 | 0 | 8 (2%) |
| **bombard** | 0 | 0 | 0 |

### 3.2 魏 Wei — "搬王流"，谨慎过头变成僵化

- 25% 的决策是 `relocate_ruler`（97 次），远高于蜀/吴的 4%。`king_threat=true` 的轮次占 **26%**（101/387），另两家只有 4–5%。
- 也就是说：它把四分之一的行动预算花在"把自己的王搬到更安全的塔"，而不是扩张或作战，结果塔数停滞在 58。
- 末段 `king_threat=true` 且 **0 盟友**——被蜀、吴夹在中间，符合"谨慎 → 落后 → 被围"的路径。
- 它也确实升级（19 次，5%，与吴同档），不像蜀完全不动科技；但它把省下来的行动预算全投给了"搬王"，而不是扩张或进攻。

### 3.3 蜀 Shu — "圈地狂"，人格与行为最不一致的一方

- 59% 扩张、**0 次升级**、只有 4% 搬王——纯粹的地盘最大化策略，20 分钟里拿到 167 塔、611 峰值兵力，赢下这一局。
- 但人格写的是"**honour every alliance you accept; break one only if you are betrayed first**"（守约，只有被背叛才毁约），实际它毁约 **15 次，其中多数是主动的**：

  > [2.3m] 蜀→吴：`Pact no longer serves us. Wu, your expansion ends here.`
  > [4.4m] 蜀→吴：`Wu, Wei is massing on our border — I'm breaking our pact to strike first. Forgive me.`
  > [6.8m] 蜀→魏：`Alliance served its purpose. Wu is the real threat — I'm taking your towers to face them.`

  它在**叙事上**仍然是"守信者"（66 次结盟提议，全场最多），**行为上**却在投机。人格约束在"契约稳定性"这一个维度上基本失效。

### 3.4 吴 Wu — "节奏流"，最像被设定出来的那个

- 唯一使用 `wait` 的一家（8 次，2%），12% 动作是背刺（46 次，全场最多），12% 是进攻。
- 第一次背刺发生在 1.6 分钟，是对着 1.5 分钟前刚握手言和的蜀——完全符合"betray the instant a weakly defended enemy tower appears"的设定。
- 但它也是**盟友最多**的一方（末期 2 个盟友，80% 的决策处于"有盟友"状态），说明它的策略是"边打边拉"：背刺完立刻重新提议结盟。外交与军事在同一节奏里滚动。

---

## 4. 外交系统实测

### 4.1 私聊隔离：**0 条越界**

| 指标 | 数值 |
|---|---|
| feed 总条数 | 1144（其中 2 条写入损坏，见 §7.1） |
| 成功投递（`delivered=true`） | **1086** |
| 未投递 | 56 —— **全部是"模型没给 `say`"的旁白**，收件人解析失败 **0 条** |
| 投递消息的定向分布 | 三对关系、六个方向，合计 1086 条 |

| 发送方 → 收件方 | 条数 |
|---|---|
| 蜀 → 吴 | 219 |
| 吴 → 蜀 | 213 |
| 吴 → 魏 | 189 |
| 魏 → 吴 | 180 |
| 蜀 → 魏 | 135 |
| 魏 → 蜀 | 150 |

机制层面（上一轮实现并验证）：每个 AI 的观测里 `private_messages` 只包含"自己收到的 + 自己发出的"，其他 AI 的对话**在数据结构上就取不到**。本场 1144 条消息、1159 次决策中没有出现任何一家引用只有另外两家才知道的内容——虽然这是行为层面的旁证，但配合单元测试与 mock 三体实验（第三个 AI 观测里 0 命中）已经足够。

**副作用（正面）**：私聊制造了真实的信息差。1.6 分钟那次背刺，吴在私下宣战的同时，蜀还在公开地向吴保证"盟约有效"——两家各自的 `private_messages` 里只有自己的对话，它们**无法核对对方对第三方的说法**。这正是"不是公共聊天室"才有意思的地方。

### 4.2 盟约经济学：159 次结盟配 81 次背刺

| | 结盟动作 | 背刺动作 | 背刺/结盟 | 「有盟友」的决策占比 |
|---|---|---|---|---|
| 魏 | 33 | 20 | 0.61 | 59% |
| 蜀 | 66 | 15 | 0.23 | 69% |
| 吴 | 60 | 46 | **0.77** | **80%** |

合计 **159 次结盟、81 次背刺**，而被选中的攻击动作只有 109 次、**击杀 0**：没有任何一次进攻真的把塔从别人手里夺过来记进战果。

- 结盟需要双向同意（`have_alliance` = 双方 `allies` 都包含对方）；
- **毁约没有任何代价**，也没有冷却：`break_alliance` 后下一轮就能重新提议，事实数据里吴正是这么做的（46 背刺 / 60 结盟，几乎边破边立）；
- 所以"背刺"在策略上近似免费，只要模型愿意，它每 3 秒都能重来一次。这解释了 81 次背刺却 0 次击杀的荒谬比例。

---

## 5. 对局为什么打不出结果（技术原因）

1. **攻击候选的供给太窄。** 每座塔只对 3 个邻域目标生成 `attack`，且全局限 24 个动作；模型看到的大多是"这个邻塔我打不打得过"，缺少"集中三家之力打穿一路"的选项。
2. **部署是全有全无。** `Command::DeployForce` 发送塔内**所有**可动单位，无法"留一半守、派一半打"。于是任何一次进攻都会把后方抽空，模型在前 20 分钟学会了"不如扩张"——这是理性反应，不是模型不行。
3. **`recommended` 门槛偏保守。** 攻击需要 `damage >= defense` 且满足额外条件之一，而扩张永远 `recommended=true`（中立塔无防御）。模型天然倾向"确定收益"。
4. **没有"多塔协同"动作。** 一次只能从一座塔出兵，167 塔的蜀在物理上无法把 611 兵力一次投出去。

结论：**不是 LLM 不会打仗，是动作空间把打仗定价得太差。** 这比"模型能力不足"更值得先修。

---

## 6. 关键对话（原样摘录）

**开局分地 —— 三家都在"划界"**

> [0.1m] 吴→蜀：`Wu here. I'm expanding south; let's keep our borders quiet. Propose non-aggression between us.`
> [0.1m] 魏→蜀：`Shu, Wei here. I'm expanding toward the Factory at 250,257. Let's split the neutrals and avoid conflict.`
> [0.1m] 蜀→吴：`Agreed, non-aggression between us. I'm expanding south too, so let's keep borders quiet.`

**1.6 分钟，第一次背刺（吴），蜀在同一秒还在承诺守约**

> [1.6m] 吴→蜀：`Alliance served its purpose; your borders are now mine.`
> [1.6m] 蜀→吴：`Alliance holds; expanding toward neutral villages this round.`

**中期：合伙坑第三家**

> [6.3m] 魏→吴：`Wu, betraying Shu now — hit his north hard while I crush his south.`
> [7.4m] 吴→魏：`Wei and Shu both betraying — I'm striking Shu's weak Cliff now. Hit Shu's flank, not me.`

**末期：三家互相指责，但没人真动手**

> [20.5m] 吴→蜀：`Wei's truce is a lie—he's moving on my flank. Strike his center with me now for a decisive blow.`
> [20.6m] 吴→魏：`Truce noted. My forces remain in position; do not move units toward my west flank or I will treat it as hostile.`
> [20.6m] 蜀→魏：`Wu's offers are stalling—I'm securing the east neutrals, then we strike him together.`

最后两分钟是典型的"三方互相吓阻、谁都不先动"的均衡——三家都有 2 个左右的盟友，都在用外交拖时间，同时继续圈地。

---

## 7. 技术观察

### 7.1 私聊写入被打断（**发现并修复的真实 bug**）

`ai_feed.jsonl` 里 1144 条中有 **2 条**是两个记录拼在一起的（如 `..."player"{:""action6"":,""a5private"...`），导演台 `JSON.parse` 失败就整条丢弃 → 那两条消息在 UI 上凭空消失。

原因：三个 AI 各有 worker 线程，`append_feed` 每次重新 `open` 文件再 `writeln!`，而 `write_fmt` 可能拆成多次 `write` 调用，Windows 上不同句柄的追加就这样交错。

修复（`server/src/ai.rs`）：先把整行 `format!` 成字符串，再用**一次** `write_all`，并置于进程级 `FEED_LOCK` 互斥量内。修复后需重跑才生效；本次数据受影响的就是那 2 条。

### 7.2 远程跨格打击：本场未被触发，改用单元测试证明

20.6 分钟里 **`bombard` 出现 0 次**，因为没人造出前置建筑（火炮需 Bunker 40s + Refinery×2 + Radar×3；导弹井需 Quarry 40s + Centrifuge×2），而蜀 0 升级、魏/吴各 19/20 次升级远不够爬完科技树。

所以功能验证换成两个直接打靶的单元测试（`cargo test`，8/8 通过）：

```
test ai::tests::artillery_strikes_beyond_the_road_neighbourhood ... ok
test ai::tests::road_force_marches_instead_of_teleporting ......... ok
```

- `artillery_strikes_beyond_the_road_neighbourhood`：造一座装 3 枚炮弹的火炮塔，目标塔放在 **Shell 射程内但超出旧 3 格邻域**（世界距离 16–24）。断言：存在 `kind="bombard"` 的候选、路径恰好 2 跳、且这条路径能通过服务器自己的 `Path::validate(Some(25))`。**旧代码根本不会生成这个候选**（只扫 ±3 格 ≈ 15 世界单位），射程内 16–24 的目标全部漏掉。
- `road_force_marches_instead_of_teleporting`：造一座装满**步兵**的导弹井（塔类型本身产生远程单位 Nuke，旧代码会按"塔的射程"给它 2 跳直跳路径，而步兵其实只能走道路 → 服务器判 `not neighbor` 拒绝）。断言：生成的是多跳道路路径（`> 2` 跳）且 `Path::validate(None)` 通过。
- 另有 `force_movement_is_either_ranged_or_road_bound`：`Units::max_edge_distance()` 对步兵返回 `None`、对炮弹/EMP/核弹返回各自射程，避免"按塔类型而非实际兵力"判断移动方式。

### 7.3 `wait` 动作确实被用了（8 次，全部来自吴）

```
[AI Wu] bot 6 chose a17 [wait] (8 actions)
```

`wait` 是唯一没有对应 `Command` 的候选（`command: Option<Command>`），选中后不排队任何命令，机器人这一轮就是不动。吴用了 8 次，与其"节奏流"人格一致（等待时机）；魏、蜀一次没用——两个"稳/贪"人格都不肯闲着。

### 7.4 JSON 解析：0 次失败

用真实模型做的预检里，`deepseek-v4-flash` 会输出这种东西：

```
{"ok": but also here's the JSON you asked for: {"ok":true}}
```

旧的"第一个 `{` 到最后一个 `}`"截取法在这里必然失败并回退。改成本次实现的"逐个平衡括号、取最后一个含目标 key 的合法对象"之后，**1144 条回复 0 次解析失败**，56 条未投递全部是模型自己没给 `say`（旁白兜底），不是解析问题。

### 7.5 网络抖动与兜底

6 次 TLS 连接失败（`os error 10054` 对端重置 / `10060` 超时），三家各 2 次，集中在同一时间窗（说明是本机/运营商侧抖动）。全部由"35 秒未回复 → 投递 fallback 动作"兜住，对局未中断。

另有 1 次 `unknown action id: a24`（蜀）：模型选了一个不在候选表里的 id（很可能是自己瞎编或用了上一轮的 id）。这也是 fallback 场景，正常。

### 7.6 性能

debug 构建 + 决策路径里持锁跑 A*：日志出现过 `long tick lasted: 0.85s` 的警告。实际平均决策间隔 3.2 秒（配置 3 秒），未明显劣化，但正式实验建议用 release 构建。

---

## 8. 结论

1. **三家确实打出了三种风格**，且与人格设定一一对应：魏=守成型（搬王 25%）、蜀=扩张型（59% 扩张、0 升级）、吴=投机型（背刺 46 次、唯一用 `wait`）。人格注入这条路是有效的。
2. **但"守约/毁约"这一维的人格几乎无效**：蜀在人格明写"被背叛才毁约"的情况下主动毁约 15 次，且叙事上仍自称守约者。想让契约有意义，得给毁约加**引擎级代价**（比如背刺后 N 秒内不可再结盟、或背刺方全局可见的"背信"标记）。
3. **胜负由扩张决定，不是由战斗决定**：167 塔的蜀从未击杀任何人；0 死亡、81 次背刺、109 次进攻选择，全都没有转成领土易手。当前动作空间把"打仗"定价过低。
4. **这场实验更像"外交模拟器"而不是"战争模拟器"**，而且它把这个游戏的核心缺陷暴露得很清楚——这本身是有价值的产出。

---

## 9. 下一步建议（按性价比排序）

| # | 改动 | 为什么 | 预期效果 |
|---|---|---|---|
| 1 | `DeployForce` 支持**子集**（只派 50% / 只派非王单位） | 全有全无导致进攻必抽空后方，"不进攻"是理性选择 | 进攻频率与击杀率上升，这是单点收益最大的一刀 |
| 2 | 让"攻打中立塔"不再永远 `recommended=true`，改为按**净收益/风险**排序 | 现在扩张是无脑最优 | 模型开始权衡 |
| 3 | 毁约加代价（冷却 / 全局背信标记） | 81 次背刺 0 后果，外交变成噪声 | 盟约变得有信息量 |
| 4 | 新增"**集火**"动作：多座塔同时指向同一目标 | 167 塔的蜀无法集中 611 兵力 | 出现真正的会战 |
| 5 | 观测里给出**升级收益量化**（"升到 Bunker 后防御 +X"） | 蜀 0 升级，三家几乎不爬科技 | 远程单位/科技线进入实战 |
| 6 | `say` 缺失时给模型**回执**（"你上一轮没写收件人，消息未送达"） | 56 条消息无声消失，模型无从学习 | 私聊命中率提升 |
| 7 | release 构建 + 把 `observe_v2` 移出 `runtimes` 锁 | debug 下 tick 偶发 0.85s，锁内跑 A* | 决策更准时 |

**建议的下一次实验**（4 家，30 分钟，同模型）：人格改为**单变量对照**——`tech-rush` / `turtle` / `rusher` / `diplomat`，并在开局前 5 分钟**禁用背叛动作**，先看谁能在纯发展下拿到科技优势，再放开外交。这样才能把"远程打击"和"会战"跑进数据里。

---

## 10. 复现步骤

```powershell
# 1. 构建（工具链需 nightly-2024-04-20 的 GNU 版本）
$env:RUSTUP_TOOLCHAIN = "nightly-2024-04-20"
$env:CARGO_TARGET_DIR = "$env:TEMP\kiomet-target"
cd server; cargo build --offline

# 2. 单元测试（8 个，含远程打击与解析器）
cargo test --offline

# 3. 导演台（自动按 dashboard/ai_configs.json 拉起服务器）
cd ..; node dashboard\server.mjs
# 浏览器 http://127.0.0.1:8081/ → 保存配置 → 开始对局 → 进入游戏（以观战者身份点 Play）

# 4. 结束后分析
node dashboard\analyze-run.mjs          # 人读
node dashboard\analyze-run.mjs --json   # 机器读
```

---

## 11. 附件

| 文件 | 内容 |
|---|---|
| [game.log](game.log) | 4682 行服务器 stdout：每次决策的动作/状态/私聊/错误 |
| [ai_feed.jsonl](ai_feed.jsonl) | 1144 条消息记录（含 `private` / `delivered` / `to_player`） |
| [summary.json](summary.json) | `analyze-run.mjs --json` 的机器可读汇总 |
| [ai_configs.json](ai_configs.json) | 本场三家配置（公开发布版已把 `api_key` 脱敏为 `sk-REDACTED`；原两家配置备份在 `dashboard/ai_configs.json.bak-2ai`） |

---

## 附：本次会话的代码改动

| 文件 | 改动 | 验证 |
|---|---|---|
| `server/src/ai.rs` | 私聊投递（`ChatLog`/`resolve_chat`/`match_player`） | mock 三体实验：第三人 0 泄漏 |
| 同上 | 远程跨格打击（按实际兵力而非塔类型决定移动方式，射程内扫描） | 2 个单元测试 + `Path::validate` 断言 |
| 同上 | `wait` 动作（`CandidateAction.command: Option<Command>`） | mock 运行 19 次 + 本场 8 次 |
| 同上 | JSON 解析加固（平衡括号 + 目标 key 匹配） | 4 个单元测试，本场 0 失败 |
| 同上 | `persona` 配置字段 | 本场三种人格行为可区分 |
| 同上 | 决策状态行 / 死亡行日志 | 本报告时间线数据来源 |
| 同上 | feed 写入原子化（单次 `write_all` + `FEED_LOCK`） | 定位到 2 条损坏记录后修复 |
| `server/src/service.rs` | `TowerService::empty_for_test()` | 供单元测试构造世界 |
| `common/src/units.rs` | `Units::max_edge_distance()` 改为顺序无关、混合射程返回 `None` | 单元测试 |
| `dashboard/analyze-run.mjs` | 新增日志/结果分析器 | 产出 §3 全部数据 |
| `dashboard/public/index.html` | `私聊`/`未送达` 徽章，`bombard`/`wait` 配色 | — |
| `AI_MODE.md` | 私聊语义、`bombard`/`wait`、`persona` 文档 | — |
