/**
 * dsh-video-workbench · 视频工作台（浏览器半片，由 scripts/build-client.mjs 生成）
 * 不要直接编辑本文件；改 client/*.js 后重新构建。
 */
window.__ModuleLoader__.load({
  id: 'dsh-video-workbench',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React

/* ===== 00-i18n.js ===== */
/* 视频工作台 · 文案字典（客户端 locale 服务）。全部可见文案走 T()，zh 为主、en 兜底。 */

const VW_NS = 'video-workbench'

const VW_DICT = {
  zh: {
    'app.title': '视频工作台',
    'app.subtitle': 'video-make-master · 讲解 / 剪辑 / 评述 / 演示',
    'app.sidebar': '视频工作台',

    'action.refresh': '刷新',
    'action.doctor': '环境体检',
    'action.install': '安装引擎',
    'action.cancel': '取消',
    'action.save': '保存',
    'action.close': '关闭',
    'action.add': '添加',
    'action.remove': '移除',
    'action.settings': '设置',
    'action.newProject': '新建工程',
    'action.create': '创建',
    'action.clear': '清除',

    'engine.ok': '引擎 {version}',
    'engine.missing': '未找到 video-make-master 引擎',
    'engine.deps': '引擎目录还没装依赖（npm install）',
    'engine.source.config': '插件配置',
    'engine.source.settings': '界面设置',
    'engine.source.env': '环境变量',
    'engine.source.managed': '插件托管',
    'engine.source.path': 'PATH 里的 vw',
    'engine.source.workspace': '工作区里的 video-make-master',
    'engine.tried': '已尝试',

    'list.title': '工程',
    'list.empty': '这些目录里还没有视频工程',
    'list.emptyHint': '工程目录里有 script.json / cut.json / talk.json / demo.json 就会被列出来',
    'list.count': '共 {n} 个',
    'list.roots': '扫描目录',
    'list.noRoots': '没有可扫描的目录',
    'list.addRoot': '添加扫描目录',
    'list.rootPh': '/绝对路径/到/你的/视频工程目录',

    'mode.explainer': '讲解',
    'mode.cut': '剪辑',
    'mode.talk': '评述',
    'mode.demo': '演示',
    'unit.beats': '拍',
    'unit.points': '要点',
    'unit.scenes': '场景',

    'tab.script': '台本',
    'tab.pipeline': '流水线',
    'tab.artifacts': '产物',

    'pipeline.title': '流水线',
    'pipeline.hint': '按顺序跑；每一步的日志会实时出现在下面。',
    'pipeline.running': '运行中',
    'pipeline.done': '完成',
    'pipeline.failed': '失败（退出码 {code}）',
    'pipeline.cancelled': '已取消',
    'pipeline.empty': '还没有运行过任务',
    'pipeline.log': '日志',
    'pipeline.truncated': '日志过长，只保留最近部分',

    'step.doctor': '环境体检',
    'step.catalog': '镜头目录',
    'step.check': '校验台本',
    'step.build': '配音 + 编译',
    'step.snap': '渲染落定帧',
    'step.see': '视觉审查',
    'step.render': '出片',
    'step.renderDraft': '出片（草稿）',
    'step.cut': '校验 + 编译',
    'step.talk': '校验 + 编译',
    'step.demo': '校验 + 编译',
    'step.transcript': '打印原话',

    'script.file': '文件',
    'script.save': '保存',
    'script.saved': '已保存',
    'script.dirty': '有未保存的改动',
    'script.invalid': 'JSON 有误：{message}',
    'script.parseError': '台本解析失败：{message}',
    'script.readonly': '只读',

    'artifacts.final': '成片',
    'artifacts.draft': '草稿',
    'artifacts.contact': '落定帧拼图',
    'artifacts.timeline': '时间线',
    'artifacts.review': '视觉审查',
    'artifacts.files': '文件',
    'artifacts.none': '还没有产物，先在上面跑一遍流水线。',
    'artifacts.seconds': '{seconds} 秒 · {fps}fps · {width}×{height}',
    'artifacts.arrays': '条目',
    'artifacts.snapCount': 'snap/ 下 {n} 张',
    'review.ok': '通过',
    'review.fail': '有问题',
    'review.error': '审查失败',
    'review.score': '评分 {score}',
    'review.items': '{total} 项，{failed} 项有问题',

    'settings.title': '设置',
    'settings.engine': '引擎目录',
    'settings.enginePh': '/绝对路径/到/video-make-master',
    'settings.engineHint': '留空表示自动探测；填了就不走一键安装。',
    'settings.roots': '扫描目录',
    'settings.saved': '已保存',

    'new.title': '新建工程',
    'new.source': '源文件（PDF / Markdown / 文本）',
    'new.sourcePh': '/绝对路径/到/文章.pdf',
    'new.dir': '工程目录',
    'new.dirPh': '/绝对路径/到/新工程',
    'new.hint': '会在工程目录里跑 vw init，抽取正文与配图。',

    'confirm.install': '将从 GitHub 克隆 video-make-master 到插件数据目录，并执行 npm install 与素材下载（约几百 MB）。继续？',
    'error.generic': '出错了：{message}',
    'error.offline': '连不上工作台服务',
    'misc.loading': '加载中…',
    'misc.noProject': '从左侧选一个工程',
    'misc.size': '{n} KB',
  },
  en: {
    'app.title': 'Video Workbench',
    'app.subtitle': 'video-make-master · explainer / cut / commentary / demo',
    'app.sidebar': 'Video Workbench',

    'action.refresh': 'Refresh',
    'action.doctor': 'Check environment',
    'action.install': 'Install engine',
    'action.cancel': 'Cancel',
    'action.save': 'Save',
    'action.close': 'Close',
    'action.add': 'Add',
    'action.remove': 'Remove',
    'action.settings': 'Settings',
    'action.newProject': 'New project',
    'action.create': 'Create',
    'action.clear': 'Clear',

    'engine.ok': 'Engine {version}',
    'engine.missing': 'video-make-master engine not found',
    'engine.deps': 'Engine dependencies are not installed (npm install)',
    'engine.source.config': 'plugin config',
    'engine.source.settings': 'UI setting',
    'engine.source.env': 'environment',
    'engine.source.managed': 'managed by plugin',
    'engine.source.path': 'vw on PATH',
    'engine.source.workspace': 'video-make-master in a workspace',
    'engine.tried': 'Tried',

    'list.title': 'Projects',
    'list.empty': 'No video project in these directories',
    'list.emptyHint': 'A folder shows up once it has script.json / cut.json / talk.json / demo.json',
    'list.count': '{n} total',
    'list.roots': 'Scan roots',
    'list.noRoots': 'No directory to scan',
    'list.addRoot': 'Add a scan root',
    'list.rootPh': '/absolute/path/to/your/video-projects',

    'mode.explainer': 'Explainer',
    'mode.cut': 'Cut',
    'mode.talk': 'Commentary',
    'mode.demo': 'Demo',
    'unit.beats': 'beats',
    'unit.points': 'points',
    'unit.scenes': 'scenes',

    'tab.script': 'Script',
    'tab.pipeline': 'Pipeline',
    'tab.artifacts': 'Artifacts',

    'pipeline.title': 'Pipeline',
    'pipeline.hint': 'Run the steps in order; each step streams its log below.',
    'pipeline.running': 'Running',
    'pipeline.done': 'Done',
    'pipeline.failed': 'Failed (exit code {code})',
    'pipeline.cancelled': 'Cancelled',
    'pipeline.empty': 'No job has run yet',
    'pipeline.log': 'Log',
    'pipeline.truncated': 'Log is long; only the most recent part is kept',

    'step.doctor': 'Check environment',
    'step.catalog': 'Shot catalog',
    'step.check': 'Validate script',
    'step.build': 'Voice + compile',
    'step.snap': 'Render settled frames',
    'step.see': 'Visual review',
    'step.render': 'Render video',
    'step.renderDraft': 'Render draft',
    'step.cut': 'Validate + compile',
    'step.talk': 'Validate + compile',
    'step.demo': 'Validate + compile',
    'step.transcript': 'Print transcript',

    'script.file': 'File',
    'script.save': 'Save',
    'script.saved': 'Saved',
    'script.dirty': 'Unsaved changes',
    'script.invalid': 'Invalid JSON: {message}',
    'script.parseError': 'Script could not be parsed: {message}',
    'script.readonly': 'read-only',

    'artifacts.final': 'Final video',
    'artifacts.draft': 'Draft',
    'artifacts.contact': 'Settled-frame contact sheet',
    'artifacts.timeline': 'Timeline',
    'artifacts.review': 'Visual review',
    'artifacts.files': 'Files',
    'artifacts.none': 'No artifacts yet — run the pipeline above first.',
    'artifacts.seconds': '{seconds}s · {fps}fps · {width}×{height}',
    'artifacts.arrays': 'items',
    'artifacts.snapCount': '{n} frames in snap/',
    'review.ok': 'pass',
    'review.fail': 'issues',
    'review.error': 'review failed',
    'review.score': 'score {score}',
    'review.items': '{total} reviewed, {failed} with issues',

    'settings.title': 'Settings',
    'settings.engine': 'Engine directory',
    'settings.enginePh': '/absolute/path/to/video-make-master',
    'settings.engineHint': 'Leave empty to auto-detect; a custom path disables one-click install.',
    'settings.roots': 'Scan roots',
    'settings.saved': 'Saved',

    'new.title': 'New project',
    'new.source': 'Source file (PDF / Markdown / text)',
    'new.sourcePh': '/absolute/path/to/article.pdf',
    'new.dir': 'Project directory',
    'new.dirPh': '/absolute/path/to/new-project',
    'new.hint': 'Runs vw init in the project directory to extract text and images.',

    'confirm.install': 'This clones video-make-master from GitHub into the plugin data directory and runs npm install plus asset download (a few hundred MB). Continue?',
    'error.generic': 'Something went wrong: {message}',
    'error.offline': 'Cannot reach the workbench service',
    'misc.loading': 'Loading…',
    'misc.noProject': 'Pick a project on the left',
    'misc.size': '{n} KB',
  },
}

/** {name} 占位替换。 */
function vwParams(text, params) {
  if (!params) return text
  return String(text).replace(/\{(\w+)\}/g, (all, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : all,
  )
}

/** 当前翻译函数；apply 时替换为 locale 服务绑定的 T。 */
let T = (key, params) => {
  const raw = VW_DICT.zh[key] || VW_DICT.en[key] || key
  return vwParams(raw, params)
}

/** 语言切换时触发组件重渲染。 */
function useLocaleTick(locale) {
  return useSyncExternalStore(
    (fn) => locale.subscribe(fn),
    () => locale.getSnapshot().revision,
  )
}

/** 注册 zh / en 字典；同时覆盖当前激活语言 id，避免只注册 'zh' 而激活的是 'zh-CN'。 */
function vwRegisterDictionaries(ctx) {
  const seen = new Set()
  const disposers = []
  let active = ''
  try {
    const snapshot = ctx.locale.getLocale()
    active = snapshot && snapshot.active ? String(snapshot.active) : ''
  } catch {
    active = ''
  }
  const ids = ['zh', 'zh-CN', 'zh-Hans', 'en', 'en-US']
  if (active) ids.unshift(active)
  for (const id of ids) {
    if (!id || seen.has(id)) continue
    seen.add(id)
    const dict = /^zh/i.test(id) ? VW_DICT.zh : VW_DICT.en
    try {
      disposers.push(ctx.locale.register(VW_NS, id, dict))
    } catch (err) {
      console.warn('[video-workbench] locale register skipped for', id, err)
    }
  }
  return () => {
    for (const dispose of disposers) {
      try {
        dispose()
      } catch {
        /* ignore */
      }
    }
  }
}

/* ===== 10-api.js ===== */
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

/* ===== 20-ui.js ===== */
/* 基础 UI 片段：按钮、徽标、输入框、侧栏图标。 */

function Btn({ children, onClick, variant, disabled, title, size }) {
  const classes = ['vw-btn']
  if (variant) classes.push('is-' + variant)
  if (size === 'sm') classes.push('is-sm')
  return h('button', { type: 'button', className: classes.join(' '), onClick, disabled, title }, children)
}

function Badge({ children, tone }) {
  return h('span', { className: 'vw-badge' + (tone ? ' is-' + tone : '') }, children)
}

function Spinner() {
  return h('i', { className: 'vw-spinner' })
}

function Input({ value, onChange, placeholder, type }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder,
    onChange: (event) => onChange(event.target.value),
  })
}

function Field({ label, hint, children }) {
  return h(
    'label',
    { className: 'vw-field' },
    h('span', { className: 'vw-field-label' }, label),
    children,
    hint ? h('span', { className: 'vw-field-hint' }, hint) : null,
  )
}

/** 侧栏图标：胶片框 + 播放三角。 */
function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 36 36',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 4.5, y: 7.5, width: 27, height: 21, rx: 5, fill: '#2F6F7E' }),
    h('path', { d: 'M15.4 13.2 L24.2 18 L15.4 22.8 Z', fill: '#F3EBDD' }),
    h('rect', { x: 7.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 16, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 24.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
  )
}

/* ===== 30-list.js ===== */
/* 工程列表：扫描根目录 + 工程行。 */

function ProjectRow({ project, active, roots, onSelect }) {
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-project' + (active ? ' is-active' : ''),
      onClick: () => onSelect(project.dir),
      title: project.dir,
    },
    h(
      'div',
      { className: 'vw-project-top' },
      h('span', { className: 'vw-project-name' }, project.title || project.name),
      h(Badge, { tone: project.mode }, T(VW_MODE_LABEL[project.mode] || project.mode)),
    ),
    h(
      'div',
      { className: 'vw-project-sub' },
      h('span', { className: 'vw-project-path' }, vwShortPath(roots, project.dir)),
      project.count
        ? h('span', { className: 'vw-project-count' }, `${project.count} ${T(VW_UNIT_LABEL[project.mode] || '')}`)
        : null,
      h(
        'span',
        { className: 'vw-dots' },
        h('i', { className: 'vw-dot' + (project.timelineMtime ? ' is-ok' : ''), title: T('artifacts.timeline') }),
        h('i', { className: 'vw-dot' + (project.contactMtime ? ' is-ok' : ''), title: T('artifacts.contact') }),
        h('i', { className: 'vw-dot' + (project.final ? ' is-ok' : ''), title: T('artifacts.final') }),
        project.scriptError ? h('i', { className: 'vw-dot is-error', title: project.scriptError }) : null,
      ),
    ),
  )
}

