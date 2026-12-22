/* Host 接口封装 + 各模式的步骤定义。 */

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
function vwFileUrl(dir, path, stamp) {
  const base = `${VW_API}file?dir=${encodeURIComponent(dir)}&path=${encodeURIComponent(path)}`
  return stamp ? `${base}&t=${stamp}` : base
}

function vwFormatBytes(bytes) {
  if (!bytes) return ''
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB'
  const kb = Math.max(1, Math.round(bytes / 1024))
  return T('output.size', { n: kb })
}

function vwFormatTime(ms) {
  if (!ms) return ''
  try {
    return new Date(ms).toLocaleString()
  } catch {
    return ''
  }
}

function vwElapsed(job) {
  if (!job) return 0
  const end = job.endedAt || Date.now()
  return Math.max(0, Math.round((end - job.startedAt) / 1000))
}

const VW_MODE_KEY = {
  explainer: 'mode.explainer',
  cut: 'mode.cut',
  talk: 'mode.talk',
  demo: 'mode.demo',
}

const VW_UNIT_KEY = {
  explainer: 'unit.beats',
  cut: 'unit.points',
  talk: 'unit.beats',
  demo: 'unit.scenes',
}

/**
 * 各模式的流水线步骤。
 * probe 说明「这一步完成的判据」：时间线 / 拼图 / 审查 / 成片 / 最近结果。
 */
const VW_STEPS = {
  explainer: [
    { cmd: 'check', label: 'step.check.label', desc: 'step.check.desc', probe: 'result' },
    { cmd: 'build', label: 'step.build.label', desc: 'step.build.desc', probe: 'timeline' },
    { cmd: 'snap', label: 'step.snap.label', desc: 'step.snap.desc', probe: 'contact' },
    { cmd: 'see', label: 'step.see.label', desc: 'step.see.desc', probe: 'review' },
    { cmd: 'render', label: 'step.render.label', desc: 'step.render.desc', probe: 'final' },
  ],
  cut: [
    { cmd: 'cut', label: 'step.cut.label', desc: 'step.cut.desc', probe: 'timeline' },
    { cmd: 'snap', label: 'step.snap.label', desc: 'step.snap.desc', probe: 'contact' },
    { cmd: 'render', label: 'step.render.label', desc: 'step.render.desc', probe: 'final' },
  ],
  talk: [
    { cmd: 'transcript', label: 'step.transcript.label', desc: 'step.transcript.desc', probe: 'result' },
    { cmd: 'talk', label: 'step.talk.label', desc: 'step.talk.desc', probe: 'timeline' },
    { cmd: 'snap', label: 'step.snap.label', desc: 'step.snap.desc', probe: 'contact' },
    { cmd: 'render', label: 'step.render.label', desc: 'step.render.desc', probe: 'final' },
  ],
  demo: [
    { cmd: 'demo', label: 'step.demo.label', desc: 'step.demo.desc', probe: 'timeline' },
    { cmd: 'snap', label: 'step.snap.label', desc: 'step.snap.desc', probe: 'contact' },
    { cmd: 'render', label: 'step.render.label', desc: 'step.render.desc', probe: 'final' },
  ],
}

/** 判据：这个步骤算不算已完成。 */
function vwStepDone(step, detail, results) {
  const dirResults = results?.[detail?.dir] || {}
  if (step.probe === 'timeline') return !!detail?.timeline
  if (step.probe === 'contact') return !!detail?.contactMtime
  if (step.probe === 'review') return !!detail?.reviewMtime && (detail?.review?.errors || 0) === 0
  if (step.probe === 'final') return !!detail?.final
  if (step.probe === 'draft') return !!detail?.draft
  const last = dirResults[step.cmd]
  if (last) return last.code === 0
  // 校验类步骤：已经有时间线，说明之前校验通过过
  if (step.cmd === 'check') return !!detail?.timeline
  return false
}

/** 当前可用的步骤：没有模型密钥时跳过视觉审查（see）。 */
function vwStepsFor(detail, modelAvailable) {
  const steps = VW_STEPS[detail?.mode] || []
  return modelAvailable === false ? steps.filter((step) => step.cmd !== 'see') : steps
}

/** 每个步骤的状态：done / failed / running / ready / pending。 */
function vwStepStates(detail, results, job, modelAvailable) {
  const steps = vwStepsFor(detail, modelAvailable)
  const dirResults = results?.[detail?.dir] || {}
  const states = []
  let nextFound = false
  for (const step of steps) {
    const done = vwStepDone(step, detail, results)
    const last = dirResults[step.cmd]
    const running = job?.status === 'running' && job.projectDir === detail?.dir && job.cmd === step.cmd
    const reviewFailed = step.probe === 'review' && !!detail?.review && (detail.review.errors || 0) > 0
    if (running) { states.push('running'); nextFound = true }
    else if (reviewFailed || (job?.cmd === step.cmd && job.status === 'failed') ||
      (last?.code != null && last.code !== 0 && !(job?.cmd === step.cmd && job.status === 'done'))) {
      states.push('failed')
      nextFound = true
    } else if (done || (job?.cmd === step.cmd && job.status === 'done')) states.push('done')
    else if (!nextFound) {
      states.push('ready')
      nextFound = true
    } else states.push('pending')
  }
  return states
}
