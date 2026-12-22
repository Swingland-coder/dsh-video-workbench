// 只读扫描：找出工作区里的视频工程，并读出单个工程的详情。
// 扫描只用 readdir/lstat 语义（跳过符号链接），不改任何文件。
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fail } from './util.js'

/** 四种模式的工程标记文件，按优先级排列。 */
export const MARKERS = [
  { file: 'script.json', mode: 'explainer' },
  { file: 'cut.json', mode: 'cut' },
  { file: 'talk.json', mode: 'talk' },
  { file: 'demo.json', mode: 'demo' },
]

/** 工作台允许写回的文件名（其余一律只读）。 */
export const EDITABLE_FILES = new Set(['script.json', 'cut.json', 'talk.json', 'demo.json', 'keyinfo.md'])

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  'coverage',
  '__pycache__',
  'venv',
  '.venv',
  'vendor',
  'target',
])
const MAX_DEPTH = 3
const MAX_DIRS = 5000
const MAX_PROJECTS = 400
const MAX_READ_BYTES = 4_000_000
const MAX_FILE_LIST = 200

async function statOrNull(path) {
  try {
    const info = await stat(path)
    return info.isFile() ? { bytes: info.size, mtime: Math.round(info.mtimeMs) } : null
  } catch {
    return null
  }
}

async function readJsonFile(path) {
  const info = await statOrNull(path)
  if (!info || info.bytes > MAX_READ_BYTES) return null
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return null
  }
}

/** 一个工程里「有多少个单元」：讲解按拍、剪辑按要点、评述按拍、演示按场景。 */
export function countUnits(mode, script) {
  if (!script || typeof script !== 'object') return 0
  if (mode === 'explainer') return Array.isArray(script.beats) ? script.beats.length : 0
  if (mode === 'cut') {
    return (script.intro ? 1 : 0) + (Array.isArray(script.points) ? script.points.length : 0) + (script.outro ? 1 : 0)
  }
  if (mode === 'talk') {
    if (!Array.isArray(script.chapters)) return 0
    return script.chapters.reduce((sum, chapter) => sum + (Array.isArray(chapter?.beats) ? chapter.beats.length : 0), 0)
  }
  if (mode === 'demo') return Array.isArray(script.scenes) ? script.scenes.length : 0
  return 0
}

async function summarize(dir, name) {
  const found = []
  for (const marker of MARKERS) {
    const info = await statOrNull(join(dir, marker.file))
    if (info) found.push({ ...marker, ...info })
  }
  // 刚 vw init 的工程只有 source.txt / assets.json，还没有台本；
  // 也要列出来，否则「新建工程」后列表里看不到它。
  let pending = false
  let pendingInfo = null
  if (!found.length) {
    for (const file of ['source.txt', 'assets.json', 'source.pdf', 'source.md']) {
      const info = await statOrNull(join(dir, file))
      if (info) {
        pendingInfo = { file, ...info }
        break
      }
    }
    if (!pendingInfo) return null
    pending = true
  }

  const primary = pending
    ? { file: 'script.json', mode: 'explainer', mtime: pendingInfo.mtime }
    : found[0]
  let script = null
  let scriptError = null
  if (!pending) {
    if (primary.bytes > MAX_READ_BYTES) {
      scriptError = '文件过大，未解析'
    } else {
      try {
        script = JSON.parse(await readFile(join(dir, primary.file), 'utf8'))
      } catch (err) {
        scriptError = err.message
      }
    }
  }
  const [timeline, final, draft, contact, review] = await Promise.all([
    statOrNull(join(dir, 'timeline.json')),
    statOrNull(join(dir, 'out', 'final.mp4')),
    statOrNull(join(dir, 'out', 'draft.mp4')),
    statOrNull(join(dir, 'contact.jpg')),
    statOrNull(join(dir, 'review.json')),
  ])
  return {
    dir,
    name,
    mode: primary.mode,
    scriptFile: primary.file,
    pending,
    title: typeof script?.title === 'string' ? script.title : '',
    aspect: typeof script?.aspect === 'string' ? script.aspect : null,
    count: pending ? 0 : countUnits(primary.mode, script),
    scriptError,
    mtime: pending ? primary.mtime : Math.max(...found.map((item) => item.mtime)),
    timelineMtime: timeline ? timeline.mtime : null,
    final,
    draft,
    contactMtime: contact ? contact.mtime : null,
    reviewMtime: review ? review.mtime : null,
  }
}