function ProjectList({ state, selectedDir, onSelect }) {
  const projects = state?.projects ?? []
  const roots = state?.roots ?? []
  return h(
    'div',
    { className: 'vw-list' },
    h(
      'div',
      { className: 'vw-list-head' },
      h('span', { className: 'vw-list-title' }, T('list.title')),
      h('span', { className: 'vw-list-count' }, T('list.count', { n: projects.length })),
    ),
    h(
      'div',
      { className: 'vw-roots' },
      roots.length
        ? roots.map((root) => h('div', { key: root, className: 'vw-root', title: root }, root))
        : h('div', { className: 'vw-hint' }, T('list.noRoots')),
    ),
    projects.length
      ? h(
          'div',
          { className: 'vw-projects' },
          projects.map((project) =>
            h(ProjectRow, {
              key: project.dir,
              project,
              active: project.dir === selectedDir,
              roots,
              onSelect,
            }),
          ),
        )
      : h(
          'div',
          { className: 'vw-empty' },
          h('p', null, T('list.empty')),
          h('p', { className: 'vw-hint' }, T('list.emptyHint')),
        ),
  )
}

/* ===== 40-detail.js ===== */
/* 工程详情：台本编辑、流水线运行与日志、产物预览。 */

function ScriptTab({ detail, onSave, onRun }) {
  const [text, setText] = useState(detail.scriptText || '')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setText(detail.scriptText || '')
  }, [detail.dir, detail.scriptFile, detail.mtime])

  const dirty = text !== (detail.scriptText || '')
  let problem = ''
  if (detail.scriptError) {
    problem = T('script.parseError', { message: detail.scriptError })
  } else if (dirty) {
    try {
      JSON.parse(text)
    } catch (err) {
      problem = T('script.invalid', { message: err.message })
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      await onSave(text)
    } finally {
      setSaving(false)
    }
  }

  return h(
    'div',
    { className: 'vw-script' },
    h(
      'div',
      { className: 'vw-script-bar' },
      h('span', { className: 'vw-file' }, detail.scriptFile),
      problem ? h('span', { className: 'vw-alert' }, problem) : dirty ? h('span', { className: 'vw-hint' }, T('script.dirty')) : null,
      h(Btn, { size: 'sm', onClick: () => onRun('check', ['.']), disabled: dirty }, T('step.check')),
      h(
        Btn,
        { size: 'sm', variant: 'primary', onClick: save, disabled: !dirty || !!problem || saving },
        saving ? '…' : T('script.save'),
      ),
    ),
    h('textarea', {
      className: 'vw-editor',
      value: text,
      spellCheck: false,
      onChange: (event) => setText(event.target.value),
    }),
  )
}

