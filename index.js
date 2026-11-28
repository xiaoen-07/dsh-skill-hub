/**
 * Host half of the skill-hub bundle.
 *
 * Owns two things the browser cannot do itself:
 * 1. Per-session pinned skill names, persisted under `$DSH_HOME/storages/skill-hub/`.
 * 2. The agent-scoped system-prompt section that renders every pinned skill's
 *    full body into the next request, so a checked skill is in effect without
 *    a `skill` tool call.
 *
 * The browser reaches this half through one buffered POST route,
 * `/api/skill-hub/state`, registered inside Connection's authentication fence.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const name = 'skill-hub'

/** Services this half needs; a profile without them leaves the row inactive instead of throwing. */
export const inject = ['agents', 'skills', 'systemPrompt', 'connection', 'workingDirectory']

/** The one route the panel talks to. */
const STATE_ROUTE = '/api/skill-hub/state'

/** Prompt section identity; a scoped section shadows a global one of the same name. */
const SECTION_NAME = 'skill-hub:pinned-skills'

/** Between the tool guidance band (<= 5000) and deliverable references (9000). */
const SECTION_ORDER = 8500

const STATE_VERSION = 1
const MAX_PINNED = 24
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Resolve the storage directory the way the rest of the profile does.
 * @returns absolute directory for this plugin's data files.
 */
function storageRoot() {
  const home = typeof process.env.DSH_HOME === 'string' && process.env.DSH_HOME.trim() !== ''
    ? process.env.DSH_HOME
    : path.join(os.homedir(), '.dsh')
  return path.join(home, 'storages', 'skill-hub')
}

/** @returns absolute path of the selections file. */
function statePath() {
  return path.join(storageRoot(), 'selections.v1.json')
}

/**
 * Read the whole selections file, tolerating a missing or unreadable one.
 * @returns `{ version, sessions }`; never throws.
 */
function readState() {
  try {
    const parsed = JSON.parse(fs.readFileSync(statePath(), 'utf8'))
    if (parsed !== null && typeof parsed === 'object'
      && parsed.sessions !== null && typeof parsed.sessions === 'object') {
      return { version: STATE_VERSION, sessions: parsed.sessions }
    }
  } catch {
    // A missing first-run file and a corrupt one land here; both start empty.
  }
  return { version: STATE_VERSION, sessions: {} }
}

/**
 * Write the selections file atomically (temp + rename).
 * @param state - the complete state to persist.
 */
function writeState(state) {
  const file = statePath()
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

/**
 * Pinned names recorded for one session.
 * @param state - the read state.
 * @param sessionId - session key.
 * @returns the recorded names, filtered to strings.
 */
function pinnedOf(state, sessionId) {
  const entry = state.sessions[sessionId]
  const pinned = entry !== null && typeof entry === 'object' ? entry.pinned : undefined
  return Array.isArray(pinned) ? pinned.filter(item => typeof item === 'string') : []
}

/**
 * Normalize a client-supplied name list.
 * @param raw - whatever the browser sent.
 * @returns unique, validated kebab-case names capped at {@link MAX_PINNED}.
 */
function normalizePinned(raw) {
  const pinned = []
  if (!Array.isArray(raw)) return pinned
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim()
    if (!SKILL_NAME.test(trimmed) || pinned.includes(trimmed)) continue
    pinned.push(trimmed)
    if (pinned.length >= MAX_PINNED) break
  }
  return pinned
}

/**
 * One skill definition as prompt text.
 * @param skill - loaded definition from `ctx.skills.get`.
 * @returns the rendered block.
 */
function renderSkill(skill) {
  const lines = [`## skill: ${skill.name}`]
  if (typeof skill.provider === 'string' && skill.provider !== '') lines.push(`provider: ${skill.provider}`)
  const base = skill.resourceBase
  if (base !== null && typeof base === 'object') {
    if (base.kind === 'directory' && typeof base.path === 'string') lines.push(`resource directory: ${base.path}`)
    if (base.kind === 'url' && typeof base.url === 'string') lines.push(`resource url: ${base.url}`)
    if (base.kind === 'opaque' && typeof base.description === 'string') lines.push(`resource: ${base.description}`)
  }
  lines.push('', String(skill.content ?? '').trim())
  return lines.join('\n')
}

/**
 * Render the pinned set for one agent, loading every body through the skill registry.
 * @param ctx - plugin context.
 * @param agent - the agent whose scope and working directory the lookup uses.
 * @param names - pinned skill names.
 * @returns the section text, or the empty string when nothing resolves.
 */
async function renderPinned(ctx, agent, names) {
  if (names.length === 0) return ''
  const signal = new AbortController().signal
  let cwd
  try {
    cwd = await ctx.workingDirectory.ensure(agent, signal)
  } catch {
    return ''
  }
  const lookup = { cwd, signal, scope: agent }
  const blocks = []
  const loaded = []
  for (const skillName of names) {
    try {
      const skill = await ctx.skills.get(skillName, lookup)
      if (skill === undefined || skill === null) continue
      // A check in the panel is a human gesture, the same claim a leading `/name`
      // makes, so user-invocable-only skills are honored here too.
      const invocation = skill.invocation
      if (invocation !== null && typeof invocation === 'object' && invocation.userInvocable === false) continue
      blocks.push(renderSkill(skill))
      loaded.push(skillName)
    } catch {
      // One unavailable skill must not drop the rest of the pinned set.
    }
  }
  if (blocks.length === 0) return ''
  return [
    '<system-reminder>',
    `The user pinned ${String(loaded.length)} skill${loaded.length === 1 ? '' : 's'} to this conversation in the skill hub panel. Their full instructions are reproduced below and are active for every step of this conversation: follow them, and re-check this block when a task touches their subject. The user can unpin a skill at any time; a skill that disappears from this block is no longer active.`,
    '',
    blocks.join('\n\n'),
    '</system-reminder>',
  ].join('\n')
}

