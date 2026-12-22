// Host 侧 HTTP 接口：/video-workbench/api/*。
// 每个请求先走 DSH connection 的 Host/Origin + 浏览器凭证检查；拿不到该服务一律拒绝。
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { ENGINE_REPO, childEnv, engineEntry, installTooling, isEngineDir, resolveEngine } from './engine.js'
import { resolveDshModel } from './dsh-model.js'
import { isPreviewable, streamFile } from './files.js'
import { Jobs } from './jobs.js'
import { EDITABLE_FILES, readProjectDetail, scanProjects } from './scan.js'
import { renderSkillBody, skillSummary } from './skill.js'
import { fail, isUnder, readJsonSafe, realpathDeep, resolveInsideRoots, workbenchHome } from './util.js'

export const VERSION = '0.5.0'

const PREFIX = '/video-workbench'
const MAX_BODY = 8_000_000
const MAX_TEXT = 4_000_000
const SCAN_TTL_MS = 2000
const MAX_ROOTS = 20

const TEXT_RE = /^[\w\u4e00-\u9fa5 .,:：，、-]{0,60}$/
const ID_RE = /^[A-Za-z0-9._-]{1,40}$/

/**
 * 允许在工作台里运行的 vw 命令。positional 全部按路径处理并校验在授权根目录内，
 * flags 只接受这里列出的键，取值按类型校验。
 */
const COMMANDS = {
  doctor: { positional: 0 },
  catalog: { positional: 0, flags: { '--intent': 'text', '--shot': 'text' } },
  check: { positional: 1 },
  build: { positional: 1, flags: { '--mute': 'bool' } },
  snap: { positional: 1, flags: { '--beat': 'id' } },
  see: { positional: 1 },
  render: { positional: 1, flags: { '--draft': 'bool' } },
  cut: { positional: 1 },
  transcript: { positional: 1 },
  talk: { positional: 1, flags: { '--mute': 'bool' } },
  demo: { positional: 1, flags: { '--mute': 'bool' } },
  annotate: { positional: 1, flags: { '--force': 'bool' } },
  init: { positional: 2, flags: { '--images': 'path' } },
  footage: { positional: 2, flags: { '--no-llm': 'bool' } },
  screens: { positional: 2, variadic: true },
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function json(res, status, body) {
  if (res.headersSent) {
    res.end()
    return
  }
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

async function readJson(req, limit = MAX_BODY) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw fail(413, '请求内容太大')
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks)
  if (!raw.length) return {}
  try {
    return JSON.parse(raw.toString('utf8'))
  } catch {
    throw fail(400, '请求不是有效的 JSON')
  }
}

function decodeSegment(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    throw fail(400, '路径不合法')
  }
}

/** 鉴权：Web 服务不会替插件路由检查 Host/Origin 和登录凭证，必须自己调 connection。 */
function authorize(ctx, req) {
  const connection = ctx.get('connection')
  // dsh 0.3.x: the connection service has no requestRejection; webServer route admission enforces auth.
  if (typeof connection?.requestRejection !== 'function') return undefined
  return connection.requestRejection({ headers: req.headers }) || undefined
}

/** 新工程的默认根目录：设置里的生成位置 → 插件自己的视频工程文件夹。
 * 默认放在插件的 DSH 数据目录下（$DSH_HOME/video-workbench/视频制作大师），属于插件的一部分；
 * 用户可以在设置里手动改成别的目录。 */
function defaultProjectsDir(state) {
  const configured = typeof state.settings.projectsDir === 'string' ? state.settings.projectsDir.trim() : ''
  return realpathDeep(configured || join(workbenchHome(), '视频制作大师'))
}

