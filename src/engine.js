// 定位 video-make-master 引擎（bin/vw.mjs 所在的仓库目录）。
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { dshHome, readJsonSafe, realpathDeep, which, workbenchHome } from './util.js'

/** 引擎仓库地址：一键安装时克隆这里。 */
export const ENGINE_REPO = 'https://github.com/Swingland-coder/video-make-master.git'

/** 目录看起来像引擎：同时有 bin/vw.mjs 和 package.json。 */
export function isEngineDir(dir) {
  if (!dir) return false
  try {
    return existsSync(join(dir, 'bin', 'vw.mjs')) && existsSync(join(dir, 'package.json'))
  } catch {
    return false
  }
}

/** 引擎依赖是否已安装（Remotion 在 node_modules 里才算）。 */
export function engineDepsInstalled(dir) {
  try {
    return existsSync(join(dir, 'node_modules', 'remotion', 'package.json'))
  } catch {
    return false
  }
}

/** 插件托管的引擎目录：$DSH_HOME/video-workbench/engine。 */
export function managedEngineDir(env = process.env) {
  return join(workbenchHome(env), 'engine')
}

/**
 * 按优先级找引擎：插件配置 → 界面里保存的设置 → 环境变量 → 托管目录 → PATH 里的 vw
 * → 工作区根目录下的 video-make-master。
 * @param {{config?: object, settings?: object, env?: NodeJS.ProcessEnv, workspaceCandidates?: string[]}} [input]
 * @returns {{ok: boolean, source: string|null, dir: string|null, version: string|null, deps: boolean, tried: Array<{source: string, path: string}>, managed: string}}
 */
export function resolveEngine({ config, settings, env = process.env, workspaceCandidates = [], dshModel = null } = {}) {
  const managed = managedEngineDir(env)
  const tried = []
  const add = (source, path) => {
    if (typeof path === 'string' && path.trim()) tried.push({ source, path: path.trim() })
  }
  add('config', config?.engine)
  add('settings', settings?.engine)
  add('env', env.VW_WORKBENCH_ENGINE || env.VW_ROOT)
  add('managed', managed)
  const vw = which('vw', env)
  if (vw) add('path', dirname(dirname(realpathDeep(vw))))
  for (const dir of workspaceCandidates) add('workspace', dir)

  for (const item of tried) {
    const dir = realpathDeep(item.path)
    if (!isEngineDir(dir)) continue
    const manifest = readJsonSafe(join(dir, 'package.json'), {})
    return {
      ok: true,
      source: item.source,
      dir,
      version: typeof manifest.version === 'string' ? manifest.version : null,
      deps: engineDepsInstalled(dir),
      model: modelKeyAvailable(dir, env, settings, dshModel),
      tried,
      managed,
    }
  }
  return { ok: false, source: null, dir: null, version: null, deps: false, model: false, tried, managed }
}

/** 引擎有没有可用的模型密钥（决定 annotate / see / footage / screens 能不能跑）。 */
export function modelKeyAvailable(engineDir, env = process.env, settings = null, dshModel = null) {
  if (typeof env.VW_API_KEY === 'string' && env.VW_API_KEY) return true
  if (settings && typeof settings.model?.apiKey === 'string' && settings.model.apiKey) return true
  if (dshModel && dshModel.available && dshModel.apiKey) return true
  try {
    const config = readJsonSafe(join(engineDir, 'config.json'), {})
    const local = readJsonSafe(join(engineDir, 'config.local.json'), {})
    const keyEnv = local?.llm?.apiKeyEnv || config?.llm?.apiKeyEnv
    return Boolean(typeof keyEnv === 'string' && keyEnv && env[keyEnv])
  } catch {
    return false
  }
}

/** 引擎可执行入口。 */
export function engineEntry(dir) {
  return join(dir, 'bin', 'vw.mjs')
}

/**
 * 传给子进程的环境变量白名单。
 * DSH 的 subprocess 会脱敏父环境（凭据形状的名字会被去掉），所以这里显式放行
 * 引擎真正需要的几项：PATH / HOME 之类的基础项、VW_* 覆盖项，以及引擎配置里
 * 指定的密钥环境变量名。
 */
export function childEnv(engineDir, env = process.env, model = null) {
  const out = {}
  const base = [
    'PATH',
    'HOME',
    'TMPDIR',
    'LANG',
    'LC_ALL',
    'VW_API_KEY',
    'VW_BASE_URL',
    'VW_MODEL_VISION',
    'VW_MODEL_TEXT',
    'VW_VOICE',
    'VW_TTS_ENGINE',
    'VW_BROWSER_EXECUTABLE',
    'VW_CONCURRENCY',
    'VW_NO_AUDIT',
  ]
  for (const name of base) {
    if (typeof env[name] === 'string') out[name] = env[name]
  }
  if (engineDir) {
    const config = readJsonSafe(join(engineDir, 'config.json'), {})
    const local = readJsonSafe(join(engineDir, 'config.local.json'), {})
    const keyEnv = local?.llm?.apiKeyEnv || config?.llm?.apiKeyEnv
    if (typeof keyEnv === 'string' && keyEnv && typeof env[keyEnv] === 'string') out[keyEnv] = env[keyEnv]
  }
  // 插件设置里填的视觉模型配置（界面里「去配置」写入的）
  if (model && typeof model === 'object') {
    if (typeof model.apiKey === 'string' && model.apiKey) out.VW_API_KEY = model.apiKey
    if (typeof model.baseURL === 'string' && model.baseURL) out.VW_BASE_URL = model.baseURL
    if (typeof model.visionModel === 'string' && model.visionModel) out.VW_MODEL_VISION = model.visionModel
  }
  return out
}

/** 一键安装需要的外部命令是否齐全。 */
export function installTooling(env = process.env) {
  return {
    git: which('git', env),
    npm: which('npm', env),
  }
}

export { dshHome }