/**
 * 在若干根目录里找工程。
 * @param {string[]} roots 已解析的绝对目录
 * @returns {Promise<{projects: object[], errors: object[], truncated: boolean}>}
 */
export async function scanProjects(roots) {
  const projects = []
  const errors = []
  const seen = new Set()
  let dirs = 0
  let truncated = false
  const queue = roots.map((dir) => ({ dir, depth: 0 }))

  while (queue.length) {
    const { dir, depth } = queue.shift()
    if (seen.has(dir)) continue
    seen.add(dir)
    if (++dirs > MAX_DIRS) {
      truncated = true
      break
    }
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch (err) {
      errors.push({ dir, message: err.message })
      continue
    }
    const files = new Set(entries.filter((entry) => entry.isFile()).map((entry) => entry.name))
    const initialized = files.has('source.txt') || files.has('assets.json')
    if (MARKERS.some((marker) => files.has(marker.file)) || initialized) {
      try {
        const project = await summarize(dir, basename(dir))
        if (project) projects.push(project)
      } catch (err) {
        errors.push({ dir, message: err.message })
      }
      if (projects.length >= MAX_PROJECTS) {
        truncated = true
        break
      }
      continue // 工程目录内部不再深入
    }
    if (depth >= MAX_DEPTH) continue
    for (const entry of entries) {
      if (!entry.isDirectory()) continue // 符号链接不是 directory，会被跳过，避免成环
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue
      queue.push({ dir: join(dir, entry.name), depth: depth + 1 })
    }
  }

  projects.sort((a, b) => b.mtime - a.mtime)
  return { projects, errors, truncated }
}

function summarizeTimeline(timeline) {
  if (!timeline || typeof timeline !== 'object') return null
  const fps = Number(timeline.fps) || 0
  const frames = Number(timeline.frames) || 0
  const arrays = {}
  for (const [key, value] of Object.entries(timeline)) {
    if (Array.isArray(value)) arrays[key] = value.length
  }
  return {
    fps,
    frames,
    seconds: fps > 0 ? Math.round((frames / fps) * 10) / 10 : 0,
    width: Number(timeline.width) || 0,
    height: Number(timeline.height) || 0,
    comp: typeof timeline.comp === 'string' ? timeline.comp : null,
    title: typeof timeline.title === 'string' ? timeline.title : '',
    arrays,
  }
}

function summarizeReview(review) {
  if (!Array.isArray(review)) return null
  const items = review.slice(0, 200).map((entry) => ({
    id: typeof entry?.id === 'string' ? entry.id : '',
    ok: entry?.ok === true ? true : entry?.ok === false ? false : null,
    score: typeof entry?.score === 'number' ? entry.score : null,
    error: typeof entry?.error === 'string' ? entry.error : null,
    issues: Array.isArray(entry?.issues)
      ? entry.issues.slice(0, 20).map((issue) => ({
          kind: typeof issue?.kind === 'string' ? issue.kind : 'other',
          detail: typeof issue?.detail === 'string' ? issue.detail : '',
        }))
      : [],
  }))
  return {
    total: review.length,
    failed: items.filter((item) => item.ok === false).length,
    // ok === null 表示这一拍没审出来（例如缺视觉模型密钥）：不能算「0 项有问题」。
    errors: items.filter((item) => item.ok === null).length,
    items,
  }
}

async function listFiles(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const files = []
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const info = await statOrNull(join(dir, entry.name))
    if (info) files.push({ name: entry.name, bytes: info.bytes, mtime: info.mtime })
    if (files.length >= MAX_FILE_LIST) break
  }
  files.sort((a, b) => a.name.localeCompare(b.name))
  return files
}

async function countFiles(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    return entries.filter((entry) => entry.isFile()).length
  } catch {
    return 0
  }
}

/** 单个工程的详情：台本原文、时间线摘要、审查结果、产物与文件清单。 */
export async function readProjectDetail(dir) {
  const summary = await summarize(dir, basename(dir))
  if (!summary) throw fail(404, '这个目录不是视频工程（缺少 script.json / cut.json / talk.json / demo.json）')
  const [scriptText, timeline, review, files, snapCount] = await Promise.all([
    readFile(join(dir, summary.scriptFile), 'utf8').catch(() => ''),
    readJsonFile(join(dir, 'timeline.json')),
    readJsonFile(join(dir, 'review.json')),
    listFiles(dir),
    countFiles(join(dir, 'snap')),
  ])
  return {
    ...summary,
    scriptText,
    timeline: summarizeTimeline(timeline),
    review: summarizeReview(review),
    files,
    snapCount,
  }
}
