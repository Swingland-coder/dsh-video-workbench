// 通用小工具：DSH 主目录、PATH 查找、路径安全解析。
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'

/** DSH 主目录：优先 $DSH_HOME，否则 ~/.dsh（与其它 DSH 插件一致）。 */
export function dshHome(env = process.env) {
  return env.DSH_HOME || join(homedir(), '.dsh')
}

/** 本插件自己的数据目录（设置、托管引擎）。 */
export function workbenchHome(env = process.env) {
  return join(dshHome(env), 'video-workbench')
}

/** 带状态码的错误，API 层原样转成 JSON。 */
export const fail = (status, message) => Object.assign(new Error(message), { status })

/** 在 PATH 里找一个可执行文件；找不到返回 null。 */
export function which(bin, env = process.env) {
  const dirs = String(env.PATH || '').split(':').filter(Boolean)
  for (const dir of dirs) {
    const full = join(dir, bin)
    try {
      if (statSync(full).isFile()) return full
    } catch {
      /* 继续找下一个 */
    }
  }
  return null
}

/** 尽可能解析真实路径：路径不存在时解析到最深的存在祖先，再拼回剩余段。 */
export function realpathDeep(target) {
  let current = resolve(target)
  const tail = []
  for (;;) {
    try {
      const real = realpathSync(current)
      return tail.length ? join(real, ...tail.reverse()) : real
    } catch {
      const parent = dirname(current)
      if (parent === current) return resolve(target)
      tail.push(basename(current))
      current = parent
    }
  }
}

/** target 是否在 root 之内（含 root 本身）。 */
export function isUnder(root, target) {
  const rel = relative(root, target)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/** 把用户给的路径解析成绝对真实路径，并要求它落在某个授权根目录内。 */
export function resolveInsideRoots(roots, input, { mustExist = false } = {}) {
  if (typeof input !== 'string' || !input.trim()) throw fail(400, '缺少路径')
  const abs = isAbsolute(input) ? input : resolve(process.cwd(), input)
  const real = realpathDeep(abs)
  if (mustExist && !existsSync(real)) throw fail(404, '路径不存在')
  if (!roots.some((root) => isUnder(root, real))) throw fail(400, '路径不在已授权的工作区目录内')
  return real
}

/** 读 JSON 文件；失败返回 fallback。 */
export function readJsonSafe(path, fallback = null) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    return fallback
  }
}