function jobTone(job) {
  if (job.status === 'done') return 'ok'
  if (job.status === 'failed') return 'error'
  if (job.status === 'cancelled') return 'warn'
  return 'idle'
}

function jobLabel(job) {
  if (job.status === 'running') return T('pipeline.running')
  if (job.status === 'done') return T('pipeline.done')
  if (job.status === 'cancelled') return T('pipeline.cancelled')
  return T('pipeline.failed', { code: job.code ?? '?' })
}

function PipelineTab({ detail, job, onRun, onCancel }) {
  const steps = VW_STEPS[detail.mode] || []
  const running = job?.status === 'running'
  const logRef = useRef(null)

  useEffect(() => {
    const node = logRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [job?.log])

  return h(
    'div',
    { className: 'vw-pipeline' },
    h('p', { className: 'vw-hint' }, T('pipeline.hint')),
    h(
      'div',
      { className: 'vw-steps' },
      steps.map((step, index) =>
        h(
          Btn,
          { key: step.cmd + ':' + index, onClick: () => onRun(step.cmd, step.args), disabled: running },
          T(step.label),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-job' },
      h(
        'div',
        { className: 'vw-job-head' },
        job
          ? h('span', { className: 'vw-job-title' }, job.title)
          : h('span', { className: 'vw-hint' }, T('pipeline.empty')),
        job ? h(Badge, { tone: jobTone(job) }, jobLabel(job)) : null,
        running ? h(Btn, { size: 'sm', variant: 'danger', onClick: onCancel }, T('action.cancel')) : null,
      ),
      h('pre', { className: 'vw-log', ref: logRef }, job?.log || ''),
      job?.truncated ? h('p', { className: 'vw-hint' }, T('pipeline.truncated')) : null,
    ),
  )
}

function ArtifactsTab({ detail }) {
  const dir = detail.dir
  const timeline = detail.timeline
  const review = detail.review
  const hasMedia = detail.final || detail.draft || detail.contactMtime || timeline || review

  return h(
    'div',
    { className: 'vw-artifacts' },
    hasMedia ? null : h('p', { className: 'vw-hint' }, T('artifacts.none')),
    detail.final
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, `${T('artifacts.final')} · ${vwFormatBytes(detail.final.bytes)}`),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/final.mp4') }),
        )
      : null,
    detail.draft
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.draft')),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/draft.mp4') }),
        )
      : null,
    detail.contactMtime
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.contact')),
          h('img', {
            className: 'vw-image',
            src: `${vwFileUrl(dir, 'contact.jpg')}&t=${detail.contactMtime}`,
            alt: T('artifacts.contact'),
          }),
        )
      : null,
    timeline
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.timeline')),
          h(
            'p',
            { className: 'vw-hint' },
            T('artifacts.seconds', {
              seconds: timeline.seconds,
              fps: timeline.fps,
              width: timeline.width,
              height: timeline.height,
            }),
          ),
          h(
            'div',
            { className: 'vw-chips' },
            Object.entries(timeline.arrays || {}).map(([key, count]) => h(Badge, { key }, `${key} · ${count}`)),
          ),
          detail.snapCount ? h('p', { className: 'vw-hint' }, T('artifacts.snapCount', { n: detail.snapCount })) : null,
        )
      : null,
    review
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.review')),
          h('p', { className: 'vw-hint' }, T('review.items', { total: review.total, failed: review.failed })),
          h(
            'ul',
            { className: 'vw-review' },
            review.items.map((item, index) =>
              h(
                'li',
                { key: `${item.id}:${index}`, className: 'vw-review-item' },
                h(
                  'span',
                  { className: 'vw-review-head' },
                  h('strong', null, item.id || '—'),
                  h(
                    Badge,
                    { tone: item.ok === true ? 'ok' : item.ok === false ? 'error' : 'warn' },
                    item.ok === true ? T('review.ok') : item.ok === false ? T('review.fail') : T('review.error'),
                  ),
                  item.score !== null ? h('span', { className: 'vw-hint' }, T('review.score', { score: item.score })) : null,
                ),
                item.error ? h('p', { className: 'vw-alert' }, item.error) : null,
                (item.issues || []).map((issue, key) =>
                  h('p', { key, className: 'vw-issue' }, `[${issue.kind}] ${issue.detail}`),
                ),
              ),
            ),
          ),
        )
      : null,
    h(
      'section',
      { className: 'vw-card' },
      h('h3', null, T('artifacts.files')),
      h(
        'ul',
        { className: 'vw-files' },
        (detail.files || []).map((file) =>
          h(
            'li',
            { key: file.name },
            h('span', null, file.name),
            h('span', { className: 'vw-hint' }, `${vwFormatBytes(file.bytes)} · ${vwFormatTime(file.mtime)}`),
          ),
        ),
      ),
    ),
  )
}

