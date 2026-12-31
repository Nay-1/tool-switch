/**
 * Tool Switch — Host half.
 *
 * Disables tools consistently across declarations (visible/get/getAll/getRegistration), PTC bindings
 * and execution (ctx.tools.guard), persisted atomically to $DSH_HOME/tool-switch/state.json.
 * Toggle state is user-only (HTTP routes for the panel, never exposed as an agent tool).
 */
import { readFile, writeFile, rename, mkdir, readdir, stat } from 'node:fs/promises'
import { existsSync, readFileSync, statSync, watch } from 'node:fs'
import { homedir } from 'node:os'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const name = 'tool-switch'
export const inject = ['tools']

const CATEGORY_ORDER = ['file', 'shell', 'web', 'mcp', 'agent', 'task', 'session', 'system', 'other']
const EXACT_CATEGORY = {
  read: 'file', write: 'file', edit: 'file', multi_edit: 'file', apply_patch: 'file', glob: 'file', grep: 'file', read_image: 'file', str_replace_editor: 'file', lsp: 'file',
  bash: 'shell', pwsh: 'shell', run_code: 'shell', shell: 'shell',
  web_search: 'web', web_fetch: 'web', read_page: 'web', x_search: 'web',
  subagent: 'agent', subagent_fork: 'agent', subagent_oar: 'agent', list_subagent_models: 'agent', send_message: 'agent', wait_agent: 'agent', list_agents: 'agent', interrupt_agent: 'agent',
  todo_write: 'task', todo_read: 'task', create_goal: 'task', get_goal: 'task', update_goal: 'task', exit_plan_mode: 'task', enter_plan_mode: 'task', enter_worktree: 'task', exit_worktree: 'task',
  skill: 'session', compact: 'session', list_session: 'session', list_workspace: 'session',
  plugin_manager: 'system', plugin_market: 'system', cordis_inspect: 'system', present: 'system', create_skill: 'system', ask_user_question: 'system', load_workspace_dependencies: 'system', change_host: 'system', list_host: 'system',
  list_mcp_resources: 'mcp', read_mcp_resource: 'mcp', list_mcp_resource_templates: 'mcp',
}
const PREFIX_CATEGORY = [
  ['document_', 'file'], ['notebook_', 'file'], ['terminal_', 'shell'], ['user_terminal_', 'shell'], ['job_', 'shell'],
  ['http_', 'web'], ['fetch_', 'web'], ['team_', 'agent'], ['subagent_', 'agent'], ['schedule_', 'task'], ['task_', 'task'],
  ['session_', 'session'], ['archive_', 'session'], ['memory_', 'session'], ['context_', 'session'], ['plugin_', 'system'],
]
const NON_TOOL_PKG_RE = /(cordis-client-runner|deepseek-chat-import|web-search-deepseek|web-deepseek-api|web-fetch-http|mcp-client|client-runner)$/
const STACK_SKIP_RE = /\/(?:@deepseek-ai\/(?:dsh-tools|cordis)(?:\/|$)|cordis\/|@cordisjs\/|cordis-plugin-[a-z-]+\/)/
const TEAM_TOOL_NAMES = new Set(['team_task_create', 'team_task_list', 'team_task_get', 'team_task_update'])
// Conditional tools that stay hidden until a live agent actually receives them: document_* needs
// the office skill, exit_plan_mode needs plan mode, team_task_* needs agent-team mode. Without any
// live agent there is no declaration to learn from, so the include harvest must skip these.
const CONDITIONAL_GATED_TOOL_NAMES = new Set([
  ...TEAM_TOOL_NAMES,
  'document_render', 'document_convert', 'document_recalculate',
  'exit_plan_mode',
])

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const safeString = (v) => (typeof v === 'string' && v !== '' ? v : undefined)
const entryIdOf = (entry) => safeString(entry?.id) || safeString(entry?.options?.id)
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const dshHomeDir = () => (process.env.DSH_HOME?.trim() || path.join(homedir(), '.dsh'))

function categorizeTool(name, kind) {
  if (kind === 'mcp' || name.startsWith('mcp__')) return 'mcp'
  if (EXACT_CATEGORY[name]) return EXACT_CATEGORY[name]
  for (const [prefix, cat] of PREFIX_CATEGORY) if (name.startsWith(prefix)) return cat
  return 'other'
}

function summarize(text) {
  if (typeof text !== 'string') return ''
  for (const raw of text.split('\n')) {
    const s = raw.trim()
    if (s) return s.length > 240 ? `${s.slice(0, 237)}...` : s
  }
  return ''
}

// Model-facing tool declaration size, using the same fixed-density heuristic as DSH's
// token meter and dsh-context (4 chars ≈ 1 token + 4 structural tokens).
function estimateToolTokens(def) {
  if (!def || typeof def.name !== 'string') return 0
  try {
    const payload = { name: def.name, description: def.description || '', parameters: def.parameters ?? {} }
    return Math.ceil(JSON.stringify(payload).length / 4) + 4
  } catch { return 0 }
}

function mcpServerFromToolName(name) {
  if (typeof name !== 'string' || !name.startsWith('mcp__')) return undefined
  const rest = name.slice(5)
  const idx = rest.indexOf('__')
  return (idx > 0 ? rest.slice(0, idx) : rest).trim() || undefined
}

function normalizePackageName(spec) {
  if (typeof spec !== 'string' || spec === '' || /^(file:\/\/|\/|\.\/|\.\.\/)/.test(spec)) return undefined
  const parts = spec.split('/')
  if (spec.startsWith('@')) return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : spec
  return parts[0]
}

function extractDefinitions(cand, out) {
  if (!cand) return
  if (Array.isArray(cand.definitions)) { for (const d of cand.definitions) extractDefinitions(d, out); return }
  if (typeof cand.name === 'string' && cand.name !== '') out.push(cand)
}

function getRawService(ctx, name) {
  try {
    const store = ctx.reflect?.store
    if (store) for (const sym of Object.getOwnPropertySymbols(store)) {
      const impl = store[sym]
      if (impl && impl.name === name && impl.value !== undefined) return impl.value
    }
  } catch { /* fall through */ }
  try { return ctx.get(name) } catch { return undefined }
}

function findMethodHolder(obj, method) {
  for (let cur = obj; cur && cur !== Object.prototype; cur = Object.getPrototypeOf(cur)) {
    if (Object.prototype.hasOwnProperty.call(cur, method) && typeof cur[method] === 'function') return cur
  }
  return undefined
}

function findScopeSymbol(ctx) {
  for (let cur = ctx; cur && cur !== Object.prototype; cur = Object.getPrototypeOf(cur)) {
    for (const s of Object.getOwnPropertySymbols(cur)) if (s.description === 'dsh.scope') return s
  }
  return undefined
}

function collectEntries(treeOrLoader) {
  const out = []
  try { for (const e of treeOrLoader?.entries?.() || []) if (e && !e.options?.group) out.push(e) } catch { /* ignore */ }
  return out
}

