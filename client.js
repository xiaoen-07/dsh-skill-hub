/**
 * Client half of the skill-hub bundle.
 *
 * One sidebar panel ("技能与插件") between 上下文洞察 and 更多, plus the main-column
 * page it opens:
 * - every skill the current Session can see, with a per-conversation checkbox
 *   that the Host renders into the next request as an active instruction block;
 * - the skills this conversation's own text suggests, pre-marked and applicable
 *   in one click;
 * - every plugin/bundle installed in this profile, read-only.
 */
window.__ModuleLoader__.load({
  id: 'dsh-skill-hub',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Shared by the sidebar entry and the main panel it opens. */
    const PANEL_ID = 'skill-hub'
    /** This bundle's own package name: its row cannot remove itself from its own page. */
    const SELF_NAME = 'dsh-skill-hub'
    /** The Host route that stores and reads one Session's pinned skills. */
    const STATE_ROUTE = '/api/skill-hub/state'
    const NS = 'skillHub'

    const COPY = {
      zh: {
        panel: '技能与插件',
        title: '技能与插件',
        subtitle: '本机已安装的技能与插件；勾选的技能会在本对话每次请求时全文注入。',
        session: '当前对话',
        noSession: '还没有打开的对话：先新建或进入一个对话。',
        skills: '本会话可用技能',
        skillsHint: '勾选即启用。Host 把技能正文作为本条对话的常驻指令注入，无需再调用 skill 工具。',
        recommend: '建议优先',
        recommendBadge: '推荐',
        applyRecommended: '采用推荐',
        clear: '全部取消',
        preview: '预览注入内容',
        previewEmpty: '当前没有注入内容（勾选的技能都不可解析）。',
        refresh: '重新检测',
        detecting: '检测中…',
        checkedAt: '上次检测',
        noChange: '无变化',
        skillsAdded: n => `技能 +${n}`,
        skillsRemoved: n => `技能 -${n}`,
        pluginsAdded: n => `插件 +${n}`,
        pluginsRemoved: n => `插件 -${n}`,
        missingPinned: '已勾选但当前不可用',
        reloadHint: '新装的插件若带自己的界面，需要刷新页面才会出现它的按钮。',
        searchPlaceholder: '搜索技能或插件，例如 PPT、excel、沙箱、kling',
        searchClear: '清除',
        searchSummary: (foundSkills, foundPlugins, text) => `搜索「${text}」：技能 ${foundSkills} · 插件 ${foundPlugins}`,
        searchExpanded: terms => `同义扩展：${terms.join('、')}`,
        searchEmpty: '没有匹配的技能或插件。',
        remove: '删除',
        removeConfirm: '确认删除',
        removeCancel: '取消',
        removing: '删除中…',
        removeFailed: '删除失败',
        removeUnavailable: '当前 profile 没有插件管理能力，无法删除。',
        removeHint: '删除 = 卸载并从 profile 依赖里移除该 bundle，之后可以重新安装。',
        selfProtected: '当前面板所属',
        enable: '启用',
        disable: '停用',
        enabling: '启用中…',
        disabling: '停用中…',
        toggleFailed: '切换失败',
        notInstalled: '未安装',
        hostManaged: '宿主管理，不可切换',
        unsupported: '当前平台不支持',
        linkInstalled: '本地链接目录',
        linkRemoveWarning: path => `⚠ 这是本地目录安装（link:${path}）：删除会清空该目录里的文件。`,
        toggleHint: '启用 = 把该 bundle 加入当前 profile 的选择；停用 = 只从选择里去掉，文件仍在磁盘上。',
        recommendEmpty: '这条对话还没有可判断的内容，先说一句要做什么，推荐会自动出现。',
        loading: '正在读取…',
        failed: '读取失败',
        pinnedCount: n => `已勾选 ${n} 项`,
        plugins: '本机插件',
        pluginsHint: '来自当前 profile 的安装清单。bundle 行可「启用/停用」；可删除的还有「删除」（先确认再执行）。未安装的官方可选包默认不列出。',
        showMissing: n => `显示未安装的官方可选包（${n}）`,
        openPlugins: '打开插件管理',
        enabled: '已启用',
        disabled: '已停用',
        userOnly: '仅用户可调用',
        noPlugins: '没有读到插件清单。',
        noSkills: '这个会话没有可用的技能。',
        path: '路径',
      },
      en: {
        panel: 'Skills & plugins',
        title: 'Skills & plugins',
        subtitle: 'Installed skills and plugins. A checked skill is injected in full on every request of this conversation.',
        session: 'Conversation',
        noSession: 'No open conversation yet — start or enter one first.',
        skills: 'Skills in this conversation',
        skillsHint: 'Checking a skill activates it: the Host inlines its body as standing instructions, no skill tool call needed.',
        recommend: 'Suggested',
        recommendBadge: 'Suggested',
        applyRecommended: 'Apply suggestions',
        clear: 'Clear all',
        preview: 'Preview injected block',
        previewEmpty: 'Nothing is injected right now (none of the checked skills resolve).',
        refresh: 'Re-detect',
        detecting: 'Detecting…',
        checkedAt: 'Last check',
        noChange: 'no change',
        skillsAdded: n => `skills +${n}`,
        skillsRemoved: n => `skills −${n}`,
        pluginsAdded: n => `plugins +${n}`,
        pluginsRemoved: n => `plugins −${n}`,
        missingPinned: 'checked but unavailable now',
        reloadHint: 'A newly installed plugin with its own UI shows its buttons after a page reload.',
        searchPlaceholder: 'Search skills or plugins, e.g. PPT, excel, sandbox, kling',
        searchClear: 'Clear',
        searchSummary: (foundSkills, foundPlugins, text) => `Search "${text}": skills ${foundSkills} · plugins ${foundPlugins}`,
        searchExpanded: terms => `Synonyms: ${terms.join(', ')}`,
        searchEmpty: 'No matching skill or plugin.',
        remove: 'Remove',
        removeConfirm: 'Confirm remove',
        removeCancel: 'Cancel',
        removing: 'Removing…',
        removeFailed: 'Remove failed',
        removeUnavailable: 'This profile has no plugin management, so nothing can be removed.',
        removeHint: 'Removing uninstalls the bundle and drops it from the profile dependencies; it can be installed again later.',
        selfProtected: 'this panel',
        enable: 'Enable',
        disable: 'Disable',
        enabling: 'Enabling…',
        disabling: 'Disabling…',
        toggleFailed: 'Switch failed',
        notInstalled: 'not installed',
        hostManaged: 'host-managed, cannot switch',
        unsupported: 'unsupported on this platform',
        linkInstalled: 'local link directory',
        linkRemoveWarning: path => `⚠ Installed as a local link (link:${path}): removing empties that directory.`,
        toggleHint: 'Enable adds the bundle to this profile\'s selection; disable only drops it from the selection, the files stay on disk.',
        recommendEmpty: 'Nothing to match yet — say what you want to do and suggestions appear.',
        loading: 'Loading…',
        failed: 'Failed to read',
        pinnedCount: n => `${n} checked`,
        plugins: 'Installed plugins',
        pluginsHint: 'The profile install list. A bundle row can be enabled or disabled; removable ones also offer Remove (with a confirmation step). Official on-demand packages that are not installed stay hidden by default.',
        showMissing: n => `Show official on-demand packages that are not installed (${n})`,
        openPlugins: 'Open plugin manager',
        enabled: 'Enabled',
        disabled: 'Disabled',
        userOnly: 'User-invocable only',
        noPlugins: 'No plugin inventory available.',
        noSkills: 'This conversation exposes no skills.',
        path: 'Path',
      },
    }

    const STOP_WORDS = new Set([
      'the', 'and', 'for', 'with', 'this', 'that', 'from', 'into', 'are', 'was', 'you', 'your', 'can', 'will',
      'please', 'then', 'than', 'have', 'has', 'how', 'what', 'when', 'why', 'not', '但', '我', '你', '他', '她',
      '的', '了', '是', '在', '把', '和', '就', '都', '也', '要', '有', '个', '这', '那', '一', '下', '上', '吗',
      '呢', '吧', '啊', '请', '帮', '能', '会', '可', '以', '先', '再', '给', '用', '做',
    ])

    /**
     * Bilingual hints: the shipped catalog is written in English while a Chinese
     * conversation rarely shares a token with it. Each key found in the
     * conversation adds its English terms to the query side of the match.
     */
    const HINTS = [
      [/表格|表单|工作表|透视/, ['excel', 'xlsx', 'spreadsheet', 'sheet', 'workbook']],
      [/文档|排版|合同|报告/, ['docx', 'word', 'document', 'report', 'layout']],
      [/演示|幻灯片|汇报|ppt/i, ['pptx', 'slide', 'presentation', 'deck']],
      [/pdf|打印/i, ['pdf', 'convert', 'layout']],
      [/插件|扩展|bundle/i, ['plugin', 'bundle', 'dsh', 'cordis']],
      [/技能|指令集|skill/i, ['skill', 'instruction']],
      [/沙箱|权限|拒绝|访问被拒/, ['sandbox', 'permission', 'acl', 'denial', 'deny', 'windows']],
      [/视频|短片|动画/, ['video', 'animation', 'motion']],
      [/图片|图像|配图|海报/, ['image', 'picture', 'element']],
      [/生成|渲染|出图/, ['generate', 'generation', 'render']],
      [/可灵|kling/i, ['kling', 'text_to_image', 'image_to_video']],
      [/内置|本机|本地引擎/, ['built', 'local', 'host']],
      [/测试|用例|回归/, ['test', 'check', 'verify']],
      [/评测|评估|打分/, ['eval', 'evaluation', 'benchmark']],
      [/红队|破甲|越狱/, ['redteam', 'prompt', 'jailbreak']],
      [/提示词|指令词/, ['prompt', 'instruction']],
      [/逆向|脱壳|破解/, ['reverse', 'disassembly', 'patch']],
      [/抓包|网络|请求/, ['network', 'capture', 'request', 'http']],
      [/部署|安装|打包/, ['deploy', 'install', 'package', 'build']],
      [/调试|排查|报错|失败/, ['debug', 'diagnose', 'failure', 'error']],
      [/office|办公/i, ['office', 'docx', 'xlsx', 'pptx']],
    ]

    /**
     * Expand a Chinese conversation into the English vocabulary the catalog uses.
     * @param text - raw conversation text.
     * @returns the hint terms whose trigger appears in the text.
     */
    function expandHints(text) {
      const expanded = []
      for (const [pattern, terms] of HINTS) {
        if (!pattern.test(text)) continue
        for (const term of terms) if (!expanded.includes(term)) expanded.push(term)
      }
      return expanded
    }

    /**
     * Split text into scoring tokens.
     * @param text - raw user or session text.
     * @returns lowercase latin tokens and CJK bigrams.
     */
    function tokenize(text) {
      const raw = typeof text === 'string' ? text.toLowerCase() : ''
      const tokens = []
      for (const piece of raw.split(/[^a-z0-9\u4e00-\u9fff]+/)) {
        if (piece.length === 0) continue
        if (/^[a-z0-9]+$/.test(piece)) {
          if (piece.length >= 3 && !STOP_WORDS.has(piece) && !tokens.includes(piece)) tokens.push(piece)
          continue
        }
        // CJK runs: keep the run's bigrams so Chinese descriptions still match.
        for (let index = 0; index + 2 <= piece.length; index += 1) {
          const bigram = piece.slice(index, index + 2)
          if (!STOP_WORDS.has(bigram) && !tokens.includes(bigram)) tokens.push(bigram)
        }
      }
      return tokens.slice(0, 240)
    }

    /**
     * Score one skill against the conversation's text.
     * @param skill - SkillEntry from `skills/list`.
     * @param tokens - tokenized conversation text.
     * @param text - the raw conversation text, lowercased once by the caller.
     * @returns a non-negative score; 0 means no signal.
     */
    function scoreSkill(skill, tokens, text) {
      const name = (skill.name || '').toLowerCase()
      const haystack = `${name} ${(skill.description || '').toLowerCase()} ${(skill.whenToUse || '').toLowerCase()}`
      let score = 0
      if (text.includes(`/${name}`) || text.includes(name)) score += 12
      for (const token of tokens) {
        if (!haystack.includes(token)) continue
        score += token.length >= 4 ? 3 : 1
        if (name.includes(token)) score += 2
      }
      return score
    }

    /** Event window source used while no conversation is open, so hook order stays fixed. */
    const EMPTY_WINDOW = { entries: [], hasMore: false, revision: -1, change: { kind: 'replace', entries: [] } }
    const ABSENT_SOURCE = {
      getSnapshot: () => EMPTY_WINDOW,
      subscribe: () => () => {},
    }

    /**
     * The conversation the main column is showing: the row holding a `mainView` reference.
     * @param list - `SessionListState`.
     * @returns its SessionId, if any.
     */
    function mainSessionId(list) {
      if (list === undefined || list === null || list.byId === undefined) return undefined
      for (const id of Object.keys(list.byId)) {
        const row = list.byId[id]
        if (row !== null && row !== undefined && row.retainedBy !== undefined && (row.retainedBy.mainView || 0) > 0) return row.id
      }
      return undefined
    }

    /**
     * Concatenate the text blocks of one content array.
     * @param content - message content blocks.
     * @returns joined text.
     */
    function textOf(content) {
      const parts = []
      for (const block of content || []) {
        if (block !== null && block !== undefined && block.type === 'text' && typeof block.text === 'string') parts.push(block.text)
      }
      return parts.join('\n')
    }

    /**
     * The most recent human message in an event window.
     * @param window - `SessionEventWindow`.
     * @returns its text, or undefined when the window holds none.
     */
    function lastUserText(window) {
      const entries = window !== null && window !== undefined && Array.isArray(window.entries) ? window.entries : []
      for (let index = entries.length - 1; index >= 0; index -= 1) {
        const entry = entries[index]
        if (entry === null || entry === undefined || entry.type !== 'event') continue
        const event = entry.event
        if (event === null || event === undefined || event.type !== 'user/message') continue
        const source = event.data !== null && event.data !== undefined ? event.data.source : undefined
        if (source === null || source === undefined || source.kind !== 'user') continue
        const text = textOf(event.data.content)
        if (text !== '') return text
      }
      return undefined
    }

    /**
     * Subscribe to a snapshot source.
     * @param source - `{ getSnapshot, subscribe }`.
     * @returns the current snapshot.
     */
    function useSource(source) {
      const subscribe = React.useCallback(listener => source.subscribe(listener), [source])
      const getSnapshot = React.useCallback(() => source.getSnapshot(), [source])
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    }

    /**
     * POST one action to the Host state route.
     * @param payload - `{ action, sessionId, pinned? }`.
     * @returns the route's `value`.
     */
    async function callHost(payload) {
      const response = await fetch(STATE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      let body
      try {
        body = await response.json()
      } catch {
        throw new Error(`skill-hub: HTTP ${String(response.status)}`)
      }
      if (body === null || typeof body !== 'object' || body.ok !== true) {
        const message = body !== null && typeof body === 'object' && body.error !== undefined
          ? `${String(body.error.code)}: ${String(body.error.message)}`
          : `HTTP ${String(response.status)}`
        throw new Error(message)
      }
      return body.value
    }

    /** Resolve a localized text value from plugin metadata. */
    function localized(value) {
      if (typeof value === 'string') return value
      if (value === null || typeof value !== 'object') return undefined
      return value.zh ?? value['zh-CN'] ?? value.en ?? Object.values(value)[0]
    }

    // ---------------------------------------------------------------- styles
    const S = {
      page: {
        height: '100%', overflowY: 'auto', background: 'var(--dsw-alias-bg-base)', color: 'var(--dsw-alias-label-primary)',
      },
      inner: { maxWidth: '920px', margin: '0 auto', padding: '28px 28px 64px' },
      headerRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
      h1: { fontSize: '20px', fontWeight: 600, margin: 0, letterSpacing: '-0.01em' },
      subtitle: { fontSize: '12.5px', lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)', margin: '6px 0 0' },
      sessionLine: {
        display: 'flex', alignItems: 'center', gap: '8px', margin: '18px 0 22px', padding: '9px 12px',
        borderRadius: '10px', background: 'var(--dsw-alias-bg-layer-2)', border: '1px solid var(--dsw-alias-border-l3)',
        fontSize: '12px', color: 'var(--dsw-alias-label-secondary)',
      },
      sectionHead: { display: 'flex', alignItems: 'baseline', gap: '10px', margin: '26px 0 6px' },
      h2: { fontSize: '13.5px', fontWeight: 600, margin: 0 },
      count: { fontSize: '11.5px', color: 'var(--dsw-alias-label-tertiary)' },
      hint: { fontSize: '11.5px', lineHeight: 1.6, color: 'var(--dsw-alias-label-tertiary)', margin: '2px 0 10px' },
      list: { display: 'flex', flexDirection: 'column', gap: '6px' },
      row: {
        display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 12px', borderRadius: '10px',
        border: '1px solid var(--dsw-alias-border-l3)', background: 'var(--dsw-alias-bg-layer-1)',
      },
      rowOn: { borderColor: 'var(--dsw-alias-state-business-primary)' },
      rowMain: { minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' },
      name: { fontSize: '12.5px', fontWeight: 600, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
      desc: { fontSize: '11.5px', lineHeight: 1.55, color: 'var(--dsw-alias-label-secondary)', wordBreak: 'break-word' },
      meta: { fontSize: '11px', color: 'var(--dsw-alias-label-tertiary)', fontFamily: 'ui-monospace, monospace' },
      badge: {
        fontSize: '10.5px', lineHeight: 1.4, padding: '1px 6px', borderRadius: '999px', whiteSpace: 'nowrap',
        border: '1px solid currentColor', color: 'var(--dsw-alias-label-tertiary)',
      },
      badgeAccent: { color: 'var(--dsw-alias-state-business-primary)' },
      badgeWarn: { color: 'var(--dsw-alias-state-warn-primary)' },
      badgeOff: { color: 'var(--dsw-alias-label-tertiary)', opacity: 0.75 },
      check: { marginTop: '2px', width: '14px', height: '14px', accentColor: 'var(--dsw-alias-state-business-primary)', cursor: 'pointer' },
      rowActions: { display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto', flex: '0 0 auto' },
      buttonDangerSoft: {
        color: 'var(--dsw-alias-state-error-primary)', borderColor: 'var(--dsw-alias-border-l3)',
      },
      buttonDanger: {
        color: 'var(--dsw-alias-label-primary-foreground)', borderColor: 'var(--dsw-alias-state-error-primary)',
        background: 'var(--dsw-alias-state-error-primary)',
      },
      checkboxRow: { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' },
      button: {
        font: 'inherit', fontSize: '11.5px', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer',
        border: '1px solid var(--dsw-alias-border-l3)', background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
      },
      buttonPrimary: {
        borderColor: 'var(--dsw-alias-button-primary-fill)', background: 'var(--dsw-alias-button-primary-fill)',
        color: 'var(--dsw-alias-label-primary-foreground)',
      },
      actions: { display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '10px 0 0' },
      state: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary)', padding: '14px 2px' },
      error: { fontSize: '12px', color: 'var(--dsw-alias-state-error-primary)', padding: '14px 2px', whiteSpace: 'pre-wrap' },
      empty: { fontSize: '12px', color: 'var(--dsw-alias-label-tertiary)', padding: '12px 2px' },
      dot: { width: '6px', height: '6px', borderRadius: '50%', marginTop: '6px', flex: '0 0 auto' },
      searchRow: { display: 'flex', alignItems: 'center', gap: '8px', margin: '16px 0 0' },
      input: {
        flex: 1, minWidth: 0, font: 'inherit', fontSize: '12.5px', padding: '8px 12px', borderRadius: '10px',
        border: '1px solid var(--dsw-alias-border-l3)', background: 'var(--dsw-alias-bg-layer-1)',
        color: 'var(--dsw-alias-label-primary)', outline: 'none',
      },
      preview: {
        margin: '12px 0 0', padding: '12px', maxHeight: '320px', overflow: 'auto', whiteSpace: 'pre-wrap',
        font: '11px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace',
        background: 'var(--dsw-alias-bg-layer-3)', border: '1px solid var(--dsw-alias-border-l3)',
        borderRadius: '10px', color: 'var(--dsw-alias-label-secondary)',
      },
    }

    /** Small inline badge. */
    function Badge(props) {
      return h('span', { style: { ...S.badge, ...(props.style || {}) } }, props.children)
    }

    /** One skill row with its checkbox. */
    function SkillRow(props) {
      const skill = props.skill
      const checked = props.checked
      return h('label', { style: { ...S.row, ...(checked ? S.rowOn : {}) } },
        h('input', {
          type: 'checkbox',
          checked,
          style: S.check,
          'aria-label': skill.name,
          onChange: event => props.onToggle(skill.name, event.target.checked),
        }),
        h('div', { style: S.rowMain },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            h('span', { style: S.name }, `/${skill.name}`),
            props.recommended ? h(Badge, { style: S.badgeAccent }, props.t('recommendBadge')) : null,
            skill.modelInvocable === false ? h(Badge, { style: S.badgeWarn }, props.t('userOnly')) : null,
          ),
          h('div', { style: S.desc }, skill.description || ''),
          skill.whenToUse ? h('div', { style: S.desc }, skill.whenToUse) : null,
          skill.path ? h('div', { style: S.meta }, skill.path) : null,
        ),
      )
    }

    /** One plugin row: read-only facts, an enable/disable switch, and removal. */
    function PluginRow(props) {
      const plugin = props.plugin
      const enabled = plugin.enabled === true
      const self = plugin.name === SELF_NAME
      const removable = plugin.kind === 'bundle' && plugin.removable === true && !self
      const unsupported = plugin.errorCode === 'unsupported-platform'
      const toggleable = plugin.kind === 'bundle' && plugin.toggleable === true && !self && !unsupported
      return h('div', { style: S.row },
        h('span', { style: { ...S.dot, background: enabled ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-label-tertiary)' } }),
        h('div', { style: S.rowMain },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            h('span', { style: S.name }, plugin.title || plugin.name),
            plugin.version ? h('span', { style: S.meta }, `v${plugin.version}`) : null,
            h(Badge, { style: enabled ? S.badgeAccent : S.badgeOff }, enabled ? props.t('enabled') : props.t('disabled')),
            plugin.kind === 'bundle' ? h(Badge, null, 'bundle') : null,
            plugin.kind === 'bundle' && plugin.availability === 'missing'
              ? h(Badge, { style: S.badgeOff, title: props.t('notInstalled') }, props.t('notInstalled'))
              : null,
            plugin.kind === 'bundle' && plugin.availability !== 'missing' && plugin.readOnlyReason !== undefined
              ? h(Badge, { style: S.badgeOff, title: String(plugin.readOnlyReason) }, props.t('hostManaged'))
              : null,
            plugin.diagnostic ? h(Badge, { style: S.badgeWarn }, 'diagnostic') : null,
            plugin.linkSource !== undefined
              ? h(Badge, { style: S.badgeWarn, title: plugin.linkSource }, props.t('linkInstalled'))
              : null,
            unsupported ? h(Badge, { style: S.badgeWarn, title: 'unsupported-platform' }, props.t('unsupported')) : null,
            self ? h(Badge, { style: S.badgeOff }, props.t('selfProtected')) : null,
          ),
          plugin.description ? h('div', { style: S.desc }, plugin.description) : null,
          h('div', { style: S.meta }, plugin.name),
          props.confirming && plugin.linkSource !== undefined
            ? h('div', { style: { ...S.desc, color: 'var(--dsw-alias-state-error-primary)' } },
              props.t('linkRemoveWarning')(plugin.linkSource))
            : null,
        ),
        toggleable || removable
          ? h('div', { style: S.rowActions },
            toggleable
              ? h('button', {
                type: 'button',
                style: S.button,
                title: props.t('toggleHint'),
                disabled: props.busy,
                'aria-label': `${enabled ? props.t('disable') : props.t('enable')} ${plugin.name}`,
                onClick: () => props.onToggle(plugin),
              }, props.busy
                ? (enabled ? props.t('disabling') : props.t('enabling'))
                : (enabled ? props.t('disable') : props.t('enable')))
              : null,
            removable
              ? props.confirming
                ? [
                  h('button', {
                    key: 'confirm',
                    type: 'button',
                    style: { ...S.button, ...S.buttonDanger },
                    disabled: props.removing || props.busy,
                    'aria-label': `${props.t('removeConfirm')} ${plugin.name}`,
                    onClick: () => props.onConfirmRemove(plugin.name),
                  }, props.removing ? props.t('removing') : props.t('removeConfirm')),
                  h('button', {
                    key: 'cancel',
                    type: 'button',
                    style: S.button,
                    disabled: props.removing,
                    'aria-label': `${props.t('removeCancel')} ${plugin.name}`,
                    onClick: () => props.onCancelRemove(),
                  }, props.t('removeCancel')),
                ]
                : h('button', {
                  key: 'remove',
                  type: 'button',
                  style: { ...S.button, ...S.buttonDangerSoft },
                  title: props.t('removeHint'),
                  disabled: props.busy,
                  'aria-label': `${props.t('remove')} ${plugin.name}`,
                  onClick: () => props.onAskRemove(plugin.name),
                }, props.t('remove'))
              : null,
          )
          : null,
      )
    }

    /**
     * The panel page.
     * @param props - root standard props plus this plugin's inject face.
     */
    function SkillHubPage(props) {
      const t = props.t
      const useSessions = props.useSessions
      const current = typeof useSessions === 'function'
        ? useSessions(
          list => {
            const id = mainSessionId(list)
            if (id === undefined) return undefined
            const row = list.byId[id]
            const projections = row !== undefined && row !== null && row.projectionValues !== undefined
              ? row.projectionValues
              : undefined
            const outline = projections !== undefined && projections !== null ? projections.turnOutline : undefined
            const recent = Array.isArray(outline)
              ? outline.slice(-2).map(turn => `${turn && turn.prompt ? turn.prompt : ''}\n${turn && turn.response ? turn.response : ''}`).join('\n')
              : ''
            return {
              id,
              title: row !== undefined && row !== null && typeof row.displayTitle === 'string' ? row.displayTitle : '',
              recent,
            }
          },
          (left, right) => (left === undefined) === (right === undefined)
            && (left === undefined
              || (left.id === right.id && left.title === right.title && left.recent === right.recent)),
        )
        : undefined
      const sessionId = current !== undefined ? current.id : undefined
      const sessionTitle = current !== undefined ? current.title : ''
      const recentTurns = current !== undefined ? current.recent : ''

      const sessions = props.sessions
      const binding = sessionId !== undefined && sessions !== undefined ? sessions.binding(sessionId) : undefined
      const source = binding !== undefined && binding !== null ? binding.eventSource : ABSENT_SOURCE
      const window = useSource(source)
      const conversationText = React.useMemo(() => lastUserText(window), [window])

      const [skills, setSkills] = React.useState([])
      const [plugins, setPlugins] = React.useState([])
      const [pinned, setPinned] = React.useState([])
      const [phase, setPhase] = React.useState('idle')
      const [error, setError] = React.useState(undefined)
      const [saving, setSaving] = React.useState(false)
      const [refreshing, setRefreshing] = React.useState(false)
      const [delta, setDelta] = React.useState(undefined)
      const [query, setQuery] = React.useState('')
      const [confirmRemove, setConfirmRemove] = React.useState(undefined)
      const [removing, setRemoving] = React.useState(undefined)
      const [removeError, setRemoveError] = React.useState(undefined)
      const [busy, setBusy] = React.useState(undefined)
      const [showMissing, setShowMissing] = React.useState(false)
      const [preview, setPreview] = React.useState(undefined)
      const [previewPhase, setPreviewPhase] = React.useState('idle')

      const loadPreview = React.useCallback(async () => {
        if (sessionId === undefined) return
        setPreviewPhase('loading')
        try {
          const value = await callHost({ action: 'preview', sessionId })
          setPreview(typeof value.rendered === 'string' ? value.rendered : '')
          setPreviewPhase('ready')
        } catch (thrown) {
          setPreview(thrown instanceof Error ? thrown.message : String(thrown))
          setPreviewPhase('failed')
        }
      }, [sessionId])

      // Skills + plugins of this profile: read on mount, and again on an explicit re-detect.
      const readInventory = React.useCallback(async () => {
        const load = async () => {
          const list = []
          const errors = []
          try {
            const answer = await props.remote.skills.list({ sessionId })
            if (answer !== undefined && answer !== null && answer.ok === true) list.push(...answer.value.skills)
            else errors.push(answer !== undefined && answer !== null && answer.error !== undefined
              ? `${String(answer.error.code)}: ${String(answer.error.message)}`
              : 'skills/list unavailable')
          } catch (thrown) {
            errors.push(thrown instanceof Error ? thrown.message : String(thrown))
          }
          let inventory = []
          try {
            const answer = await props.remote.pluginInventory.list()
            if (answer !== undefined && answer !== null && answer.ok === true) {
              const snapshot = answer.value
              if (snapshot.managementAvailable === true && props.pluginManager !== undefined) {
                const bundles = await props.pluginManager.listBundles()
                if (bundles !== undefined && bundles !== null && bundles.ok === true) {
                  for (const bundle of bundles.value) {
                    inventory.push({
                      kind: 'bundle',
                      name: bundle.name,
                      title: localized(bundle.meta !== undefined ? bundle.meta.title : undefined) || bundle.name,
                      description: bundle.description || localized(bundle.meta !== undefined ? bundle.meta.description : undefined),
                      version: bundle.version,
                      enabled: bundle.enabled,
                      installed: bundle.installed,
                      availability: bundle.availability,
                      removable: bundle.removable === true,
                      // A `link:` install lives in the user's own checkout: removing it
                      // runs pnpm against that directory, which empties it.
                      linkSource: typeof bundle.source === 'string' && bundle.source.startsWith('link:')
                        ? bundle.source.slice(5)
                        : undefined,
                      toggleable: bundle.availability !== 'missing' && bundle.readOnlyReason === undefined
                        && bundle.name !== SELF_NAME,
                      readOnlyReason: bundle.readOnlyReason,
                      errorCode: bundle.error !== undefined && bundle.error !== null ? bundle.error.code : undefined,
                    })
                  }
                } else {
                  errors.push('pluginManager/listBundles failed')
                }
              } else {
                // Read-only deployment: the Loader inventory is still a truthful list.
                for (const entry of snapshot.entries || []) {
                  inventory.push({
                    kind: 'entry',
                    name: entry.moduleName,
                    title: localized(entry.meta !== undefined ? entry.meta.title : undefined) || entry.moduleName,
                    description: localized(entry.meta !== undefined ? entry.meta.description : undefined),
                    enabled: entry.enabled,
                    installed: true,
                  })
                }
              }
            } else {
              errors.push('pluginInventory/list failed')
            }
          } catch (thrown) {
            errors.push(thrown instanceof Error ? thrown.message : String(thrown))
          }
          inventory.sort((left, right) => left.name.localeCompare(right.name))
          return {
            skills: list.slice().sort((left, right) => left.name.localeCompare(right.name)),
            plugins: inventory,
            errors,
          }
        }
        return load()
      }, [props.remote, props.pluginManager, sessionId])

      /** First read for a Session, and any Session switch. */
      React.useEffect(() => {
        let cancelled = false
        if (sessionId === undefined) {
          setSkills([])
          setPlugins([])
          setPhase('idle')
          return () => { cancelled = true }
        }
        setPhase('loading')
        setError(undefined)
        setDelta(undefined)
        void (async () => {
          const result = await readInventory()
          if (cancelled) return
          setSkills(result.skills)
          setPlugins(result.plugins)
          setPhase('ready')
          setError(result.errors.length > 0 ? result.errors.join('\n') : undefined)
        })()
        return () => { cancelled = true }
      }, [readInventory, sessionId])

      /**
       * Re-detect: ask the Host again for the Session's skills and the profile's
       * plugins, report what changed, and re-read this Session's selection.
       */
      const reload = React.useCallback(async () => {
        if (sessionId === undefined) return
        setRefreshing(true)
        try {
          const result = await readInventory()
          const beforeSkills = new Set(skills.map(skill => skill.name))
          const afterSkills = new Set(result.skills.map(skill => skill.name))
          const beforePlugins = new Set(plugins.map(plugin => plugin.name))
          const afterPlugins = new Set(result.plugins.map(plugin => plugin.name))
          setSkills(result.skills)
          setPlugins(result.plugins)
          setPhase('ready')
          setError(result.errors.length > 0 ? result.errors.join('\n') : undefined)
          setDelta({
            addedSkills: [...afterSkills].filter(name => !beforeSkills.has(name)),
            removedSkills: [...beforeSkills].filter(name => !afterSkills.has(name)),
            addedPlugins: [...afterPlugins].filter(name => !beforePlugins.has(name)),
            removedPlugins: [...beforePlugins].filter(name => !afterPlugins.has(name)),
            at: new Date(),
          })
          try {
            const value = await callHost({ action: 'get', sessionId })
            setPinned(Array.isArray(value.pinned) ? value.pinned : [])
          } catch {
            // The selection read is secondary to the catalog refresh.
          }
        } catch (thrown) {
          setError(thrown instanceof Error ? thrown.message : String(thrown))
        } finally {
          setRefreshing(false)
        }
      }, [skills, plugins, readInventory, sessionId])

      /**
       * Remove one bundle through the profile's plugin manager: the same
       * operation the Plugins page performs, so nothing here bypasses it.
       * @param name - bundle package name.
       */
      const removePlugin = React.useCallback(async name => {
        if (name === SELF_NAME) return
        if (props.pluginManager === undefined) {
          setRemoveError(t('removeUnavailable'))
          return
        }
        setRemoving(name)
        setRemoveError(undefined)
        try {
          const answer = await props.pluginManager.removeBundle(name)
          if (answer === undefined || answer === null || answer.ok !== true) {
            setRemoveError(answer !== undefined && answer !== null && answer.error !== undefined
              ? `${t('removeFailed')}：${String(answer.error.code)}: ${String(answer.error.message)}`
              : t('removeUnavailable'))
            return
          }
          const value = answer.value
          if (value.application === 'failed' || value.application === 'cancelled' || value.error !== undefined) {
            setRemoveError(`${t('removeFailed')}：${value.error !== undefined && value.error !== null
              ? `${String(value.error.code ?? '')} ${String(value.error.message ?? '')}`.trim()
              : value.application}`)
            return
          }
          setConfirmRemove(undefined)
          await reload()
        } catch (thrown) {
          setRemoveError(`${t('removeFailed')}：${thrown instanceof Error ? thrown.message : String(thrown)}`)
        } finally {
          setRemoving(undefined)
        }
      }, [props.pluginManager, reload, t])

      /**
       * Enable or disable one bundle through the profile's plugin manager:
       * `setBundleEnabled` adds the bundle to (or drops it from) the profile's
       * bundle selection; disabling never removes files.
       * @param plugin - the listed bundle row.
       */
      const togglePlugin = React.useCallback(async plugin => {
        if (plugin.name === SELF_NAME) return
        if (props.pluginManager === undefined) {
          setRemoveError(t('removeUnavailable'))
          return
        }
        const next = plugin.enabled !== true
        setBusy(plugin.name)
        setRemoveError(undefined)
        try {
          const answer = await props.pluginManager.setBundleEnabled(plugin.name, next)
          if (answer === undefined || answer === null || answer.ok !== true) {
            setRemoveError(answer !== undefined && answer !== null && answer.error !== undefined
              ? `${t('toggleFailed')}：${String(answer.error.code)}: ${String(answer.error.message)}`
              : t('removeUnavailable'))
            return
          }
          const value = answer.value
          if (value.application === 'failed' || value.application === 'cancelled' || value.error !== undefined) {
            setRemoveError(`${t('toggleFailed')}：${value.error !== undefined && value.error !== null
              ? `${String(value.error.code ?? '')} ${String(value.error.message ?? '')}`.trim()
              : value.application}`)
            return
          }
          await reload()
        } catch (thrown) {
          setRemoveError(`${t('toggleFailed')}：${thrown instanceof Error ? thrown.message : String(thrown)}`)
        } finally {
          setBusy(undefined)
        }
      }, [props.pluginManager, reload, t])

      // Pinned selection of this Session, from the Host store.
      React.useEffect(() => {
        let cancelled = false
        if (sessionId === undefined) {
          setPinned([])
          return () => { cancelled = true }
        }
        void (async () => {
          try {
            const value = await callHost({ action: 'get', sessionId })
            if (!cancelled) setPinned(Array.isArray(value.pinned) ? value.pinned : [])
          } catch (thrown) {
            if (!cancelled) setError(current => `${current === undefined ? '' : `${current}\n`}${thrown instanceof Error ? thrown.message : String(thrown)}`.trim())
          }
        })()
        return () => { cancelled = true }
      }, [sessionId])

      const persist = React.useCallback(async next => {
        if (sessionId === undefined) return
        setPinned(next)
        setSaving(true)
        try {
          await callHost({ action: 'set', sessionId, pinned: next })
        } catch (thrown) {
          setError(thrown instanceof Error ? thrown.message : String(thrown))
        } finally {
          setSaving(false)
        }
      }, [sessionId])

      const toggle = React.useCallback((name, on) => {
        const next = on
          ? (pinned.includes(name) ? pinned : [...pinned, name])
          : pinned.filter(item => item !== name)
        void persist(next)
      }, [pinned, persist])

      const recommended = React.useMemo(() => {
        // The live event window may hold only the latest turn's tail, so the
        // durable turn outline supplies the rest of the conversation's gist.
        const text = `${conversationText || ''}\n${recentTurns || ''}\n${sessionTitle || ''}`.toLowerCase()
        const tokens = tokenize(text).concat(expandHints(text))
        if (tokens.length === 0) return []
        const scored = skills
          .map(skill => ({ name: skill.name, score: scoreSkill(skill, tokens, text) }))
          .filter(item => item.score >= 3)
          .sort((left, right) => right.score - left.score)
        return scored.slice(0, 4).map(item => item.name)
      }, [skills, conversationText, recentTurns, sessionTitle])

      /**
       * Bundle inventory the panel shows. `listBundles` is the profile's whole
       * manageable set — selected, recorded, installation-shipped, and the
       * official on-demand catalog — so entries that exist only in that catalog
       * read as `installed: false`. They stay behind a switch: this panel is
       * about what is here, not about what could be installed.
       */
      const installable = plugins.filter(plugin => plugin.availability === 'missing')
      const basePlugins = showMissing ? plugins : plugins.filter(plugin => plugin.availability !== 'missing')
      const recommendedSet = React.useMemo(() => new Set(recommended), [recommended])
      const recommendedSkills = recommended.length > 0 ? skills.filter(skill => recommendedSet.has(skill.name)) : []

      /**
       * Keyword search over both catalogs. Two tiers: a direct substring hit on
       * the query (exact) wins outright; only when nothing matches the query
       * literally do the tokenized query and its bilingual expansions decide, so
       * `PPT` lands on `pptx` and `沙箱` still finds `sandbox` without dragging
       * every plugin whose name contains `dsh` into the result.
       */
      const matching = React.useMemo(() => {
        const raw = query.trim().toLowerCase()
        if (raw === '') return undefined
        const extra = expandHints(raw).filter(token => token.length >= 4)
        const tokens = tokenize(raw).concat(extra).filter(token => token !== raw && token.length >= 4)
        const weigh = (fields, name) => {
          const hay = fields.filter(Boolean).join(' ').toLowerCase()
          const label = name.toLowerCase()
          let strong = hay.includes(raw) ? 20 : 0
          if (label.includes(raw)) strong += 30
          if (label === raw) strong += 30
          let weak = 0
          for (const token of tokens) if (hay.includes(token)) weak += token.length >= 5 ? 3 : 2
          return { strong, weak }
        }
        const collect = entries => {
          const scored = []
          for (const entry of entries) {
            const { strong, weak } = entry.weigh
            // An expanded-tier hit needs two real term hits, not one generic word.
            if (strong === 0 && weak < 5) continue
            scored.push({ item: entry.item, strong, weak })
          }
          scored.sort((left, right) => right.strong - left.strong
            || right.weak - left.weak
            || left.item.name.localeCompare(right.item.name))
          return scored
        }
        const skillScores = collect(skills.map(skill => ({
          item: skill,
          weigh: weigh([skill.name, skill.description, skill.whenToUse, skill.path], skill.name),
        })))
        const pluginScores = collect(basePlugins.map(plugin => ({
          item: plugin,
          weigh: weigh([plugin.name, plugin.title, plugin.description], plugin.name),
        })))
        const exact = skillScores.some(entry => entry.strong > 0) || pluginScores.some(entry => entry.strong > 0)
        const keep = scores => (exact ? scores.filter(entry => entry.strong > 0) : scores)
        return {
          text: query.trim(),
          tier: exact ? 'exact' : 'expanded',
          extra,
          skills: keep(skillScores),
          plugins: keep(pluginScores),
        }
      }, [basePlugins, query, skills])

      const visibleSkills = matching === undefined ? skills : matching.skills.map(entry => entry.item)
      const visiblePlugins = matching === undefined ? basePlugins : matching.plugins.map(entry => entry.item)

      if (sessionId === undefined) {
        return h('div', { style: S.page }, h('div', { style: S.inner },
          h('div', { style: S.headerRow }, h('h1', { style: S.h1 }, t('title'))),
          h('p', { style: S.subtitle }, t('subtitle')),
          h('div', { style: S.state }, t('noSession')),
        ))
      }

      const loadedNames = new Set(skills.map(skill => skill.name))
      const missingPinned = pinned.filter(name => !loadedNames.has(name))

      const deltaText = delta === undefined
        ? ''
        : [
          `${t('checkedAt')} ${delta.at.toLocaleTimeString()}`,
          ...(delta.addedSkills.length > 0 ? [`${t('skillsAdded')(delta.addedSkills.length)}（${delta.addedSkills.slice(0, 3).join('、')}${delta.addedSkills.length > 3 ? '…' : ''}）`] : []),
          ...(delta.removedSkills.length > 0 ? [`${t('skillsRemoved')(delta.removedSkills.length)}（${delta.removedSkills.slice(0, 3).join('、')}${delta.removedSkills.length > 3 ? '…' : ''}）`] : []),
          ...(delta.addedPlugins.length > 0 ? [`${t('pluginsAdded')(delta.addedPlugins.length)}`] : []),
          ...(delta.removedPlugins.length > 0 ? [`${t('pluginsRemoved')(delta.removedPlugins.length)}`] : []),
        ].join(' · ') + (delta.addedSkills.length + delta.removedSkills.length + delta.addedPlugins.length + delta.removedPlugins.length === 0
          ? ` · ${t('noChange')}`
          : '')

      return h('div', { style: S.page }, h('div', { style: S.inner },
        h('div', { style: { ...S.headerRow, justifyContent: 'space-between' } },
          h('h1', { style: S.h1 }, t('title')),
          h('button', {
            type: 'button',
            style: { ...S.button, opacity: refreshing ? 0.6 : 1 },
            disabled: refreshing,
            onClick: () => { void reload() },
          }, refreshing ? t('detecting') : `⟳ ${t('refresh')}`),
        ),
        h('p', { style: S.subtitle }, t('subtitle')),
        deltaText !== ''
          ? h('div', { style: {...S.hint, marginTop: '6px'} }, `${deltaText} · ${t('reloadHint')}`)
          : null,

        h('div', { style: S.searchRow },
          h('input', {
            type: 'text',
            value: query,
            placeholder: t('searchPlaceholder'),
            'aria-label': t('searchPlaceholder'),
            style: S.input,
            onChange: event => setQuery(event.target.value),
            onKeyDown: event => { if (event.key === 'Escape') setQuery('') },
          }),
          query.trim() === ''
            ? null
            : h('button', { type: 'button', style: S.button, onClick: () => setQuery('') }, t('searchClear')),
        ),
        matching !== undefined
          ? h('div', { style: S.hint },
            `${t('searchSummary')(matching.skills.length, matching.plugins.length, matching.text)}`
            + (matching.tier === 'expanded' && matching.extra.length > 0
              ? ` · ${t('searchExpanded')(matching.extra.slice(0, 6))}`
              : ''))
          : null,

        h('div', { style: S.sessionLine },
          h('span', null, t('session')),
          h('span', { style: { ...S.meta, color: 'var(--dsw-alias-label-primary)' } }, String(sessionId)),
          h('span', { style: { marginLeft: 'auto', ...S.count } },
            saving ? t('loading') : t('pinnedCount')(pinned.length)),
        ),

        missingPinned.length > 0
          ? h('div', { style: { ...S.hint, color: 'var(--dsw-alias-state-warn-primary)' } },
            `${t('missingPinned')}：${missingPinned.join('、')}`)
          : null,

        matching === undefined && recommended.length > 0
          ? h('div', null,
            h('div', { style: S.sectionHead },
              h('h2', { style: S.h2 }, t('recommend')),
              h('span', { style: S.count }, `${String(recommended.length)}`),
            ),
            h('div', { style: S.list },
              recommendedSkills.map(skill => h(SkillRow, {
                key: `rec-${skill.name}`,
                t,
                skill,
                checked: pinned.includes(skill.name),
                recommended: true,
                onToggle: toggle,
              })),
            ),
            h('div', { style: S.actions },
              h('button', {
                type: 'button',
                style: { ...S.button, ...S.buttonPrimary },
                onClick: () => {
                  const merged = pinned.slice()
                  for (const name of recommended) if (!merged.includes(name)) merged.push(name)
                  void persist(merged)
                },
              }, t('applyRecommended')),
            ),
          )
          : null,

        h('div', { style: S.sectionHead },
          h('h2', { style: S.h2 }, t('skills')),
          h('span', { style: S.count }, matching === undefined
            ? `${String(skills.length)} · ${t('pinnedCount')(pinned.length)}`
            : `${String(visibleSkills.length)} / ${String(skills.length)}`),
        ),
        h('p', { style: S.hint }, t('skillsHint')),

        phase === 'loading' ? h('div', { style: S.state }, t('loading')) : null,
        phase === 'ready' && visibleSkills.length === 0
          ? h('div', { style: S.empty }, matching === undefined ? t('noSkills') : t('searchEmpty'))
          : null,
        phase === 'ready'
          ? h('div', { style: S.list },
            visibleSkills.map(skill => h(SkillRow, {
              key: skill.name,
              t,
              skill,
              checked: pinned.includes(skill.name),
              recommended: recommendedSet.has(skill.name),
              onToggle: toggle,
            })),
          )
          : null,
        matching === undefined && recommended.length === 0 && phase === 'ready'
          ? h('div', { style: { ...S.hint, marginTop: '8px' } }, t('recommendEmpty'))
          : null,
        pinned.length > 0
          ? h('div', { style: S.actions },
            h('button', {
              type: 'button', style: S.button, onClick: () => { void persist([]) },
            }, t('clear')),
            h('button', {
              type: 'button', style: S.button, onClick: () => { void loadPreview() },
            }, previewPhase === 'loading' ? t('loading') : t('preview')),
          )
          : null,
        preview !== undefined
          ? h('pre', { style: S.preview }, preview === '' ? t('previewEmpty') : preview)
          : null,

        h('div', { style: S.sectionHead },
          h('h2', { style: S.h2 }, t('plugins')),
          h('span', { style: S.count }, matching === undefined
            ? `${String(basePlugins.length)}`
            : `${String(visiblePlugins.length)} / ${String(basePlugins.length)}`),
        ),
        h('p', { style: S.hint }, t('pluginsHint')),
        installable.length > 0
          ? h('label', { style: { ...S.checkboxRow, margin: '0 0 8px' } },
            h('input', {
              type: 'checkbox',
              checked: showMissing,
              style: S.check,
              onChange: event => setShowMissing(event.target.checked),
            }),
            h('span', { style: S.hint }, t('showMissing')(installable.length)),
          )
          : null,
        visiblePlugins.length === 0 && phase === 'ready'
          ? h('div', { style: S.empty }, matching === undefined ? t('noPlugins') : t('searchEmpty'))
          : null,
        h('div', { style: S.list },
          visiblePlugins.map(plugin => h(PluginRow, {
            key: `${plugin.kind}-${plugin.name}`,
            t,
            plugin,
            confirming: confirmRemove === plugin.name,
            removing: removing === plugin.name,
            busy: busy === plugin.name,
            onToggle: entry => { void togglePlugin(entry) },
            onAskRemove: name => { setConfirmRemove(name); setRemoveError(undefined) },
            onCancelRemove: () => setConfirmRemove(undefined),
            onConfirmRemove: name => { void removePlugin(name) },
          })),
        ),
        removeError !== undefined ? h('div', { style: S.error }, removeError) : null,
        removing !== undefined
          ? h('div', { style: S.hint }, `${t('removing')} ${removing}`)
          : null,
        h('div', { style: S.actions },
          h('button', {
            type: 'button',
            style: S.button,
            onClick: () => { if (typeof props.openPlugins === 'function') props.openPlugins() },
          }, t('openPlugins')),
        ),

        error !== undefined ? h('div', { style: S.error }, `${t('failed')}\n${error}`) : null,
      ))
    }

    /** The sidebar rail icon: a stack of instruction sheets with a check. */
    function SkillHubIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 18
      const active = props.active === true
      const stroke = active ? 'var(--dsw-alias-state-business-primary)' : 'currentColor'
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
        stroke, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, style: { display: 'block' },
      },
        h('rect', { x: 3.5, y: 4.5, width: 12, height: 15, rx: 2 }),
        h('path', { d: 'M7 9h5M7 12.5h5M7 16h3' }),
        h('path', { d: 'M17 8.5l2 2 3.5-3.5', transform: 'translate(-1.5 2)' }),
      )
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.skills', 'remote.pluginInventory', 'sessions', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: COPY.zh, en: COPY.en }), 'skill-hub: dictionaries')
        const t = ctx.locale.bind(NS)
        // Optional: a profile without the management face still gets a read-only plugin list.
        const pluginManager = typeof ctx.get === 'function' ? ctx.get('remote.pluginManager') : undefined

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          // Right after 上下文洞察 (20) and before the shell's More menu.
          order: 25,
          label: () => t('panel'),
          locale: NS,
        }, SkillHubIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            t,
            sessions: ctx.sessions,
            remote: ctx.remote,
            pluginManager,
            openPlugins: () => { ctx.layout.selectPanel('plugins') },
          }),
        }, SkillHubPage))
      },
    }
  },
})