function ProjectDetail({ detail, tab, setTab, job, onRun, onCancel, onSave, onRefresh }) {
  return h(
    'div',
    { className: 'vw-detail' },
    h(
      'div',
      { className: 'vw-detail-head' },
      h(
        'div',
        { className: 'vw-detail-title' },
        h('h2', null, detail.title || detail.name),
        h(Badge, { tone: detail.mode }, T(VW_MODE_LABEL[detail.mode] || detail.mode)),
        detail.count
          ? h('span', { className: 'vw-hint' }, `${detail.count} ${T(VW_UNIT_LABEL[detail.mode] || '')}`)
          : null,
        detail.aspect ? h(Badge, null, detail.aspect) : null,
      ),
      h(
        'div',
        { className: 'vw-detail-sub' },
        h('span', { className: 'vw-path', title: detail.dir }, detail.dir),
        h(Btn, { size: 'sm', onClick: onRefresh }, T('action.refresh')),
      ),
    ),
    h(
      'div',
      { className: 'vw-tabs', role: 'tablist' },
      ['script', 'pipeline', 'artifacts'].map((id) =>
        h(
          'button',
          {
            key: id,
            type: 'button',
            role: 'tab',
            'aria-selected': tab === id,
            className: 'vw-tab' + (tab === id ? ' is-active' : ''),
            onClick: () => setTab(id),
          },
          T('tab.' + id),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-detail-body' },
      tab === 'script'
        ? h(ScriptTab, { detail, onSave, onRun })
        : tab === 'pipeline'
          ? h(PipelineTab, { detail, job, onRun, onCancel })
          : h(ArtifactsTab, { detail }),
    ),
  )
}

/* ===== 50-panels.js ===== */
/* 顶部面板：设置、新建工程、安装引擎确认。 */

function SettingsPanel({ state, onSave, onClose }) {
  const [engine, setEngine] = useState(state?.settings?.engine || '')
  const [roots, setRoots] = useState(state?.settings?.roots || [])
  const [rootInput, setRootInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const addRoot = () => {
    const value = rootInput.trim()
    if (!value || roots.includes(value)) return
    setRoots([...roots, value])
    setRootInput('')
  }
  const removeRoot = (value) => setRoots(roots.filter((root) => root !== value))
  const save = async () => {
    setBusy(true)
    setMessage('')
    try {
      await onSave({ engine, roots })
      setMessage(T('settings.saved'))
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return h(
    'div',
    { className: 'vw-panel' },
    h(
      'div',
      { className: 'vw-panel-head' },
      h('h3', null, T('settings.title')),
      h(Btn, { size: 'sm', onClick: onClose }, T('action.close')),
    ),
    h(
      Field,
      { label: T('settings.engine'), hint: T('settings.engineHint') },
      h(Input, { value: engine, onChange: setEngine, placeholder: T('settings.enginePh') }),
    ),
    h(
      Field,
      { label: T('settings.roots') },
      h(
        'div',
        { className: 'vw-root-list' },
        roots.length
          ? roots.map((root) =>
              h(
                'div',
                { key: root, className: 'vw-root-row' },
                h('span', null, root),
                h(Btn, { size: 'sm', onClick: () => removeRoot(root) }, T('action.remove')),
              ),
            )
          : h('p', { className: 'vw-hint' }, T('list.noRoots')),
      ),
      h(
        'div',
        { className: 'vw-row' },
        h(Input, { value: rootInput, onChange: setRootInput, placeholder: T('list.rootPh') }),
        h(Btn, { onClick: addRoot }, T('action.add')),
      ),
    ),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: save, disabled: busy }, T('action.save')),
      message ? h('span', { className: 'vw-hint' }, message) : null,
    ),
  )
}

function NewProjectPanel({ onCreate, onClose }) {
  const [source, setSource] = useState('')
  const [dir, setDir] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const create = async () => {
    setBusy(true)
    setMessage('')
    try {
      await onCreate(source.trim(), dir.trim())
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return h(
    'div',
    { className: 'vw-panel' },
    h(
      'div',
      { className: 'vw-panel-head' },
      h('h3', null, T('new.title')),
      h(Btn, { size: 'sm', onClick: onClose }, T('action.close')),
    ),
    h(
      Field,
      { label: T('new.source') },
      h(Input, { value: source, onChange: setSource, placeholder: T('new.sourcePh') }),
    ),
    h(
      Field,
      { label: T('new.dir'), hint: T('new.hint') },
      h(Input, { value: dir, onChange: setDir, placeholder: T('new.dirPh') }),
    ),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: create, disabled: busy || !source.trim() || !dir.trim() }, T('action.create')),
      message ? h('span', { className: 'vw-alert' }, message) : null,
    ),
  )
}

function ConfirmInstall({ onConfirm, onCancel }) {
  return h(
    'div',
    { className: 'vw-confirm' },
    h('p', null, T('confirm.install')),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: onConfirm }, T('action.install')),
      h(Btn, { onClick: onCancel }, T('action.cancel')),
    ),
  )
}