export async function apply(ctx) {
  const log = ctx.logger?.child ? ctx.logger.child('tool-switch') : ctx.logger
  const warn = (msg) => { try { (log || console).warn(`[tool-switch] ${msg}`) } catch { /* ignore */ } }
  const rawTools = getRawService(ctx, 'tools')
  if (!rawTools) throw new Error('tool-switch: tools service unavailable')

  // Cached JSON reads (package.json / locale files are static during process lifetime).
  const jsonFileCache = new Map()
  function readJsonSync(file) {
    if (jsonFileCache.has(file)) return jsonFileCache.get(file)
    let val = null
    try { if (existsSync(file)) val = JSON.parse(readFileSync(file, 'utf8')) } catch { /* ignore */ }
    jsonFileCache.set(file, val)
    return val
  }
  const isDirSync = (p) => { try { return statSync(p).isDirectory() } catch { return false } }

  function findPackageRoot(startDir, expectedName, maxUp = 8) {
    let dir = startDir
    for (let i = 0; i < maxUp && dir; i++) {
      const pj = path.join(dir, 'package.json')
      if (existsSync(pj)) {
        const pkg = readJsonSync(pj)
        if (pkg && (expectedName ? pkg.name === expectedName : typeof pkg.name === 'string' && pkg.name.length > 0)) return dir
      }
      const next = path.dirname(dir)
      if (next === dir) break
      dir = next
    }
    return undefined
  }

  function pluginTitleOf(rootDir) {
    if (!rootDir) return undefined
    for (const loc of ['zh', 'en']) {
      const t = readJsonSync(path.join(rootDir, 'locale', `${loc}.json`))?.meta?.title
      if (typeof t === 'string' && t.trim()) return t.trim()
    }
    return undefined
  }

  // --- Persisted disabled state (shared Set drives all three layers synchronously) ---
  const stateDir = path.join(dshHomeDir(), 'tool-switch')
  const stateFile = path.join(stateDir, 'state.json')
  const shared = { disabled: new Set(), revision: 1 }
  const canonicalDisabled = (set) => JSON.stringify([...set].sort())
  let lastKnownSerialized = '[]'
  let dirtySeq = 0
  const backfillMemo = new Map()

  function markDirty(kind = 'tools') {
    if (!dirty || kind === 'tools') dirtyKind = kind
    dirty = true
    dirtySeq++
    if (kind === 'tools') backfillMemo.clear()
  }
  const bumpRevision = () => { shared.revision++ }

  function applyDisabledSet(input) {
    const next = new Set()
    for (const n of input) if (typeof n === 'string' && n !== '' && n.length <= 200) next.add(n)
    const ser = canonicalDisabled(next)
    if (ser === lastKnownSerialized) return false
    lastKnownSerialized = ser
    shared.disabled = next
    markDirty('toggle')
    bumpRevision()
    return true
  }

  try {
    const raw = JSON.parse(await readFile(stateFile, 'utf8'))
    if (Array.isArray(raw?.disabled)) {
      shared.disabled = new Set(raw.disabled.filter(n => typeof n === 'string' && n !== '' && n.length <= 200))
      lastKnownSerialized = canonicalDisabled(shared.disabled)
    }
  } catch (err) {
    if (err?.code !== 'ENOENT') warn(`state read skipped: ${err?.message || err}`)
  }
  try { await mkdir(stateDir, { recursive: true }) } catch (err) { warn(`state mkdir skipped: ${err?.message || err}`) }

  let writeChain = Promise.resolve()
  function persistState() {
    const payload = JSON.stringify({ version: 1, disabled: [...shared.disabled].sort() }, null, 2) + '\n'
    lastKnownSerialized = canonicalDisabled(shared.disabled)
    const doWrite = async () => {
      await mkdir(stateDir, { recursive: true })
      const tmp = `${stateFile}.${process.pid}.tmp`
      await writeFile(tmp, payload, 'utf8')
      await rename(tmp, stateFile)
    }
    const result = writeChain.then(doWrite, doWrite)
    writeChain = result.catch(err => warn(`state save failed: ${err?.message || err}`))
    return result
  }

  try {
    let watchTimer = null
    const watcher = watch(stateDir, { persistent: false }, (_ev, filename) => {
      if (filename && filename !== 'state.json') return
      if (watchTimer) clearTimeout(watchTimer)
      watchTimer = setTimeout(async () => {
        try {
          const parsed = JSON.parse(await readFile(stateFile, 'utf8'))
          if (Array.isArray(parsed?.disabled)) applyDisabledSet(parsed.disabled)
        } catch { /* transient rename window */ }
      }, 90)
    })
    ctx.effect(() => () => { if (watchTimer) clearTimeout(watchTimer); try { watcher.close() } catch { /* ignore */ } }, 'tool-switch: state watcher')
  } catch (err) {
    warn(`state watcher unavailable: ${err?.message || err}`)
  }

  // --- Origin tracking ---
  const defOrigin = globalThis[Symbol.for('@local/tool-switch/defOrigin')] || (globalThis[Symbol.for('@local/tool-switch/defOrigin')] = new WeakMap())
  const activeRegs = new Map() // name -> Map<regId, origin>
  const fallbackNameOrigin = new Map() // name -> origin
  const pkgOriginsByTool = new Map() // name -> Map<pkgName, { origin, presets: Set, count }>
  let nextRegId = 1

  function recordToolPackageOrigin(name, origin) {
    if (!name || !origin?.packageName) return
    let m = pkgOriginsByTool.get(name)
    if (!m) pkgOriginsByTool.set(name, (m = new Map()))
    let rec = m.get(origin.packageName)
    if (!rec) m.set(origin.packageName, (rec = { origin, presets: new Set(), count: 0 }))
    if (origin.presetId) rec.presets.add(origin.presetId)
    rec.count++
  }

  const presetByMountFiber = new WeakMap()
  const generationKeyToPreset = new Map()
  const presetGenByKey = new Map()
  let kScopeSymbol

  function refreshPresetMaps() {
    const agentPresets = getRawService(ctx, 'agentPresets')
    const gens = agentPresets?.generations
    if (!(gens instanceof Map)) return agentPresets
    try {
      for (const [key, gen] of gens) {
        const pid = gen?.mount?.presetId
        if (typeof pid !== 'string') continue
        generationKeyToPreset.set(key, pid)
        presetGenByKey.set(key, gen)
        if (gen.mount.fiber) presetByMountFiber.set(gen.mount.fiber, pid)
        if (!kScopeSymbol && gen.mount.tree?.ctx) kScopeSymbol = findScopeSymbol(gen.mount.tree.ctx)
      }
    } catch (err) { warn(`preset map refresh failed: ${err?.message || err}`) }
    return agentPresets
  }

  function scopeKeyOf(c) {
    if (!c) return undefined
    if (!kScopeSymbol) kScopeSymbol = findScopeSymbol(c)
    if (!kScopeSymbol) return undefined
    try { return c[kScopeSymbol] } catch { return undefined }
  }

  function originFromContext(callerCtx, toolName) {
    const agentPresets = refreshPresetMaps()
    const fiber = callerCtx?.fiber
    const chain = fiber ? (() => { const out = [], seen = new Set(); for (let cur = fiber; cur && !seen.has(cur); cur = cur.parent?.fiber) { seen.add(cur); out.push(cur) } return out })() : []
    const entry = chain.find(f => f.entry)?.entry
    let presetId
    try { presetId = agentPresets?.composedPreset?.(callerCtx) || undefined } catch { /* ignore */ }
    if (!presetId) {
      const sk = scopeKeyOf(callerCtx)
      if (sk !== undefined) presetId = generationKeyToPreset.get(sk)
    }
    if (!presetId) { for (const f of chain) if (presetByMountFiber.has(f)) { presetId = presetByMountFiber.get(f); break } }

    const base = { presetId, scoped: scopeKeyOf(callerCtx) !== undefined }
    const mcpServer = mcpServerFromToolName(toolName)
    if (mcpServer) {
      return { kind: 'mcp', mcpServer, packageName: entry ? normalizePackageName(entry.options?.name) : undefined, entryId: entry ? entryIdOf(entry) : undefined, ...base }
    }
    if (entry) {
      const pkg = normalizePackageName(entry.options?.name)
      return {
        kind: pkg?.startsWith('@deepseek-ai/') ? 'builtin' : pkg ? 'plugin' : 'runtime',
        packageName: pkg || safeString(entry.options?.name),
        entryId: entryIdOf(entry),
        ...base,
      }
    }
    return { kind: 'runtime', ...base, scoped: true }
  }

  function rememberDefOrigin(def, origin) {
    if (!def || typeof def !== 'object' || !origin) return
    const prev = defOrigin.get(def)
    if (!prev || origin.packageName || origin.mcpServer || (!prev.packageName && !prev.mcpServer)) defOrigin.set(def, origin)
  }

  const pkgRootFromFileCache = new Map()
  const entryIdByPkgCache = new Map()
  let entryIdCacheSize = -1

  function packageFromFilePath(filePath) {
    if (!filePath || !path.isAbsolute(filePath)) return undefined
    if (pkgRootFromFileCache.has(filePath)) return pkgRootFromFileCache.get(filePath)
    let found
    let dir = path.dirname(filePath)
    for (let i = 0; i < 12 && dir; i++) {
      const pj = path.join(dir, 'package.json')
      if (existsSync(pj)) {
        const name = readJsonSync(pj)?.name
        if (typeof name === 'string' && name.length > 0) { found = { rootDir: dir, pkgName: name }; break }
      }
      const next = path.dirname(dir)
      if (next === dir) break
      dir = next
    }
    pkgRootFromFileCache.set(filePath, found || null)
    return found
  }

  function entryIdForPackage(pkgName, contextOrigin) {
    if (contextOrigin?.packageName === pkgName && contextOrigin.entryId) return contextOrigin.entryId
    try {
      const loader = getRawService(ctx, 'loader')
      const entries = loader && typeof loader.entries === 'function' ? [...loader.entries()] : []
      if (entries.length !== entryIdCacheSize || !entryIdByPkgCache.has(pkgName)) {
        entryIdCacheSize = entries.length
        for (const entry of entries) {
          if (!entry || entry.options?.group) continue
          const p = normalizePackageName(entry.options?.name)
          if (p && !entryIdByPkgCache.has(p)) entryIdByPkgCache.set(p, entryIdOf(entry))
        }
      }
      return entryIdByPkgCache.get(pkgName)
    } catch { return undefined }
  }

  function originFromRegisterStack(callerCtx, contextOrigin) {
    let stackText
    try { const holder = {}; Error.captureStackTrace(holder, originFromRegisterStack); stackText = holder.stack } catch { return undefined }
    if (typeof stackText !== 'string') return undefined
    let ourDir = ''
    try { ourDir = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]+$/, '') } catch { /* ignore */ }
    const lineRe = /\(?((?:file:\/\/\/)[^()\s]+|\/[^()\s]+?\.(?:mjs|cjs|js|mts|cts|ts)):\d+:\d+\)?/g
    let m
    while ((m = lineRe.exec(stackText)) !== null) {
      let filePath
      try { filePath = m[1].startsWith('file://') ? fileURLToPath(m[1]) : m[1] } catch { continue }
      const norm = filePath.split(path.sep).join('/')
      if ((ourDir && norm.startsWith(ourDir + '/')) || STACK_SKIP_RE.test(norm)) continue
      const pkgInfo = packageFromFilePath(filePath)
      if (!pkgInfo || pkgInfo.pkgName === '@local/tool-switch') continue
      return {
        kind: pkgInfo.pkgName.startsWith('@deepseek-ai/') ? 'builtin' : 'plugin',
        packageName: pkgInfo.pkgName,
        entryId: entryIdForPackage(pkgInfo.pkgName, contextOrigin),
        pluginTitle: pluginTitleOf(pkgInfo.rootDir),
        presetId: contextOrigin?.presetId,
        scoped: contextOrigin?.scoped ?? (scopeKeyOf(callerCtx) !== undefined),
      }
    }
    return undefined
  }

  // --- Patch ToolsService prototype (reversible on unload) ---
  const patches = []
  function patchMethod(target, method, factory) {
    const holder = findMethodHolder(target, method)
    if (!holder) { warn(`method ${method} not found on ToolsService; skipped`); return undefined }
    const original = holder[method]
    const wrapped = factory(original)
    holder[method] = wrapped
    patches.push(() => { if (holder[method] === wrapped) holder[method] = original })
    return original
  }

  // Snapshot attribution must see disabled tools too: the original getAll() reads
  // this.visible(), so without a bypass a disabled tool would vanish from every
  // non-PTC preset (only the PTC branch reads origVisible directly).
  let bypassDisabledFilter = 0
  const withoutDisabledFilter = (fn) => {
    bypassDisabledFilter++
    try { return fn() } finally { bypassDisabledFilter-- }
  }

  const origVisible = patchMethod(rawTools, 'visible', (orig) => function (scope) {
    const map = orig.call(this, scope)
    if (bypassDisabledFilter || !shared.disabled.size || !map || typeof map[Symbol.iterator] !== 'function') return map
    const next = new Map(map)
    for (const key of shared.disabled) next.delete(key)
    return next
  })
  const origGetRegistration = patchMethod(rawTools, 'getRegistration', (orig) => function (name, scope) {
    return !bypassDisabledFilter && shared.disabled.has(name) ? undefined : orig.call(this, name, scope)
  })
  const origGet = patchMethod(rawTools, 'get', (orig) => function (name, scope) {
    return !bypassDisabledFilter && shared.disabled.has(name) ? undefined : orig.call(this, name, scope)
  })
  const origGetAll = patchMethod(rawTools, 'getAll', (orig) => function (scope) {
    const list = orig.call(this, scope)
    return !bypassDisabledFilter && shared.disabled.size && Array.isArray(list) ? list.filter(t => t && !shared.disabled.has(t.name)) : list
  })

  patchMethod(rawTools, 'register', (orig) => function (tool) {
    const callerCtx = this?.ctx && typeof this.ctx === 'object' && this.ctx.fiber ? this.ctx : ctx
    let origin
    try {
      const contextOrigin = originFromContext(callerCtx, tool?.name)
      origin = mcpServerFromToolName(tool?.name) ? contextOrigin : (originFromRegisterStack(callerCtx, contextOrigin) || contextOrigin)
      rememberDefOrigin(tool, origin)
      if (tool?.name) recordToolPackageOrigin(tool.name, origin)
    } catch { /* never break registration for tracking */ }

    const dispose = orig.call(this, tool)
    if (!tool || typeof tool.name !== 'string') return dispose
    const regId = nextRegId++
    let byId = activeRegs.get(tool.name)
    if (!byId) activeRegs.set(tool.name, (byId = new Map()))
    byId.set(regId, { origin, def: tool })
    const prev = fallbackNameOrigin.get(tool.name)
    if (!prev || (!origin?.scoped && prev.scoped) || origin?.packageName || origin?.mcpServer) fallbackNameOrigin.set(tool.name, origin)
    markDirty()

    let disposed = false
    return (...args) => {
      if (!disposed) {
        disposed = true
        const m = activeRegs.get(tool.name)
        if (m) { m.delete(regId); if (m.size === 0) activeRegs.delete(tool.name) }
        markDirty()
      }
      return typeof dispose === 'function' ? dispose(...args) : undefined
    }
  })

  ctx.effect(() => () => { for (const undo of patches.splice(0).reverse()) { try { undo() } catch { /* ignore */ } } }, 'tool-switch: restore prototype')
  ctx.effect(() => (ctx.get('tools') || rawTools).guard((exec) => {
    if (exec?.name && shared.disabled.has(exec.name)) {
      return { reason: `Tool "${exec.name}" is currently disabled by the user via Tool Switch (侧边栏「工具开关」). Do not call it; ask the user to enable it if needed.` }
    }
    return undefined
  }), 'tool-switch: disabled tool guard')
  ctx.on('tools/change', () => { try { markDirty() } catch { /* ignore */ } })

  // --- Package source & catalog matching (backfill for tools registered before plugin load) ---
  const toRequireAnchor = (baseUrl) => {
    if (typeof baseUrl !== 'string' || !baseUrl) return undefined
    try {
      if (baseUrl.startsWith('file://')) return createRequire(baseUrl)
      return path.isAbsolute(baseUrl) ? createRequire(pathToFileURL(baseUrl).href) : undefined
    } catch { return undefined }
  }

  const staticAnchors = []
  {
    let argvPkg
    try {
      let dir = path.dirname(process.argv[1] || '')
      for (let i = 0; i < 6 && dir; i++) {
        const pj = path.join(dir, 'package.json')
        if (existsSync(pj)) { if (readJsonSync(pj)?.name === '@deepseek-ai/dsh') { argvPkg = pj; break } }
        const next = path.dirname(dir)
        if (next === dir) break
        dir = next
      }
    } catch { /* ignore */ }
    const candidates = [
      process.env.DSH_INSTALL_DIR ? path.join(process.env.DSH_INSTALL_DIR, 'package.json') : undefined,
      argvPkg,
      process.env.DSH_PROFILE_DIR ? path.join(process.env.DSH_PROFILE_DIR, 'cordis.yml') : undefined,
      path.join(dshHomeDir(), 'profiles', process.env.DSH_PROFILE || 'web', 'cordis.yml'),
      import.meta.url,
    ]
    for (const c of candidates) {
      const req = c && toRequireAnchor(c)
      if (req && !staticAnchors.includes(req)) staticAnchors.push(req)
    }
  }

  const pkgSourceCache = new Map()
  const pkgMetaCache = new Map()
  const entryCache = new WeakMap()
  const pkgPresetCounts = new Map()
  let catalogToolMapPromise = null

  function recordPkgPreset(pkgName, presetId) {
    if (!pkgName || !presetId) return
    if (!pkgPresetCounts.has(pkgName)) pkgPresetCounts.set(pkgName, new Set())
    pkgPresetCounts.get(pkgName).add(presetId)
  }
  const presetCountOf = (pkg) => pkgPresetCounts.get(pkg)?.size || 0

  function resolveEntryRootDir(entry, loadCacheUrls) {
    try {
      const spec = entry.options?.name
      if (typeof spec !== 'string' || spec === '') return undefined
      const baseUrl = entry.parent?.tree?.ctx?.baseUrl
      if (/^(file:\/\/|\/|\.\/|\.\.\/)/.test(spec)) {
        const fsPath = fileURLToPath(spec.startsWith('file://') ? new URL(spec) : new URL(spec, baseUrl || 'file:///'))
        return findPackageRoot(isDirSync(fsPath) ? fsPath : path.dirname(fsPath), undefined) || (isDirSync(fsPath) ? fsPath : path.dirname(fsPath))
      }
      const pkgName = normalizePackageName(spec)
      if (!pkgName) return undefined
      const entryReq = toRequireAnchor(baseUrl)
      for (const req of entryReq ? [entryReq, ...staticAnchors] : staticAnchors) {
        for (const s of [spec, `${pkgName}/package.json`, pkgName]) {
          try {
            const resolved = req.resolve(s)
            if (!resolved || resolved.startsWith('node:')) continue
            const fp = resolved.startsWith('file://') ? fileURLToPath(resolved) : resolved
            if (path.isAbsolute(fp) && existsSync(fp)) return findPackageRoot(path.dirname(fp), pkgName) || findPackageRoot(path.dirname(fp), undefined) || path.dirname(fp)
          } catch { /* try next */ }
        }
      }
      const needle = `/${pkgName}/`
      for (const u of loadCacheUrls || []) {
        const idx = u.indexOf(needle)
        if (idx !== -1) { try { const root = fileURLToPath(u.slice(0, idx + needle.length - 1) + '/'); if (existsSync(root)) return root } catch { /* ignore */ } }
      }
      return undefined
    } catch { return undefined }
  }

  function readPackageSourceText(rootDir) {
    if (!rootDir) return Promise.resolve('')
    if (pkgSourceCache.has(rootDir)) return Promise.resolve(pkgSourceCache.get(rootDir))
    const task = (async () => {
      const candidates = []
      const pkg = readJsonSync(path.join(rootDir, 'package.json'))
      if (pkg) {
        if (typeof pkg.main === 'string') candidates.push(pkg.main)
        if (typeof pkg.module === 'string') candidates.push(pkg.module)
        const walkExports = (o) => { if (typeof o === 'string') candidates.push(o); else if (isPlainObject(o)) for (const v of Object.values(o)) walkExports(v) }
        if (pkg.exports) walkExports(pkg.exports)
      }
      for (const sub of ['lib', 'dist', 'src', '']) {
        try {
          const files = await readdir(sub ? path.join(rootDir, sub) : rootDir)
          for (const f of files) if (/\.(mjs|cjs|js)$/.test(f)) candidates.push(path.relative(rootDir, path.join(rootDir, sub, f)))
        } catch { /* missing dir */ }
      }
      const texts = []
      const seen = new Set()
      let totalBytes = 0
      for (const rel of candidates) {
        const full = path.resolve(rootDir, rel)
        if ((!full.startsWith(rootDir + path.sep) && full !== rootDir) || seen.has(full)) continue
        seen.add(full)
        try {
          const st = await stat(full)
          if (!st.isFile() || st.size > 2_500_000) continue
          if (totalBytes + st.size > 6_000_000) break
          totalBytes += st.size
          texts.push(await readFile(full, 'utf8'))
        } catch { /* skip */ }
      }
      return texts.join('\n')
    })()
    pkgSourceCache.set(rootDir, task)
    return task.then(val => { pkgSourceCache.set(rootDir, val); return val })
  }

  function packageMeta(rootDir, fallbackPkg) {
    const key = rootDir || fallbackPkg || ''
    if (!key) return Promise.resolve({})
    if (pkgMetaCache.has(key)) return Promise.resolve(pkgMetaCache.get(key))
    return Promise.resolve().then(() => {
      const pkg = rootDir ? readJsonSync(path.join(rootDir, 'package.json')) : null
      const val = { packageName: fallbackPkg || pkg?.name, pluginTitle: pluginTitleOf(rootDir) }
      pkgMetaCache.set(key, val)
      return val
    })
  }

  function entrySourceInfo(entry, loadCacheUrls) {
    if (entryCache.has(entry)) return entryCache.get(entry)
    const task = (async () => {
      const rootDir = resolveEntryRootDir(entry, loadCacheUrls)
      let pkgName = normalizePackageName(entry.options?.name)
      const text = rootDir ? await readPackageSourceText(rootDir).catch(() => '') : ''
      const meta = await packageMeta(rootDir ? findPackageRoot(rootDir, undefined, 5) || rootDir : undefined, pkgName)
      if (!pkgName && meta.packageName) pkgName = meta.packageName
      let cfgText = ''
      try { cfgText = JSON.stringify(entry.options?.config || {}) } catch { /* ignore */ }
      return { pkgName, rootDir, text, meta, cfgText }
    })()
    entryCache.set(entry, task)
    return task
  }

  function loadCatalogToolMap() {
    if (catalogToolMapPromise) return catalogToolMapPromise
    catalogToolMapPromise = (async () => {
      const map = new Map()
      const add = (t, pkg) => { if (t && pkg) { if (!map.has(t)) map.set(t, new Set()); map.get(t).add(pkg) } }
      try {
        let catPath = process.env.DSH_INSTALL_DIR ? path.join(process.env.DSH_INSTALL_DIR, 'docs', 'tool-catalog.md') : undefined
        if (!catPath || !existsSync(catPath)) {
          catPath = undefined
          for (const req of staticAnchors) {
            try {
              let dir = path.dirname(req.resolve('@deepseek-ai/dsh-tools/package.json'))
              for (let i = 0; i < 8 && dir; i++) {
                const c1 = path.join(dir, 'docs', 'tool-catalog.md')
                const c2 = path.join(dir, '@deepseek-ai', 'dsh', 'docs', 'tool-catalog.md')
                if (existsSync(c1)) { catPath = c1; break }
                if (existsSync(c2)) { catPath = c2; break }
                const next = path.dirname(dir)
                if (next === dir) break
                dir = next
              }
              if (catPath) break
            } catch { /* try next */ }
          }
        }
        if (!catPath || !existsSync(catPath)) return map
        const md = await readFile(catPath, 'utf8')
        const extract = (cell) => cell && cell !== '-' ? [...cell.matchAll(/`([A-Za-z_][A-Za-z0-9_]*)`/g)].map(m => m[1]) : []
        for (const line of md.split('\n')) {
          if (!line.startsWith('| `')) continue
          const cols = line.split('|').map(c => c.trim())
          const pkg = /`([^`]+)`/.exec(cols[1] || '')?.[1]
          if (!pkg) continue
          for (const t of extract(cols[2])) add(t, pkg)
          for (const t of extract(cols[5])) add(t, pkg)
        }
      } catch { /* catalog optional */ }
      return map
    })()
    return catalogToolMapPromise
  }

  function configToolNameMatch(config, toolName) {
    if (!isPlainObject(config)) return 0
    try {
      for (const [k, v] of Object.entries(config)) {
        if (v === toolName && typeof v === 'string') return /tool_?name/i.test(k) || /^name$/i.test(k) ? 950 : 600
      }
    } catch { /* ignore */ }
    return 0
  }

  const entryObj = (pkgName, entry) => ({ kind: pkgName.startsWith('@deepseek-ai/') ? 'builtin' : 'plugin', packageName: pkgName, ...(entry ? { entryId: entryIdOf(entry) } : {}) })

  async function backfillOrigin(toolName, candidateEntries, loadCacheUrls) {
    if (backfillMemo.has(toolName)) return backfillMemo.get(toolName) || undefined
    const result = await computeBackfillOrigin(toolName, candidateEntries, loadCacheUrls)
    backfillMemo.set(toolName, result || null)
    return result
  }

  async function computeBackfillOrigin(toolName, candidateEntries, loadCacheUrls) {
    const catalogPkgs = (await loadCatalogToolMap()).get(toolName)
    const active = candidateEntries.filter(e => { try { return e && !e.disabled } catch { return false } })

    if (catalogPkgs?.size) {
      const matches = active.filter(e => catalogPkgs.has(normalizePackageName(e.options?.name)))
      if (matches.length) {
        matches.sort((a, b) => presetCountOf(normalizePackageName(b.options?.name)) - presetCountOf(normalizePackageName(a.options?.name)))
        return entryObj(normalizePackageName(matches[0].options?.name), matches[0])
      }
      const pkg = [...catalogPkgs].sort((a, b) => (presetCountOf(b) - presetCountOf(a)) || (a.length - b.length))[0]
      return entryObj(pkg)
    }

    for (const entry of active) {
      if (configToolNameMatch(entry.options?.config, toolName) >= 900) {
        const pkg = normalizePackageName(entry.options?.name)
        if (pkg) {
          const rootDir = resolveEntryRootDir(entry, loadCacheUrls)
          const meta = await packageMeta(rootDir ? findPackageRoot(rootDir, undefined, 5) || rootDir : undefined, pkg)
          return { ...entryObj(pkg, entry), pluginTitle: meta.pluginTitle }
        }
      }
    }

    const escaped = escapeRegExp(toolName)
    const namePropRe = new RegExp(`name\\s*:\\s*["'\`]${escaped}["'\`]`)
    const defineToolRe = new RegExp(`defineTool[\\w\\s)]*\\(\\s*\\{[\\s\\S]{0,600}?name\\s*:\\s*["'\`]${escaped}["'\`]`)
    let best = null, bestScore = 0
    for (const entry of active) {
      const info = await entrySourceInfo(entry, loadCacheUrls)
      if (!info?.text) continue
      const pkgLower = (info.pkgName || '').toLowerCase()
      let score = defineToolRe.test(info.text) ? 650 : namePropRe.test(info.text) ? 400 : 0
      if (!score) continue
      if (catalogPkgs?.has(info.pkgName)) score += 1000
      score += configToolNameMatch(entry.options?.config, toolName)
      if (pkgLower.includes('tool-')) score += 60
      if (info.cfgText.includes(toolName)) score += 80
      if (NON_TOOL_PKG_RE.test(pkgLower)) score -= 250
      if (score >= 300 && score > bestScore) { bestScore = score; best = { info, entry } }
    }
    if (best) {
      const pkg = best.info.meta.packageName || best.info.pkgName
      return { kind: (pkg || '').startsWith('@deepseek-ai/') ? 'builtin' : 'plugin', packageName: pkg, entryId: entryIdOf(best.entry), pluginTitle: best.info.meta.pluginTitle }
    }
    return undefined
  }

  function buildSourceObject(origin, toolName) {
    const mcpServer = origin?.mcpServer || mcpServerFromToolName(toolName)
    if (mcpServer) {
      return { key: `mcp:${mcpServer}`, kind: 'mcp', label: mcpServer, shortLabel: mcpServer, packageName: origin?.packageName || '@deepseek-ai/dsh-mcp-client', entryId: origin?.entryId, mcpServer }
    }
    const pkg = origin?.packageName
    if (pkg) {
      return {
        key: `pkg:${pkg}`,
        kind: origin?.kind === 'builtin' || pkg.startsWith('@deepseek-ai/') ? 'builtin' : 'plugin',
        label: pkg,
        shortLabel: pkg.startsWith('@deepseek-ai/') ? pkg.slice('@deepseek-ai/'.length) : pkg,
        pluginTitle: origin?.pluginTitle,
        packageName: pkg,
        entryId: origin?.entryId,
      }
    }
    const pid = origin?.presetId
    return { key: pid ? `preset:${pid}` : 'runtime:host', kind: 'runtime', label: pid ? `Preset: ${pid}` : 'Host runtime', shortLabel: pid ? `Preset: ${pid}` : 'Host runtime', presetId: pid, entryId: origin?.entryId }
  }

  // --- Inventory snapshot ---
  let dirty = true
  let dirtyKind = 'tools'
  let buildingPromise = null
  let cachedData = null
  let cachedSignature = ''
  // Definitions captured by the last full snapshot, keyed by tool name. Agent-gated tools
  // (document_*, exit_plan_mode, team_task_*) live in included AgentToolRegistries that the
  // direct layer lookups cannot reach without an agent scope, so /schema falls back here.
  let snapshotDefs = new Map()

  function structureSignature(data) {
    return JSON.stringify([
      data.tools.map(t => [t.name, t.category, t.source.key, t.summary, t.tokenEstimate ?? 0, t.presets.join(','), t.modelVisibleNow ? 1 : 0, t.featureGate || '']),
      data.featureGates || null,
      data.ptcDirect?.summary || '',
      data.ptcDirect?.tokenEstimate ?? 0,
    ])
  }

  function applyToggleFastPath() {
    const prevTools = cachedData.data.tools
    if (shared.disabled.size) {
      const present = new Set(prevTools.map(t => t.name))
      for (const n of shared.disabled) if (!present.has(n)) { dirtyKind = 'tools'; dirty = true; return null }
    }
    const mapped = []
    let enabledCount = 0
    for (const t of prevTools) {
      const enabled = !shared.disabled.has(t.name)
      if (t.unloaded && enabled) continue
      mapped.push(t.enabled === enabled ? t : { ...t, enabled })
      if (enabled) enabledCount++
    }
    const tools = mapped.length === prevTools.length && mapped.every((t, i) => t === prevTools[i]) ? prevTools : mapped
    const data = { ...cachedData.data, tools, stats: { ...cachedData.data.stats, enabled: enabledCount, disabled: tools.length - enabledCount } }
    cachedData = { revision: shared.revision, data }
    if (dirtyKind === 'toggle') { dirty = false; dirtyKind = 'tools' }
    return cachedData
  }

  async function computeSnapshot() {
    const agentPresets = refreshPresetMaps()
    const agentsSvc = getRawService(ctx, 'agents')
    const loader = getRawService(ctx, 'loader')
    const rootEntries = collectEntries(loader)

    const loadCacheUrls = []
    try { if (loader?.internal?.loadCache?.keys) for (const k of loader.internal.loadCache.keys()) loadCacheUrls.push(String(k)) } catch { /* ignore */ }

    let presetsRoster = [], defaultPresetId
    try {
      if (agentPresets) {
        defaultPresetId = agentPresets.defaultId
        // Mirror the session-mode picker: only offered presets (hidden presets and disabled legacy
        // presets are excluded). Fall back to the raw list on hosts without remoteExportList.
        let rows = null
        try {
          if (typeof agentPresets.remoteExportList === 'function') {
            const exported = await agentPresets.remoteExportList()
            if (Array.isArray(exported?.presets)) rows = exported.presets
          }
        } catch { /* fall back to raw list */ }
        if (!rows) {
          rows = await agentPresets.list() || []
          if (typeof agentPresets.offered === 'function') {
            try { rows = rows.filter(p => agentPresets.offered(p.id)) } catch { /* ignore */ }
          }
        }
        presetsRoster = rows.map(p => ({ id: p.id, label: p.name || p.id, isDefault: p.isDefault ?? (p.id === defaultPresetId) }))
      }
    } catch (err) { warn(`preset list failed: ${err?.message || err}`) }

    const toolsByName = new Map()
    const ensureEntry = (name) => {
      let e = toolsByName.get(name)
      if (!e) toolsByName.set(name, (e = { def: undefined, presetSet: new Set(), agentPresetIds: new Set(), globalVisible: false, agentCount: 0, candidateLists: [], origins: [] }))
      return e
    }
    const recordDef = (def, { presetId, agentPresetId, globalLayer, agentSeen, candidateEntries } = {}) => {
      if (!def || typeof def.name !== 'string') return
      const e = ensureEntry(def.name)
      if (!e.def) e.def = def
      if (presetId) e.presetSet.add(presetId)
      if (agentPresetId) e.agentPresetIds.add(agentPresetId)
      if (globalLayer) e.globalVisible = true
      if (agentSeen) e.agentCount++
      if (candidateEntries) e.candidateLists.push(candidateEntries)
      const knownOrigin = defOrigin.get(def)
      if (knownOrigin) { e.origins.push(knownOrigin); recordToolPackageOrigin(def.name, knownOrigin) }
    }
    const recordMap = (map, meta) => {
      if (!map?.values) return
      const defs = []
      for (const cand of map.values()) extractDefinitions(cand, defs)
      for (const d of defs) recordDef(d, meta)
    }

    const allPresetEntriesSet = new Set()
    try { if (agentPresets?.generations instanceof Map) for (const gen of agentPresets.generations.values()) for (const e of collectEntries(gen?.mount?.tree)) allPresetEntriesSet.add(e) } catch { /* ignore */ }
    const globalCandidates = [...new Set([...rootEntries, ...allPresetEntriesSet])]

    // 1. Global visible tools
    try { recordMap(withoutDisabledFilter(() => (origVisible ? origVisible.call(rawTools, undefined) : null)), { globalLayer: true, candidateEntries: globalCandidates }) }
    catch (err) { warn(`global visible read failed: ${err?.message || err}`) }

    // Live agents' declared tool sets are the ground truth for agent-gated tools: the preset
    // layer harvest below must not attribute conditional tools (document_*, exit_plan_mode)
    // that no live agent currently receives.
    let liveAgents = []
    try { liveAgents = agentsSvc?.list?.() || [] } catch { liveAgents = [] }
    const liveDeclaredAll = new Set()
    const liveDeclaredByPreset = new Map()
    for (const agent of liveAgents) {
      try {
        let pid
        try { pid = agentPresets?.composedPreset?.(agent.ctx) || undefined } catch { /* ignore */ }
        const names = new Set()
        if (origGetAll) {
          const declared = withoutDisabledFilter(() => origGetAll.call(rawTools, agent) || null)
          if (declared && declared.length) for (const def of declared) if (def?.name) names.add(def.name)
        }
        if (origVisible) {
          const defs = []
          const map = withoutDisabledFilter(() => origVisible.call(rawTools, agent))
          for (const cand of map?.values?.() || []) extractDefinitions(cand, defs)
          for (const d of defs) if (d?.name) names.add(d.name)
        }
        for (const n of names) {
          liveDeclaredAll.add(n)
          if (pid) {
            let set = liveDeclaredByPreset.get(pid)
            if (!set) liveDeclaredByPreset.set(pid, (set = new Set()))
            set.add(n)
          }
        }
      } catch { /* ignore single agent failure */ }
    }

    // 2. Preset scopes in parallel (acquireScope leases are concurrency-safe; sync Map writes are atomic)
    const presetIsPtc = new Map()
    const allowPresets = []
    if (agentPresets && typeof agentPresets.acquireScope === 'function') {
      await Promise.all(presetsRoster.map(async (preset) => {
        let lease
        try {
          lease = await agentPresets.acquireScope(preset.id)
          refreshPresetMaps()
          const scopeKey = lease.key
          const gen = presetGenByKey.get(scopeKey) || (agentPresets.generations instanceof Map ? agentPresets.generations.get(scopeKey) : undefined)
          const pTreeEntries = collectEntries(gen?.mount?.tree)
          for (const e of pTreeEntries) { allPresetEntriesSet.add(e); recordPkgPreset(normalizePackageName(e.options?.name), preset.id) }
          const combinedEntries = [...new Set([...pTreeEntries, ...rootEntries])]
          // What the preset's root declares to the model: a PTC root binds every registration inside
          // programs (run_code sub-calls), a native registry with an `allow` list limits the model to
          // those names, and any other root declares everything visible in the scope.
          const ptcRoot = pTreeEntries.some(e => e?.options?.name === '@deepseek-ai/dsh-tool-registry-ptc')
          let allowNames
          for (const e of pTreeEntries) {
            if (e?.options?.name !== '@deepseek-ai/dsh-tool-registry-native') continue
            const allow = e.options?.config?.allow
            if (Array.isArray(allow) && allow.length > 0) allowNames = new Set(allow.filter(n => typeof n === 'string'))
          }
          presetIsPtc.set(preset.id, ptcRoot)
          let declared = null
          try { declared = withoutDisabledFilter(() => (origGetAll ? origGetAll.call(rawTools, scopeKey) || null : null)) } catch { /* root unavailable */ }
          if (!ptcRoot && allowNames) {
            // A native root with an `allow` list declares exactly those names to the model. Their
            // definitions are usually agent-gated (an AgentToolRegistry inside preset layers never
            // appears in a preset-scope view), so attribute them from the completed inventory below.
            allowPresets.push([preset.id, allowNames])
          } else {
            if (!ptcRoot && declared && declared.length) {
              for (const def of declared) recordDef(def, { presetId: preset.id, candidateEntries: combinedEntries.length ? combinedEntries : rootEntries })
            } else {
              const scopeMap = withoutDisabledFilter(() => (origVisible ? origVisible.call(rawTools, scopeKey) : null))
              const seenInScope = new Set()
              if (scopeMap?.values) {
                const defs = []
                for (const cand of scopeMap.values()) extractDefinitions(cand, defs)
                for (const d of defs) { seenInScope.add(d.name); recordDef(d, { presetId: preset.id, candidateEntries: combinedEntries }) }
              }
              if (declared) for (const def of declared) recordDef(def, { presetId: preset.id, candidateEntries: combinedEntries.length ? combinedEntries : rootEntries })
              const layer = rawTools.layers?.peek?.(scopeKey)
              if (layer?.tools) for (const name of layer.tools.keys()) if (!seenInScope.has(name)) recordDef(layer.tools.get(name), { presetId: preset.id, candidateEntries: pTreeEntries })
            }
            // Names the preset layer's includes offer only unscoped: agent-gated tools (an
            // AgentToolRegistry inside this preset's tree, e.g. the web tools) never appear in any
            // scoped view, yet a session in this preset reaches them at runtime. The layer's
            // include table still offers every entry unscoped, so harvest them here.
            try {
              const layer = rawTools.layers?.peek?.(scopeKey)
              if (layer) {
                const liveNames = liveDeclaredByPreset.get(preset.id) || liveDeclaredAll
                for (const name of layer.names()) {
                  if (liveNames.size > 0) {
                    if (!liveNames.has(name)) continue
                  } else if (CONDITIONAL_GATED_TOOL_NAMES.has(name)) continue
                  const def = layer.candidate(name, undefined)
                  if (def && typeof def.name === 'string') recordDef(def, { presetId: preset.id, candidateEntries: pTreeEntries })
                }
              }
            } catch { /* harvest is best-effort */ }
          }
        } catch (err) {
          warn(`preset scope read failed for ${preset.id}: ${err?.message || err}`)
        } finally {
          if (lease) { try { await lease[Symbol.asyncDispose]?.() } catch { /* ignore */ } }
        }
      }))
    }

    // 3. Live agent scopes (exact Agent instance keys for AgentToolRegistry such as team_task_*)
    const agentCandidates = [...new Set([...allPresetEntriesSet, ...rootEntries])]
    for (const agent of liveAgents) {
      try {
        let livePresetId
        try { livePresetId = agentPresets?.composedPreset?.(agent.ctx) || undefined } catch { /* ignore */ }
        // Same rule as preset scopes: a session whose preset uses a non-PTC root declares
        // exactly getAll(agent) to the model (an allow-listed or inherited native root).
        let declaredAgent = null
        if (livePresetId !== undefined && presetIsPtc.get(livePresetId) === false && origGetAll) {
          try { declaredAgent = withoutDisabledFilter(() => origGetAll.call(rawTools, agent) || null) } catch { /* root unavailable */ }
        }
        if (declaredAgent && declaredAgent.length) {
          for (const def of declaredAgent) recordDef(def, { agentSeen: true, agentPresetId: livePresetId, candidateEntries: agentCandidates })
        } else {
          const seenInAgent = new Map()
          const collectAgentMap = (map) => { for (const cand of map?.values?.() || []) { const defs = []; extractDefinitions(cand, defs); for (const d of defs) if (d && typeof d.name === 'string' && !seenInAgent.has(d.name)) seenInAgent.set(d.name, d) } }
          if (origVisible) withoutDisabledFilter(() => collectAgentMap(origVisible.call(rawTools, agent)))
          if (origGetAll) try { withoutDisabledFilter(() => { for (const def of origGetAll.call(rawTools, agent) || []) if (def?.name && !seenInAgent.has(def.name)) seenInAgent.set(def.name, def) }) } catch { /* ignore */ }
          for (const def of seenInAgent.values()) recordDef(def, { agentSeen: true, agentPresetId: livePresetId, candidateEntries: agentCandidates })
        }
      } catch { /* ignore single agent failure */ }
    }

    // Allow-listed native roots declare exactly their allow names; the definitions are often
    // agent-gated (AgentToolRegistry in preset layers), so attribute them from the completed
    // inventory rather than any scope view.
    for (const [allowPresetId, allowNames] of allowPresets) {
      for (const [name, info] of toolsByName) {
        if (!allowNames.has(name) || !info.def) continue
        recordDef(info.def, { presetId: allowPresetId })
      }
    }

    // Session-level feature gate info (native 智能体团队协作 toggle)
    const agentTeamsSvc = getRawService(ctx, 'agentTeams')
    let teamDefaultEnabled = false, teamEnabledAgentCount = 0
    if (agentTeamsSvc) {
      try { const rawDef = agentTeamsSvc.defaultEnabled; teamDefaultEnabled = typeof rawDef?.get === 'function' ? Boolean(rawDef.get()) : Boolean(rawDef) } catch { /* ignore */ }
      if (typeof agentTeamsSvc.isEnabled === 'function') for (const a of liveAgents) { try { if (agentTeamsSvc.isEnabled(a)) teamEnabledAgentCount++ } catch { /* ignore */ } }
    }

    for (const disabledName of shared.disabled) ensureEntry(disabledName)

    // Resolve tracked origins synchronously; parallelize backfill for the remaining unbacked names.
    const sortedNames = [...toolsByName.keys()].sort((a, b) => a.localeCompare(b))
    const resolvedOrigin = new Map()
    const pendingBackfill = []
    for (const name of sortedNames) {
      const info = toolsByName.get(name)
      let origin
      const byReg = activeRegs.get(name)
      if (byReg?.size) {
        for (const { origin: o } of byReg.values()) if (o && (!origin || (!o.scoped && origin.scoped) || (o.packageName && !origin.packageName))) origin = o
      }
      if (!origin) origin = info.origins.find(o => o && (o.packageName || o.mcpServer))
      if (!origin) { const o = info.origins.find(x => x?.presetId); if (o) origin = { ...o } }
      if (!origin) origin = fallbackNameOrigin.get(name)

      if (!origin || (!origin.packageName && !origin.mcpServer)) {
        const mcpServer = mcpServerFromToolName(name)
        if (mcpServer) origin = { kind: 'mcp', mcpServer, packageName: origin?.packageName, entryId: origin?.entryId, presetId: origin?.presetId }
        else {
          const candSet = new Set()
          for (const list of info.candidateLists) for (const e of list) candSet.add(e)
          if (candSet.size) { pendingBackfill.push({ name, merged: [...candSet], baseOrigin: origin }); continue }
        }
      }
      resolvedOrigin.set(name, origin)
    }
    await Promise.all(pendingBackfill.map(async ({ name, merged, baseOrigin }) => {
      let origin = baseOrigin
      try { const bf = await backfillOrigin(name, merged, loadCacheUrls); if (bf) origin = { ...bf, presetId: baseOrigin?.presetId } } catch { /* ignore */ }
      resolvedOrigin.set(name, origin)
    }))

    const tools = []
    let ptcDirect = null
    const presetIds = presetsRoster.map(p => p.id)
    for (const name of sortedNames) {
      // Conditionally activated tools (document_*, exit_plan_mode, team_task_*) are explained
      // in the panel's info card and never listed, even when a live session has activated them.
      if (CONDITIONAL_GATED_TOOL_NAMES.has(name)) continue
      const info = toolsByName.get(name)
      let origin = resolvedOrigin.get(name)
      const primarySource = buildSourceObject(origin, name)
      const presets = [...new Set([...presetIds, ...info.agentPresetIds])].filter(id => info.presetSet.has(id) || info.agentPresetIds.has(id))
      if (presets.length === 0) continue
      const unloaded = !info.def
      const enabled = !shared.disabled.has(name)
      const modelVisibleNow = !unloaded && (info.presetSet.size > 0 || info.agentCount > 0 || (presetsRoster.length === 0 && info.globalVisible))

      let sourceObj = primarySource, altPackages = []
      const pkgOrigins = pkgOriginsByTool.get(name)
      if (pkgOrigins?.size) {
        if (origin?.packageName && pkgOrigins.has(origin.packageName)) {
          altPackages = [...pkgOrigins.keys()].filter(p => p !== origin.packageName).sort()
        } else if (primarySource.packageName && !pkgOrigins.has(primarySource.packageName)) {
          const ranked = [...pkgOrigins.entries()].sort((a, b) => (b[1].presets.size - a[1].presets.size) || (b[1].count - a[1].count) || a[0].localeCompare(b[0]))
          sourceObj = buildSourceObject(ranked[0][1].origin, name)
          altPackages = ranked.slice(1).map(r => r[0])
        } else {
          altPackages = [...pkgOrigins.keys()].filter(p => p !== sourceObj.packageName).sort()
        }
      }

      const isTeamTool = sourceObj.packageName === '@deepseek-ai/dsh-tool-agent-team' || TEAM_TOOL_NAMES.has(name)
      const entry = {
        name,
        // run_code is shown as its own direct-declaration row, so keep its full description there.
        summary: name === 'run_code' ? (info.def?.description || '') : summarize(info.def?.description),
        tokenEstimate: estimateToolTokens(info.def),
        category: categorizeTool(name, sourceObj.kind),
        enabled,
        modelVisibleNow,
        featureGate: agentTeamsSvc && isTeamTool ? 'agent-team' : undefined,
        source: sourceObj,
        altPackages,
        presets,
        globalVisible: info.globalVisible,
        agentDynamic: info.agentCount > 0 && info.presetSet.size === 0 && !info.globalVisible,
        agentCount: info.agentCount,
        unloaded,
      }
      // PTC's direct wrapper tool is not one of the tools callable inside run_code programs;
      // expose it separately as the PTC direct tool so the callable tool count stays accurate.
      if (name === 'run_code') { ptcDirect = { ...entry, ptcDirect: true }; continue }
      tools.push(entry)
    }

    const sourcesMap = new Map()
    let enabledCount = 0
    for (const t of tools) {
      if (t.enabled) enabledCount++
      if (!sourcesMap.has(t.source.key)) sourcesMap.set(t.source.key, { ...t.source, count: 0 })
      sourcesMap.get(t.source.key).count++
    }
    const sources = [...sourcesMap.values()].sort((a, b) => {
      const order = { mcp: 0, plugin: 1, builtin: 2, runtime: 3 }
      return (order[a.kind] ?? 4) - (order[b.kind] ?? 4) || a.label.localeCompare(b.label)
    })

    const defs = new Map()
    for (const [name, info] of toolsByName) if (info.def) defs.set(name, info.def)
    snapshotDefs = defs

    return {
      categories: CATEGORY_ORDER,
      presets: presetsRoster,
      sources,
      stats: { total: tools.length, enabled: enabledCount, disabled: tools.length - enabledCount, sourceCount: sources.length },
      featureGates: agentTeamsSvc ? { agentTeam: { defaultEnabled: teamDefaultEnabled, enabledAgentCount: teamEnabledAgentCount, agentCount: liveAgents.length } } : null,
      ptcDirect,
      tools,
    }
  }

  async function getSnapshot(force = false) {
    if (force) { dirty = true; dirtyKind = 'tools' }
    if (!dirty && cachedData) return cachedData
    if (dirty && dirtyKind === 'toggle' && cachedData) {
      const fast = applyToggleFastPath()
      if (fast) return fast
    }
    if (buildingPromise) return buildingPromise
    const startSeq = dirtySeq
    buildingPromise = (async () => {
      try {
        const data = await computeSnapshot()
        const sig = structureSignature(data)
        const hadData = cachedData !== null
        cachedData = { revision: shared.revision, data }
        if (dirtySeq === startSeq || dirtyKind === 'toggle') { dirty = false; dirtyKind = 'tools' }
        if (hadData && sig !== cachedSignature) bumpRevision()
        cachedSignature = sig
        cachedData.revision = shared.revision
        if (cachedData.data.tools.some(t => t.enabled === shared.disabled.has(t.name) || (t.unloaded && !shared.disabled.has(t.name)))) {
          if (!applyToggleFastPath()) { dirty = true; dirtyKind = 'tools' }
        }
        return cachedData
      } finally {
        buildingPromise = null
      }
    })()
    return buildingPromise
  }

  const warmTimer = setTimeout(() => { getSnapshot().catch(err => warn(`initial scan failed: ${err?.message || err}`)) }, 50)
  ctx.effect(() => () => clearTimeout(warmTimer), 'tool-switch: warmup timer')

  ctx.effect(() => {
    const disposers = []
    try { disposers.push(ctx.on('session/event', (_s, ev) => { if (ev && (ev.type === 'team/mode' || ev.type === 'agent-preset/selected')) markDirty('tools') }, { global: true })) } catch { /* ignore */ }
    for (const ev of ['agent/created', 'agent/disposed']) {
      try { disposers.push(ctx.on(ev, () => markDirty('tools'))) } catch { /* ignore */ }
    }
    return () => { for (const d of disposers) { try { if (typeof d === 'function') d() } catch { /* ignore */ } } }
  }, 'tool-switch: availability listeners')

  // --- HTTP API (owner-authenticated via Connection) ---
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
  const badRequest = (msg) => json(400, { ok: false, error: { code: 'bad_request', message: msg } })

  ctx.inject(['connection'], (scope) => {
    const connection = scope.connection
    if (!connection?.fetch) return

    const registerRoute = (suffix, methods, handler) => {
      scope.effect(() => connection.fetch.register({
        path: `/api/tool-switch${suffix}`,
        methods,
        requestBody: 'buffered',
        fetch: async (request) => {
          try { return await handler(request) }
          catch (err) { warn(`route ${suffix} failed: ${err?.message || err}`); return json(500, { ok: false, error: { code: 'internal', message: String(err?.message || err) } }) }
        },
      }), `tool-switch ${suffix} route`)
    }

    registerRoute('/state', ['GET'], async (request) => {
      const url = new URL(request.url)
      const revParam = url.searchParams.get('rev')
      const snap = await getSnapshot(url.searchParams.get('refresh') === '1')
      if (revParam !== null && Number(revParam) === snap.revision) return json(200, { ok: true, unchanged: true, revision: snap.revision })
      return json(200, { ok: true, ...snap })
    })

    registerRoute('/schema', ['GET'], async (request) => {
      const name = new URL(request.url).searchParams.get('name') || ''
      if (!name || name.length > 200) return badRequest('Invalid tool name')
      let def
      try {
        const layers = rawTools.layers
        def = layers?.global?.tools?.get?.(name)
        if (!def && layers?.scoped) for (const layer of layers.scoped.values()) { def = layer.tools?.get?.(name); if (def) break }
        if (!def && origGetRegistration) def = origGetRegistration.call(rawTools, name, undefined)
      } catch { /* ignore */ }
      if (!def) {
        try {
          await getSnapshot()
          def = snapshotDefs.get(name)
        } catch { /* ignore */ }
      }
      if (!def) return json(404, { ok: false, error: { code: 'not_found', message: 'Tool not found' } })
      let parameters
      try { parameters = JSON.parse(JSON.stringify(def.parameters ?? {})) } catch { parameters = {} }
      return json(200, { ok: true, data: { name: def.name, description: def.description || '', parameters } })
    })

    registerRoute('/toggle', ['POST'], async (request) => {
      const body = await request.json().catch(() => null)
      if (!isPlainObject(body) || typeof body.name !== 'string' || !body.name || body.name.length > 200 || typeof body.enabled !== 'boolean') {
        return badRequest('Expected { name: string, enabled: boolean }')
      }
      const next = new Set(shared.disabled)
      if (body.enabled) next.delete(body.name); else next.add(body.name)
      applyDisabledSet(next)
      await persistState()
      const snap = await getSnapshot()
      return json(200, { ok: true, revision: snap.revision })
    })

    registerRoute('/bulk', ['POST'], async (request) => {
      const body = await request.json().catch(() => null)
      if (!isPlainObject(body)) return badRequest('Invalid JSON body')
      if (body.resetAll === true) applyDisabledSet([])
      else {
        if (!Array.isArray(body.names) || typeof body.enabled !== 'boolean' || body.names.length > 20000) {
          return badRequest('Expected { names: string[], enabled: boolean }')
        }
        const next = new Set(shared.disabled)
        for (const n of body.names) {
          if (typeof n !== 'string' || !n || n.length > 200) continue
          if (body.enabled) next.delete(n); else next.add(n)
        }
        applyDisabledSet(next)
      }
      await persistState()
      const snap = await getSnapshot()
      return json(200, { ok: true, revision: snap.revision })
    })
  })
}