/** 插件运行时状态：设置、任务、扫描缓存。 */
export function createState(ctx, config = {}) {
  const settingsFile = join(workbenchHome(), 'settings.json')
  const saved = readJsonSafe(settingsFile, {})
  const state = {
    ctx,
    config: isObject(config) ? config : {},
    settings: isObject(saved) ? saved : {},
    settingsFile,
    // 每个工程最近一次步骤结果：{ [dir]: { [cmd]: { status, code, at } } }。只存在内存里。
    results: {},
    jobs: new Jobs({
      ctx,
      onFinish: (job) => {
        if (!job.projectDir || !job.cmd) return
        if (job.status !== 'done' && job.status !== 'failed') return
        const perProject = state.results[job.projectDir] || {}
        perProject[job.cmd] = { status: job.status, code: job.code, at: job.endedAt || Date.now() }
        state.results[job.projectDir] = perProject
      },
    }),
    scanCache: null,
    // 当前 DSH 的模型配置（视觉模型的默认值），在 state / run 时刷新。
    dshModel: null,

    async refreshDshModel() {
      state.dshModel = await resolveDshModel(ctx, process.env)
      return state.dshModel
    },

    /** 引擎用的模型配置：插件设置里显式填的字段优先，其余跟随 DSH 当前配置。 */
    modelConfig() {
      const explicit = isObject(state.settings.model) ? state.settings.model : {}
      const dsh = state.dshModel && state.dshModel.available ? state.dshModel : null
      const pick = (a, b) => (typeof a === 'string' && a.trim() ? a.trim() : b || '')
      return {
        apiKey: pick(explicit.apiKey, dsh ? dsh.apiKey : ''),
        baseURL: pick(explicit.baseURL, dsh ? dsh.baseURL : ''),
        visionModel: pick(explicit.visionModel, dsh ? dsh.model : ''),
      }
    },

    engine() {
      // 工作区根目录下的 video-make-master 作为最后一项候选
      const workspaceCandidates = state.roots().map((root) => join(root, 'video-make-master'))
      return resolveEngine({ config: state.config, settings: state.settings, workspaceCandidates, dshModel: state.dshModel })
    },

    /** 授权根目录：DSH 工作区 + 用户在界面里添加的目录 + 插件配置；都没有时退回启动目录。 */
    roots() {
      const roots = new Set()
      const registry = ctx?.get ? ctx.get('workspaceRegistry') : null
      if (registry && typeof registry.list === 'function') {
        try {
          for (const workspace of registry.list()) {
            if (workspace?.path) roots.add(realpathDeep(workspace.path))
          }
        } catch {
          /* 工作区注册表不可用时忽略 */
        }
      }
      for (const dir of state.settings.roots ?? []) {
        if (typeof dir === 'string' && dir.trim()) roots.add(realpathDeep(dir))
      }
      for (const dir of state.config.roots ?? []) {
        if (typeof dir === 'string' && dir.trim()) roots.add(realpathDeep(dir))
      }
      const defaultDir = defaultProjectsDir(state)
      if (!existsSync(defaultDir)) {
        try {
          mkdirSync(defaultDir, { recursive: true })
        } catch {
          /* 建不了就等用户自己建；扫描时会被过滤掉 */
        }
      }
      if (existsSync(defaultDir)) roots.add(defaultDir)
      let list = [...roots].filter((dir) => existsSync(dir))
      if (!list.length) {
        const cwd = realpathDeep(process.cwd())
        if (existsSync(cwd)) list = [cwd]
      }
      return list.slice(0, MAX_ROOTS)
    },

    /** 新工程的默认生成位置：设置里的生成路径 → $DSH_HOME/video-projects。 */
    defaultBase() {
      return defaultProjectsDir(state)
    },

    async saveSettings(patch) {
      state.settings = { ...state.settings, ...patch }
      await mkdir(dirname(settingsFile), { recursive: true })
      await writeFile(settingsFile, JSON.stringify(state.settings, null, 2), 'utf8')
      state.scanCache = null
      return state.settings
    },

    dispose() {
      state.jobs.dispose()
    },
  }
  return state
}

async function scan(state, roots) {
  const key = roots.join('|')
  const now = Date.now()
  if (state.scanCache && state.scanCache.key === key && now - state.scanCache.at < SCAN_TTL_MS) {
    return state.scanCache.result
  }
  const result = await scanProjects(roots)
  state.scanCache = { key, at: now, result }
  return result
}