/* ===== 90-app.js ===== */
/* 根组件、顶部状态栏与客户端插件注册。 */

let vwLocaleSvc = null

function Header({ state, running, onRefresh, onDoctor, onInstall, onTogglePanel }) {
  const engine = state?.engine
  const tried = (engine?.tried || []).map((item) => item.path).join('\n')
  return h(
    'header',
    { className: 'vw-header' },
    h(
      'div',
      { className: 'vw-brand' },
      h('span', { className: 'vw-logo' }, h(PanelIcon, { size: 26 })),
      h('div', { className: 'vw-brand-text' }, h('h1', null, T('app.title')), h('p', null, T('app.subtitle'))),
    ),
    h(
      'div',
      { className: 'vw-engine' },
      engine?.ok
        ? h(
            'span',
            { className: 'vw-engine-ok', title: engine.dir },
            `${T('engine.ok', { version: engine.version || '?' })} · ${T('engine.source.' + engine.source)}`,
          )
        : h('span', { className: 'vw-engine-missing', title: tried }, T('engine.missing')),
      engine?.ok && !engine.deps ? h('span', { className: 'vw-alert' }, T('engine.deps')) : null,
    ),
    h(
      'div',
      { className: 'vw-header-actions' },
      h(Btn, { size: 'sm', onClick: onDoctor, disabled: !engine?.ok || running }, T('action.doctor')),
      engine?.ok
        ? null
        : h(Btn, { size: 'sm', variant: 'primary', onClick: onInstall, disabled: running }, T('action.install')),
      h(Btn, { size: 'sm', onClick: () => onTogglePanel('new') }, T('action.newProject')),
      h(Btn, { size: 'sm', onClick: () => onTogglePanel('settings') }, T('action.settings')),
      h(Btn, { size: 'sm', onClick: onRefresh }, T('action.refresh')),
    ),
  )
}

