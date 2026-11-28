# dsh-skill-hub

DeepSeek Harness 的技能与插件面板：左侧栏多一栏，把这台机器上装了哪些技能、哪些插件摊开给你看，按当前对话推荐该用哪个技能，勾上就生效。

![面板总览](docs/preview.svg)

## 它解决什么

DSH 里技能（`SKILL.md`）靠模型自己判断该不该调 `skill` 工具，插件散落在「插件」页。你想知道“这个对话有哪些技能可用、哪个该用、这台机器装了哪些插件、有没有多余的”，得来回翻三处。

这一栏把它们放在一起，并且让“勾选”变成真正的动作：勾中的技能正文会被注入该对话的每一次请求，模型不需要再调工具才发现它。

## 安装

从 npm（发布后）：

```bash
dsh plugin add dsh-skill-hub
```

从 GitHub（不需要 registry）：

```bash
dsh plugin add github:xiaoen-07/dsh-skill-hub
dsh plugin add git+https://github.com/xiaoen-07/dsh-skill-hub.git#v0.4.3
```

本地源码 / tarball：

```bash
dsh plugin add .                                   # 链接安装，适合开发
dsh plugin add /绝对路径/dsh-skill-hub-0.4.3.tgz   # 分发安装
```

装完重启/刷新界面，左侧「全局面板」栏里「上下文洞察」和「更多」之间会出现 **技能与插件**。

要求：DSH `>= 0.2.2-rc.1`，Node `>= 22`。发布流程见 [PUBLISHING.md](PUBLISHING.md)。

## 用法

**本会话可用技能**：来自当前会话的技能目录（人类可调用项），每行勾选框 + `/name` + 描述 + `whenToUse` + `SKILL.md` 路径。

勾选 = 该技能全文进入这个对话的系统提示（Host 通过 `agent.ctx.systemPrompt.section()` 注册到该会话专属作用域，装配时读取，下一次请求生效）。取消勾选只是不再注入；已经进入历史的请求内容不会被改写。勾选状态按会话持久化在 `$DSH_HOME/storages/skill-hub/selections.v1.json`，每会话上限 24 项。

**建议优先**：用当前对话最近的真人消息 + 最近两轮 turn outline + 会话标题给技能打分（拉丁整词 + 中文二元组 + 中英同义表），前 4 个标「推荐」，「采用推荐」一键并入勾选。没有可判断内容时不猜。

**搜索**：技能与插件两个清单同时查。字面子串命中优先；字面全落空才走切词 + 中英同义扩展（`PPT→pptx/slide`、`沙箱→sandbox/acl`），并要求至少两个不同扩展词命中，避免被 `dsh` 这类泛词带跑。`Esc` 清空。

**重新检测**：重读技能目录、插件清单与本会话勾选状态，和上一份做差集，写成 `上次检测 20:38:36 · 技能 +1（x） · 无变化`。

**本机插件**：`pluginInventory/list` + `pluginManager/listBundles`。bundle 行可启用/停用（`setBundleEnabled`），可删除的还有两步确认的删除（`removeBundle`）。未安装的官方可选包默认不列出，藏在「显示未安装的官方可选包」开关后面；`unsupported-platform` 的条目（如 macOS 专属的 Computer Use）标出来并禁止切换；宿主管理包（`dsh-base` 等）标「宿主管理，不可切换」；本插件自己那行不给开关也不给删除。

## 边界

- 勾选生效在**下一次请求**，不追溯改写已发生的对话。
- 推荐是本地词表打分，不是模型判断；中文长句宁可少推。同义词表在 `client.js` 的 `HINTS`，加一行就能扩。
- 技能目录按会话解析（可能随 cwd / preset 变化）；已勾选但不再存在的技能在注入时被静默跳过，面板会把它列在「已勾选但当前不可用」。
- 在面板里启停带界面的插件时，Host 行即时生效，但浏览器里已加载的客户端模块不会自动卸载/加载——刷新页面才彻底同步。
- 安装仍然只在「插件」页做；本面板只承担查看、勾选、启停、删除。

## 实现要点

- Host 半边（`index.js`）：`$DSH_HOME/storages/skill-hub/selections.v1.json` 存勾选；`agent/created` 与该插件激活时已有的 agent 都挂载一个 agent 作用域 prompt section；`POST /api/skill-hub/state` 供界面读写与预览。
- Client 半边（`client.js`）：`sidebar.panellist`（order 25）+ `main` keyed 面板；不 import 任何 Harness 客户端包，控件与样式手写，只用 `--dsw-alias-*` 主题变量。
- 数据来源：`skills/list`、`pluginInventory/list`、`pluginManager/listBundles|setBundleEnabled|removeBundle`。

## 开发

```bash
# 本地面板改动：刷新页面即生效（客户端模块 URL 带 rev）
# Host 改动：在「插件」页把本 bundle 关掉再打开即可重载，无需重启 DSH
node --check index.js && node --check client.js
```

## License

MIT