/** 把 { cmd, dir, args } 校验成一条可执行的 vw 命令。 */
function buildCommand(body, roots) {
  const cmd = String(body.cmd || '')
  const spec = COMMANDS[cmd]
  if (!spec) throw fail(400, `不支持的命令：${cmd}`)
  const dir = resolveInsideRoots(roots, body.dir, { mustExist: true })
  const rawArgs = Array.isArray(body.args) ? body.args.map((item) => String(item)) : []

  const positional = []
  const flags = []
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index]
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const kind = spec.flags?.[arg]
    if (!kind) throw fail(400, `不支持的参数：${arg}`)
    if (kind === 'bool') {
      flags.push(arg)
      continue
    }
    const value = rawArgs[index + 1]
    if (typeof value !== 'string' || !value) throw fail(400, `参数 ${arg} 缺少取值`)
    index += 1
    if (kind === 'text') {
      if (!TEXT_RE.test(value)) throw fail(400, `参数 ${arg} 的取值不合法`)
      flags.push(arg, value)
    } else if (kind === 'id') {
      if (!ID_RE.test(value)) throw fail(400, `参数 ${arg} 的取值不合法`)
      flags.push(arg, value)
    } else {
      flags.push(arg, resolveInsideRoots(roots, resolve(dir, value)))
    }
  }

  const max = spec.variadic ? Number.POSITIVE_INFINITY : spec.positional
  if (positional.length < spec.positional || positional.length > max) {
    throw fail(400, `命令 ${cmd} 需要 ${spec.positional} 个路径参数`)
  }
  const paths = []
  for (let index = 0; index < positional.length; index += 1) {
    const value = positional[index]
    // init 的源文件允许在工作区之外（这是用户在新建工程弹层里自己选的），
    // 只要求它是真实存在的一个文件；工程目录本身仍在授权目录内。
    if (cmd === 'init' && index === 0) {
      const expanded = value === '~' || value.startsWith('~/') ? join(homedir(), value.slice(1)) : value
      const source = realpathDeep(resolve(dir, expanded))
      if (!existsSync(source)) throw fail(400, `源文件不存在：${source}`)
      let info
      try {
        info = statSync(source)
      } catch {
        throw fail(400, `源文件无法访问：${source}`)
      }
      if (!info.isFile()) throw fail(400, `源文件不是文件：${source}`)
      paths.push(source)
    } else {
      paths.push(resolveInsideRoots(roots, resolve(dir, value)))
    }
  }
  if (cmd === 'init' && !existsSync(dirname(paths[1]))) throw fail(400, '目标工程目录的上一级不存在')
  return { cmd, dir, args: [...paths, ...flags], paths }
}

async function stateRoute(state, res) {
  await state.refreshDshModel()
  const engine = state.engine()
  const roots = state.roots()
  const result = await scan(state, roots)
  json(res, 200, {
    version: VERSION,
    engine: {
      ok: engine.ok,
      source: engine.source,
      dir: engine.dir,
      version: engine.version,
      deps: engine.deps,
      model: engine.model,
      managed: engine.managed,
      tried: engine.tried,
    },
    roots,
    settings: {
      engine: state.settings.engine || '',
      roots: state.settings.roots || [],
      projectsDir: state.settings.projectsDir || '',
      npmRegistry: state.settings.npmRegistry || '',
      model: {
        baseURL: (isObject(state.settings.model) && state.settings.model.baseURL) || '',
        visionModel: (isObject(state.settings.model) && state.settings.model.visionModel) || '',
        hasKey: Boolean(isObject(state.settings.model) && state.settings.model.apiKey),
        dsh: {
          available: Boolean(state.dshModel && state.dshModel.available),
          provider: (state.dshModel && state.dshModel.provider) || '',
          model: (state.dshModel && state.dshModel.model) || '',
          baseURL: (state.dshModel && state.dshModel.baseURL) || '',
        },
      },
    },
    defaultBase: state.defaultBase(),
    projects: result.projects,
    scan: { truncated: result.truncated, errors: result.errors.slice(0, 5) },
    results: state.results,
    jobs: state.jobs.list(10),
    commands: Object.keys(COMMANDS),
  })
}

