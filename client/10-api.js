/* Host 接口封装：相对路径请求同源前缀路由（<base href="./"> 保证前缀安全）。 */

const VW_API = 'video-workbench/api/'

async function vwApi(path, options = {}) {
  const init = { method: options.method || 'GET', headers: {} }
  if (options.body !== undefined) {
    init.headers['content-type'] = 'application/json'
    init.body = JSON.stringify(options.body)
  }
  let res
  try {
    res = await fetch(VW_API + path, init)
  } catch {
    const error = new Error(T('error.offline'))
    error.status = 0
    throw error
  }
  let data = {}
  try {
    data = await res.json()
  } catch {
    data = {}
  }
  if (!res.ok) {
    const error = new Error(data.error || `HTTP ${res.status}`)
    error.status = res.status
    throw error
  }
  return data
}

/** 工程内文件的预览地址（Host 侧会校验路径并支持 Range）。 */
function vwFileUrl(dir, path) {
  return `${VW_API}file?dir=${encodeURIComponent(dir)}&path=${encodeURIComponent(path)}`
}

function vwFormatBytes(bytes) {
  if (!bytes) return ''
  return T('misc.size', { n: Math.max(1, Math.round(bytes / 1024)) })
}

function vwFormatTime(ms) {
  if (!ms) return ''
  try {
    return new Date(ms).toLocaleString()
  } catch {
    return ''
  }
}

/** 相对某个根目录的短路径，根目录之外就显示绝对路径。 */
function vwShortPath(roots, dir) {
  for (const root of roots || []) {
    if (dir === root) return '.'
    if (dir.startsWith(root + '/')) return dir.slice(root.length + 1)
  }
  return dir
}

const VW_MODE_LABEL = {
  explainer: 'mode.explainer',
  cut: 'mode.cut',
  talk: 'mode.talk',
  demo: 'mode.demo',
}

const VW_UNIT_LABEL = {
  explainer: 'unit.beats',
  cut: 'unit.points',
  talk: 'unit.beats',
  demo: 'unit.scenes',
}

/** 各模式的流水线按钮：{ cmd, label, args }。 */
const VW_STEPS = {
  explainer: [
    { cmd: 'check', label: 'step.check', args: ['.'] },
    { cmd: 'build', label: 'step.build', args: ['.'] },
    { cmd: 'snap', label: 'step.snap', args: ['.'] },
    { cmd: 'see', label: 'step.see', args: ['.'] },
    { cmd: 'render', label: 'step.render', args: ['.'] },
    { cmd: 'render', label: 'step.renderDraft', args: ['.', '--draft'] },
  ],
  cut: [
    { cmd: 'cut', label: 'step.cut', args: ['.'] },
    { cmd: 'snap', label: 'step.snap', args: ['.'] },
    { cmd: 'render', label: 'step.render', args: ['.'] },
  ],
  talk: [
    { cmd: 'transcript', label: 'step.transcript', args: ['.'] },
    { cmd: 'talk', label: 'step.talk', args: ['.'] },
    { cmd: 'snap', label: 'step.snap', args: ['.'] },
    { cmd: 'render', label: 'step.render', args: ['.'] },
  ],
  demo: [
    { cmd: 'demo', label: 'step.demo', args: ['.'] },
    { cmd: 'snap', label: 'step.snap', args: ['.'] },
    { cmd: 'render', label: 'step.render', args: ['.'] },
  ],
}