function Workbench() {
  useLocaleTick(vwLocaleSvc)
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [selectedDir, setSelectedDir] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [tab, setTab] = useState('pipeline')
  const [job, setJob] = useState(null)
  const [panel, setPanel] = useState(null)
  const [confirmInstall, setConfirmInstall] = useState(false)
  const [toast, setToast] = useState('')

  const loadState = useCallback(async () => {
    try {
      setState(await vwApi('state'))
      setLoadError('')
    } catch (err) {
      setLoadError(err.message)
    }
  }, [])

  const loadDetail = useCallback(async (dir) => {
    if (!dir) {
      setDetail(null)
      return
    }
    try {
      setDetail(await vwApi('project?dir=' + encodeURIComponent(dir)))
      setDetailError('')
    } catch (err) {
      setDetail(null)
      setDetailError(err.message)
    }
  }, [])

  useEffect(() => {
    loadState()
  }, [loadState])

  useEffect(() => {
    loadDetail(selectedDir)
  }, [selectedDir, loadDetail])

  const jobId = job?.id || ''
  const running = job?.status === 'running'

  // 任务运行期间轮询日志；结束后刷新工程与详情。
  useEffect(() => {
    if (!jobId || !running) return
    let stopped = false
    const timer = setInterval(async () => {
      try {
        const data = await vwApi('job?id=' + encodeURIComponent(jobId))
        if (stopped) return
        setJob(data.job)
        if (data.job.status !== 'running') {
          loadState()
          loadDetail(selectedDir)
        }
      } catch {
        /* 下一轮再试 */
      }
    }, 800)
    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [jobId, running, loadState, loadDetail, selectedDir])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const run = useCallback(
    async (cmd, args = [], dir) => {
      const target = dir || selectedDir || state?.roots?.[0] || ''
      try {
        const data = await vwApi('run', { method: 'POST', body: { cmd, dir: target, args } })
        setJob(data.job)
        setTab('pipeline')
        setPanel(null)
      } catch (err) {
        setToast(err.message)
      }
    },
    [selectedDir, state],
  )

  const cancel = useCallback(async () => {
    if (!job?.id) return
    try {
      const data = await vwApi('job/cancel', { method: 'POST', body: { id: job.id } })
      setJob(data.job)
    } catch (err) {
      setToast(err.message)
    }
  }, [job])

  const saveScript = useCallback(
    async (text) => {
      try {
        await vwApi('project/file', { method: 'PUT', body: { dir: selectedDir, name: detail?.scriptFile, text } })
        setToast(T('script.saved'))
        await loadDetail(selectedDir)
        await loadState()
      } catch (err) {
        setToast(err.message)
      }
    },
    [selectedDir, detail, loadDetail, loadState],
  )

  const saveSettings = useCallback(
    async (patch) => {
      await vwApi('settings', { method: 'POST', body: patch })
      await loadState()
    },
    [loadState],
  )

  const createProject = useCallback(
    async (source, dir) => {
      const parent = dir.replace(/\/+$/, '').split('/').slice(0, -1).join('/') || '/'
      const data = await vwApi('run', { method: 'POST', body: { cmd: 'init', dir: parent, args: [source, dir] } })
      setJob(data.job)
      setPanel(null)
      setTab('pipeline')
      await loadState()
    },
    [loadState],
  )

  const installEngine = useCallback(async () => {
    setConfirmInstall(false)
    try {
      const data = await vwApi('engine/install', { method: 'POST', body: { confirm: true } })
      setJob(data.job)
      setTab('pipeline')
    } catch (err) {
      setToast(err.message)
    }
  }, [])

  const togglePanel = useCallback((name) => setPanel((current) => (current === name ? null : name)), [])

  if (!state) {
    return h(
      'div',
      { className: 'vw-root' },
      h('style', null, VW_STYLES),
      loadError
        ? h('div', { className: 'vw-empty' }, T('error.generic', { message: loadError }))
        : h('div', { className: 'vw-loading' }, h(Spinner), h('span', null, T('misc.loading'))),
    )
  }

  return h(
    'div',
    { className: 'vw-root' },
    h('style', null, VW_STYLES),
    h(Header, {
      state,
      running,
      onRefresh: loadState,
      onDoctor: () => run('doctor', []),
      onInstall: () => setConfirmInstall(true),
      onTogglePanel: togglePanel,
    }),
    panel === 'settings'
      ? h(SettingsPanel, { state, onSave: saveSettings, onClose: () => setPanel(null) })
      : null,
    panel === 'new' ? h(NewProjectPanel, { onCreate: createProject, onClose: () => setPanel(null) }) : null,
    confirmInstall
      ? h(ConfirmInstall, { onConfirm: installEngine, onCancel: () => setConfirmInstall(false) })
      : null,
    h(
      'div',
      { className: 'vw-main' },
      h('aside', { className: 'vw-side' }, h(ProjectList, { state, selectedDir, onSelect: setSelectedDir })),
      h(
        'section',
        { className: 'vw-content' },
        detail
          ? h(ProjectDetail, {
              detail,
              tab,
              setTab,
              job,
              onRun: run,
              onCancel: cancel,
              onSave: saveScript,
              onRefresh: () => loadDetail(selectedDir),
            })
          : h(
              'div',
              { className: 'vw-empty' },
              detailError ? T('error.generic', { message: detailError }) : T('misc.noProject'),
            ),
      ),
    ),
    toast ? h('div', { className: 'vw-toast' }, toast) : null,
  )
}

/** 客户端插件入口：注册字典、主面板页面与侧栏图标。 */
function apply(ctx) {
  vwLocaleSvc = ctx.locale
  T = ctx.locale.bind(VW_NS)
  ctx.effect(() => vwRegisterDictionaries(ctx), 'video-workbench: dictionaries')

  ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'video-workbench' }, Workbench))
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: 'video-workbench',
        order: 7,
        label: () => T('app.sidebar'),
      },
      PanelIcon,
    ),
  )

  try {
    const betterSidebar = ctx.get ? ctx.get('betterSidebar') : null
    if (betterSidebar && typeof betterSidebar.registerTab === 'function') {
      ctx.effect(
        () =>
          betterSidebar.registerTab({
            id: 'video-workbench:desk',
            title: () => T('app.sidebar'),
            description: () => T('app.subtitle'),
            icon: (size) => h(PanelIcon, { size }),
            order: 70,
            single: true,
            component: Workbench,
          }),
        'video-workbench: better-sidebar tab',
      )
    }
  } catch (err) {
    console.warn('[video-workbench] better-sidebar tab skipped:', err)
  }
}