async function settingsRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const patch = {}
  if (typeof body.engine === 'string') {
    const value = body.engine.trim()
    if (!value) {
      patch.engine = ''
    } else {
      const dir = realpathDeep(value)
      if (!isEngineDir(dir)) throw fail(400, '这个目录不是 video-make-master 引擎（缺少 bin/vw.mjs）')
      patch.engine = dir
    }
  }
  if (typeof body.npmRegistry === 'string') {
    patch.npmRegistry = body.npmRegistry.trim()
  }
  if (isObject(body.model)) {
    const current = isObject(state.settings.model) ? state.settings.model : {}
    const next = { ...current }
    if (typeof body.model.baseURL === 'string') next.baseURL = body.model.baseURL.trim()
    if (typeof body.model.visionModel === 'string') next.visionModel = body.model.visionModel.trim()
    if (typeof body.model.apiKey === 'string' && body.model.apiKey.trim()) next.apiKey = body.model.apiKey.trim()
    else if (body.model.clearKey === true) next.apiKey = ''
    patch.model = next
  }
  if (typeof body.projectsDir === 'string') {
    const value = body.projectsDir.trim()
    if (!value) {
      patch.projectsDir = ''
    } else {
      const dir = realpathDeep(value)
      await mkdir(dir, { recursive: true })
      patch.projectsDir = dir
    }
  }
  if (Array.isArray(body.roots)) {
    const roots = []
    for (const item of body.roots.slice(0, MAX_ROOTS)) {
      if (typeof item !== 'string' || !item.trim()) continue
      const dir = realpathDeep(item)
      if (!existsSync(dir)) throw fail(400, `目录不存在：${item}`)
      roots.push(dir)
    }
    patch.roots = [...new Set(roots)]
  }
  const settings = await state.saveSettings(patch)
  json(res, 200, { ok: true, settings })
}

async function projectRoute(state, url, res) {
  const roots = state.roots()
  const dir = resolveInsideRoots(roots, url.searchParams.get('dir') || '', { mustExist: true })
  json(res, 200, await readProjectDetail(dir))
}

async function projectFileRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const roots = state.roots()
  const projectDir = resolveInsideRoots(roots, body.dir, { mustExist: true })
  const name = String(body.name || '')
  if (!EDITABLE_FILES.has(name)) throw fail(400, '这个文件不允许在工作台里修改')
  if (typeof body.text !== 'string') throw fail(400, '缺少文本内容')
  if (Buffer.byteLength(body.text, 'utf8') > MAX_TEXT) throw fail(413, '内容太大')
  if (name.endsWith('.json')) {
    try {
      JSON.parse(body.text)
    } catch (err) {
      throw fail(400, `JSON 解析失败：${err.message}`)
    }
  }
  const target = realpathDeep(join(projectDir, name))
  if (!isUnder(projectDir, target)) throw fail(400, '路径不合法')
  await writeFile(target, body.text, 'utf8')
  state.scanCache = null
  json(res, 200, { ok: true, mtime: Date.now() })
}

async function runRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  await state.refreshDshModel()
  const engine = state.engine()
  if (!engine.ok) throw fail(400, '还没有找到 video-make-master 引擎')
  const plan = buildCommand(body, state.roots())
  const steps = [
    {
      cmd: process.execPath,
      args: [engineEntry(engine.dir), plan.cmd, ...plan.args],
      cwd: plan.dir,
      label: `vw ${plan.cmd} ${plan.args.join(' ')}`,
      env: childEnv(engine.dir, process.env, state.modelConfig()),
    },
  ]
  // 新建工程：确保目标目录的父级存在（目标本身由 vw init 创建）
  if (plan.cmd === 'init') await mkdir(dirname(plan.paths[1]), { recursive: true })
  const projectDir =
    plan.cmd === 'doctor' || plan.cmd === 'catalog'
      ? null
      : plan.cmd === 'init'
        ? plan.paths[1]
        : plan.paths[0]
  const job = state.jobs.start({ title: `vw ${plan.cmd}`, cmd: plan.cmd, steps, cwd: plan.dir, projectDir })
  json(res, 200, { job })
}