/**
 * Host plugin body: selections store, prompt section per agent, and the state route.
 * @param ctx - Host context.
 */
export function apply(ctx) {
  /** sessionId -> rendered section text, refreshed when the selection or the agent changes. */
  const rendered = new Map()
  /** sessionId -> the section disposer registered on that agent's context. */
  const disposers = new Map()

  /**
   * Re-resolve one session's pinned text and publish it to the section.
   * @param sessionId - session key.
   * @param names - current pinned names.
   */
  const refresh = async (sessionId, names) => {
    const agents = ctx.agents
    const agent = agents !== undefined && typeof agents.get === 'function' ? agents.get(sessionId) : undefined
    if (agent === undefined || agent === null) {
      rendered.set(sessionId, '')
      return
    }
    const text = await renderPinned(ctx, agent, names)
    rendered.set(sessionId, text)
  }

  /** Register the pinned-skills section on each new agent's own scope. */
  const attach = (agent) => {
    if (agent === undefined || agent === null) return
    const sessionId = agent.session.id
    if (disposers.has(sessionId)) return
    const disposer = agent.ctx.effect(() => agent.ctx.systemPrompt.section({
      name: SECTION_NAME,
      order: SECTION_ORDER,
      // Read at assembly time: a selection change takes effect on the next request.
      text: () => rendered.get(sessionId) ?? '',
    }), 'skill-hub: pinned skills section')
    disposers.set(sessionId, disposer)
    const names = pinnedOf(readState(), sessionId)
    if (names.length > 0) void refresh(sessionId, names)
  }

  ctx.on('agent/created', ({ agent }) => { attach(agent) })

  // Sessions opened before this bundle loaded have no `agent/created` event to
  // hear: claim them now so a pin works in a conversation that is already open.
  ctx.effect(() => {
    const agents = ctx.agents
    if (agents === undefined || typeof agents.list !== 'function') return () => {}
    for (const agent of agents.list()) {
      try {
        attach(agent)
      } catch {
        // One unusual agent must not stop the rest.
      }
    }
    return () => {}
  }, 'skill-hub: existing agents')

  /** Answer one panel request. */
  ctx.effect(() => ctx.connection.fetch.register({
    path: STATE_ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      let body
      try {
        body = await request.json()
      } catch {
        return json({ ok: false, error: { code: 'skill-hub/bad-request', message: 'body is not JSON' } }, 400)
      }
      const sessionId = body !== null && typeof body === 'object' && typeof body.sessionId === 'string'
        ? body.sessionId
        : ''
      if (sessionId === '') {
        return json({ ok: false, error: { code: 'skill-hub/bad-request', message: 'sessionId is required' } }, 400)
      }
      if (body.action === 'get') {
        const state = readState()
        const entry = state.sessions[sessionId]
        return json({
          ok: true,
          value: {
            sessionId,
            pinned: pinnedOf(state, sessionId),
            updatedAt: entry !== null && typeof entry === 'object' && typeof entry.updatedAt === 'number'
              ? entry.updatedAt
              : null,
          },
        })
      }
      if (body.action === 'preview') {
        const names = pinnedOf(readState(), sessionId)
        const agents = ctx.agents
        const agent = agents !== undefined && typeof agents.get === 'function' ? agents.get(sessionId) : undefined
        let text = ''
        if (agent !== undefined && agent !== null && names.length > 0) {
          try {
            text = await renderPinned(ctx, agent, names)
          } catch (error) {
            return json({
              ok: false,
              error: { code: 'skill-hub/render-failed', message: error instanceof Error ? error.message : String(error) },
            }, 500)
          }
        }
        return json({ ok: true, value: { sessionId, pinned: names, rendered: text } })
      }
      if (body.action === 'set') {        const pinned = normalizePinned(body.pinned)
        const state = readState()
        state.sessions[sessionId] = { pinned, updatedAt: Date.now() }
        try {
          writeState(state)
        } catch (error) {
          return json({
            ok: false,
            error: { code: 'skill-hub/write-failed', message: error instanceof Error ? error.message : String(error) },
          }, 500)
        }
        void refresh(sessionId, pinned)
        return json({ ok: true, value: { sessionId, pinned } })
      }
      return json({ ok: false, error: { code: 'skill-hub/bad-request', message: `unknown action "${String(body.action)}"` } }, 400)
    },
  }), 'skill-hub: state route')

  /** Drop loaded text and the per-agent sections this plugin owns. */
  ctx.effect(() => () => {
    for (const disposer of disposers.values()) {
      try {
        disposer()
      } catch {
        // A disposed agent context may already have withdrawn it.
      }
    }
    disposers.clear()
    rendered.clear()
  }, 'skill-hub: teardown')
}

/**
 * JSON response helper with caching disabled.
 * @param payload - JSON-serializable body.
 * @param status - HTTP status.
 * @returns the response.
 */
function json(payload, status = 200) {
  return Response.json(payload, { status, headers: { 'cache-control': 'no-store' } })
}