/* ===== 99-styles.js ===== */
/* 工作台样式：全部走宿主主题 token，浅色 / 深色自动跟随。 */

const VW_STYLES = `
.vw-root {
  --vw-bg: var(--dsw-alias-bg-base, #ffffff);
  --vw-surface: var(--dsw-alias-bg-layer-1, #f7f7f8);
  --vw-surface-2: var(--dsw-alias-bg-layer-2, #f0f0f2);
  --vw-border: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  --vw-text: var(--dsw-alias-label-primary, #1c1c1e);
  --vw-muted: var(--dsw-alias-label-secondary, #6b6b70);
  --vw-brand: var(--dsw-alias-brand-primary, #2f6f7e);
  --vw-ok: var(--dsw-alias-state-success-primary, #2e8b57);
  --vw-warn: var(--dsw-alias-state-warn-primary, #b7791f);
  --vw-error: var(--dsw-alias-state-error-primary, #c0392b);
  --vw-idle: var(--dsw-alias-state-idle-primary, #8a8a90);
  --vw-hover: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--vw-bg);
  color: var(--vw-text);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.vw-root, .vw-root * { box-sizing: border-box; }
.vw-root h1, .vw-root h2, .vw-root h3, .vw-root p { margin: 0; }
.vw-root button { font: inherit; }
.vw-root svg { flex: none; }

/* ---------- 顶栏 ---------- */
.vw-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--vw-border);
  background: var(--vw-surface);
  flex: none;
}
.vw-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.vw-brand-text { min-width: 0; }
.vw-brand-text h1 { font-size: 14.5px; font-weight: 650; white-space: nowrap; }
.vw-brand-text p { font-size: 11px; color: var(--vw-muted); white-space: nowrap; }
.vw-engine { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; font-size: 12px; overflow: hidden; }
.vw-engine-ok { color: var(--vw-ok); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vw-engine-missing { color: var(--vw-error); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vw-header-actions { display: flex; gap: 6px; flex: none; }

/* ---------- 基础控件 ---------- */
.vw-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 7px;
  background: var(--vw-bg);
  color: var(--vw-text);
  cursor: pointer;
  white-space: nowrap;
}
.vw-btn:hover:not(:disabled) { background: var(--vw-hover); }
.vw-btn:disabled { opacity: 0.5; cursor: default; }
.vw-btn.is-sm { padding: 3px 9px; font-size: 12px; }
.vw-btn.is-primary { background: var(--vw-brand); border-color: var(--vw-brand); color: #fff; }
.vw-btn.is-primary:hover:not(:disabled) { filter: brightness(1.08); background: var(--vw-brand); }
.vw-btn.is-danger { border-color: var(--vw-error); color: var(--vw-error); }

.vw-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--vw-border);
  background: var(--vw-surface-2);
  color: var(--vw-muted);
  font-size: 11px;
  white-space: nowrap;
}
.vw-badge.is-ok { color: var(--vw-ok); border-color: color-mix(in srgb, var(--vw-ok) 40%, transparent); }
.vw-badge.is-error { color: var(--vw-error); border-color: color-mix(in srgb, var(--vw-error) 40%, transparent); }
.vw-badge.is-warn { color: var(--vw-warn); border-color: color-mix(in srgb, var(--vw-warn) 40%, transparent); }
.vw-badge.is-idle { color: var(--vw-idle); }
.vw-badge.is-explainer, .vw-badge.is-cut, .vw-badge.is-talk, .vw-badge.is-demo { color: var(--vw-brand); border-color: color-mix(in srgb, var(--vw-brand) 40%, transparent); }

.vw-input {
  flex: 1;
  min-width: 0;
  padding: 5px 9px;
  border: 1px solid var(--vw-border);
  border-radius: 7px;
  background: var(--vw-bg);
  color: var(--vw-text);
  font: inherit;
}
.vw-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
.vw-field-label { font-size: 12px; font-weight: 600; }
.vw-field-hint { font-size: 11px; color: var(--vw-muted); }
.vw-row { display: flex; align-items: center; gap: 8px; }

.vw-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid var(--vw-border);
  border-top-color: var(--vw-brand);
  border-radius: 50%;
  animation: vw-spin 0.8s linear infinite;
}
@keyframes vw-spin { to { transform: rotate(360deg); } }

.vw-hint { color: var(--vw-muted); font-size: 12px; }
.vw-alert { color: var(--vw-error); font-size: 12px; }
.vw-empty { padding: 28px 18px; text-align: center; color: var(--vw-muted); display: flex; flex-direction: column; gap: 6px; align-items: center; }
.vw-loading { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 40px; color: var(--vw-muted); }

/* ---------- 主体 ---------- */
.vw-main { flex: 1; min-height: 0; display: flex; }
.vw-side { width: 280px; flex: none; border-right: 1px solid var(--vw-border); background: var(--vw-surface); overflow: auto; }
.vw-content { flex: 1; min-width: 0; overflow: auto; }

/* ---------- 工程列表 ---------- */
.vw-list { display: flex; flex-direction: column; min-height: 0; }
.vw-list-head { display: flex; align-items: baseline; justify-content: space-between; padding: 12px 14px 6px; }
.vw-list-title { font-weight: 650; }
.vw-list-count { font-size: 11px; color: var(--vw-muted); }
.vw-roots { padding: 0 14px 8px; display: flex; flex-direction: column; gap: 3px; }
.vw-root { font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-projects { display: flex; flex-direction: column; padding: 0 8px 12px; gap: 3px; }
.vw-project {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.vw-project:hover { background: var(--vw-hover); }
.vw-project.is-active { background: var(--vw-bg); border-color: var(--vw-border); }
.vw-project-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.vw-project-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-project-sub { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--vw-muted); min-width: 0; }
.vw-project-path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-dots { display: inline-flex; gap: 3px; flex: none; }
.vw-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--vw-border); }
.vw-dot.is-ok { background: var(--vw-ok); }
.vw-dot.is-error { background: var(--vw-error); }

/* ---------- 详情 ---------- */
.vw-detail { display: flex; flex-direction: column; min-height: 100%; }
.vw-detail-head { padding: 14px 18px 8px; display: flex; flex-direction: column; gap: 4px; }
.vw-detail-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.vw-detail-title h2 { font-size: 15px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-detail-sub { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.vw-path { font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-tabs { display: flex; gap: 2px; padding: 0 18px; border-bottom: 1px solid var(--vw-border); }
.vw-tab {
  padding: 7px 12px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--vw-muted);
  cursor: pointer;
}
.vw-tab.is-active { color: var(--vw-text); border-bottom-color: var(--vw-brand); font-weight: 600; }
.vw-detail-body { flex: 1; min-height: 0; padding: 14px 18px 24px; }

/* ---------- 台本 ---------- */
.vw-script { display: flex; flex-direction: column; gap: 8px; height: 100%; min-height: 320px; }
.vw-script-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.vw-file { font-family: var(--ds-font-family-code, ui-monospace, monospace); font-size: 12px; color: var(--vw-muted); }
.vw-editor {
  flex: 1;
  min-height: 320px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--vw-border);
  border-radius: 8px;
  background: var(--vw-surface);
  color: var(--vw-text);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 12px;
  line-height: 1.55;
  resize: vertical;
  tab-size: 2;
}

/* ---------- 流水线 ---------- */
.vw-pipeline { display: flex; flex-direction: column; gap: 10px; }
.vw-steps { display: flex; flex-wrap: wrap; gap: 6px; }
.vw-job { border: 1px solid var(--vw-border); border-radius: 8px; overflow: hidden; }
.vw-job-head { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: var(--vw-surface); border-bottom: 1px solid var(--vw-border); }
.vw-job-title { font-family: var(--ds-font-family-code, ui-monospace, monospace); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0; }
.vw-log {
  margin: 0;
  padding: 10px 12px;
  max-height: 360px;
  overflow: auto;
  background: var(--vw-bg);
  font-family: var(--ds-font-family-code, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

/* ---------- 产物 ---------- */
.vw-artifacts { display: flex; flex-direction: column; gap: 12px; }
.vw-card { border: 1px solid var(--vw-border); border-radius: 8px; padding: 12px; background: var(--vw-surface); display: flex; flex-direction: column; gap: 8px; }
.vw-card h3 { font-size: 13px; font-weight: 650; }
.vw-video { width: 100%; max-height: 460px; border-radius: 6px; background: #000; }
.vw-image { width: 100%; border-radius: 6px; border: 1px solid var(--vw-border); }
.vw-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.vw-review, .vw-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vw-review-item { display: flex; flex-direction: column; gap: 3px; padding-bottom: 8px; border-bottom: 1px solid var(--vw-border); }
.vw-review-item:last-child { border-bottom: none; padding-bottom: 0; }
.vw-review-head { display: flex; align-items: center; gap: 8px; }
.vw-issue { font-size: 12px; color: var(--vw-text); padding-left: 10px; border-left: 2px solid var(--vw-warn); }
.vw-files li { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 12px; }

/* ---------- 面板 / 确认 / 提示 ---------- */
.vw-panel, .vw-confirm { padding: 14px 18px; border-bottom: 1px solid var(--vw-border); background: var(--vw-surface-2); }
.vw-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vw-root-list { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
.vw-root-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
.vw-confirm { display: flex; flex-direction: column; gap: 10px; }
.vw-toast {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  max-width: 70%;
  padding: 8px 14px;
  border-radius: 8px;
  background: var(--vw-text);
  color: var(--vw-bg);
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}
`
    return { inject: ['slots', 'locale'], apply }
  },
})