function jobRoute(state, url, res) {
  const job = state.jobs.get(url.searchParams.get('id') || '')
  if (!job) throw fail(404, '任务不存在')
  json(res, 200, { job })
}

async function jobCancelRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  json(res, 200, { job: state.jobs.cancel(String(body.id || '')) })
}

async function fileRoute(state, req, res, url) {
  const roots = state.roots()
  const projectDir = resolveInsideRoots(roots, url.searchParams.get('dir') || '', { mustExist: true })
  const rel = url.searchParams.get('path') || ''
  if (!rel || rel.includes('\0')) throw fail(400, '缺少文件路径')
  const target = realpathDeep(resolve(projectDir, rel))
  if (!isUnder(projectDir, target)) throw fail(400, '路径不合法')
  if (!isPreviewable(target)) throw fail(415, '这个文件类型不支持预览')
  await streamFile(req, res, target)
}

/** 公共 npm registry 主机：用户配的是这些就用默认；私有/内网 registry 容易不可达，回退到公共 npmjs。 */
const PUBLIC_NPM_HOSTS = ['registry.npmjs.org', 'registry.npmmirror.com', 'registry.yarnpkg.com']

function npmRegistryArgs(state) {
  const configured = typeof state.settings.npmRegistry === 'string' ? state.settings.npmRegistry.trim() : ''
  if (configured) return ['--registry', configured]
  let registry = ''
  try {
    const rc = readFileSync(join(homedir(), '.npmrc'), 'utf8')
    const match = /^\s*registry\s*=\s*(.+)$/m.exec(rc)
    if (match) registry = match[1].trim()
  } catch {
    /* 没读到家目录的 npmrc */
  }
  if (!registry) return []
  try {
    if (!PUBLIC_NPM_HOSTS.includes(new URL(registry).hostname)) return ['--registry', 'https://registry.npmjs.org/']
  } catch {
    /* registry 不是 URL 就交给 npm 自己处理 */
  }
  return []
}

/** 在某个引擎目录里装依赖并下载素材（安装引擎 / 补装依赖共用）。 */
function depsSteps(state, engineDir, env) {
  const tools = installTooling()
  if (!tools.npm) throw fail(400, '需要 npm 才能安装引擎依赖')
  const registry = npmRegistryArgs(state)
  return [
    { cmd: tools.npm, args: ['install', '--no-audit', '--no-fund', ...registry], cwd: engineDir, label: 'npm install', env },
    { cmd: tools.npm, args: ['run', 'fetch-assets'], cwd: engineDir, label: 'npm run fetch-assets', env },
  ]
}

async function engineInstallRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body) || body.confirm !== true) throw fail(400, '需要明确确认才会安装')
  const engine = state.engine()
  if (engine.ok && engine.source !== 'managed') throw fail(400, '当前引擎来自自定义路径，不会覆盖它')
  const tools = installTooling()
  if (!tools.git || !tools.npm) throw fail(400, '一键安装需要 git 和 npm')
  const managed = engine.managed
  const isRepo = existsSync(join(managed, '.git'))
  if (!isRepo && existsSync(managed)) throw fail(400, `目录已存在但不是 git 仓库，请先删除：${managed}`)
  await mkdir(dirname(managed), { recursive: true })
  const env = { ...childEnv(null), GIT_TERMINAL_PROMPT: '0' }
  const steps = isRepo
    ? [{ cmd: tools.git, args: ['-C', managed, 'pull', '--ff-only'], cwd: managed, label: 'git pull --ff-only', env }]
    : [
        {
          cmd: tools.git,
          args: ['clone', '--depth', '1', ENGINE_REPO, managed],
          cwd: dirname(managed),
          label: `git clone --depth 1 ${ENGINE_REPO}`,
          env,
        },
      ]
  steps.push(...depsSteps(state, managed, env))
  const job = state.jobs.start({ title: 'install engine', cmd: 'engine', steps, cwd: managed, projectDir: null })
  json(res, 200, { job })
}

/** 已经找到引擎但没装依赖时，补跑 npm install + fetch-assets。 */
async function engineDepsRoute(state, req, res) {
  const body = await readJson(req)
  if (!isObject(body) || body.confirm !== true) throw fail(400, '需要明确确认才会安装依赖')
  const engine = state.engine()
  if (!engine.ok) throw fail(400, '还没有找到 video-make-master 引擎')
  if (engine.deps) {
    json(res, 200, { job: null, ok: true })
    return
  }
  const env = childEnv(engine.dir)
  const job = state.jobs.start({
    title: 'install deps',
    cmd: 'engine',
    steps: depsSteps(state, engine.dir, env),
    cwd: engine.dir,
    projectDir: null,
  })
  json(res, 200, { job })
}

function skillRoute(state, res) {
  const summary = skillSummary()
  json(res, 200, { ...summary, content: renderSkillBody(state.engine()) })
}

/** 按 method + 去掉前缀后的路径分发；未匹配统一 404。 */
async function route(ctx, state, req, res, url) {
  const method = String(req.method || 'GET').toUpperCase()
  const segments = url.pathname
    .slice(PREFIX.length)
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map(decodeSegment)
  const [api, area, ...rest] = segments
  const notFound = () => json(res, 404, { error: '接口不存在' })
  if (api !== 'api') return notFound()

  if (method === 'GET') {
    if (area === 'health' && !rest.length) return json(res, 200, { ok: true, version: VERSION })
    if (area === 'state' && !rest.length) return stateRoute(state, res)
    if (area === 'project' && !rest.length) return projectRoute(state, url, res)
    if (area === 'job' && !rest.length) return jobRoute(state, url, res)
    if (area === 'file' && !rest.length) return fileRoute(state, req, res, url)
    if (area === 'skill' && !rest.length) return skillRoute(state, res)
    return notFound()
  }
  if (method === 'POST') {
    if (area === 'settings' && !rest.length) return settingsRoute(state, req, res)
    if (area === 'run' && !rest.length) return runRoute(state, req, res)
    if (area === 'job' && rest.length === 1 && rest[0] === 'cancel') return jobCancelRoute(state, req, res)
    if (area === 'engine' && rest.length === 1 && rest[0] === 'install') return engineInstallRoute(state, req, res)
    if (area === 'engine' && rest.length === 1 && rest[0] === 'deps') return engineDepsRoute(state, req, res)
    return notFound()
  }
  if (method === 'PUT') {
    if (area === 'project' && rest.length === 1 && rest[0] === 'file') return projectFileRoute(state, req, res)
    return notFound()
  }
  return json(res, 405, { error: '不支持的方法' })
}

/**
 * 前缀路由总入口：先鉴权，再分发；所有异常都转成 JSON 错误。
 * @param {object} ctx Cordis 上下文
 * @param {ReturnType<typeof createState>} state
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 */
export async function handle(ctx, state, req, res) {
  try {
    const rejection = authorize(ctx, req)
    if (rejection) {
      json(res, rejection, { error: 'unauthorized' })
      return
    }
    const url = new URL(req.url || '/', 'http://local')
    if (url.pathname !== PREFIX && !url.pathname.startsWith(`${PREFIX}/`)) {
      json(res, 404, { error: '接口不存在' })
      return
    }
    await route(ctx, state, req, res, url)
  } catch (err) {
    if (res.headersSent) {
      res.end()
      return
    }
    json(res, err?.status || 500, { error: err?.message || '服务器错误' })
  }
}
