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
    'app.subtitle': '把文章、文档、讲稿和录屏做成有配音的视频',
    'app.sidebar': '视频工作台',

    'rail.projects': '项目',
    'rail.count': '{n} 个',
    'rail.new': '新建工程',
    'rail.settings': '设置',
    'rail.empty.title': '还没有视频工程',
    'rail.empty.hint': '把工程目录加到扫描目录里，或者从源文件新建一个。',
    'rail.engine.ok': '引擎 {version}',
    'rail.engine.missing': '未找到引擎',
    'rail.engine.deps': '引擎缺依赖',
    'rail.pending': '待写台本',

    'head.refresh': '刷新',
    'head.aspect': '画幅',
    'head.units': '{n} {unit}',
    'head.path': '工程目录',

    'tabs.flow': '流程',
    'tabs.script': '台本',
    'tabs.output': '产物',

    'flow.hint': '按步骤运行。每一步都会在当前工程里执行一条 vw 命令，日志实时显示在下面。',
    'flow.next': '下一步：{label}',
    'flow.allDone': '所有步骤都已完成',
    'flow.running': '正在运行：{label}',
    'flow.noEngine': '先装好引擎，再运行流水线',
    'flow.pending': '这个工程刚初始化，还没有台本。先写 script.json，再回来跑流程。',
    'flow.goScript': '去写台本',
    'flow.empty': '还没有运行记录',
    'flow.emptyHint': '点上面的任意一步，或直接点「运行下一步」。',
    'flow.log': '日志',
    'flow.cancel': '停止',
    'flow.copy': '复制日志',
    'flow.copied': '已复制',
    'flow.exit': '退出码 {code}',
    'flow.elapsed': '{s}s',
    'flow.truncated': '日志过长，只保留最近部分',
    'flow.status.ready': '待运行',
    'flow.status.done': '已完成',
    'flow.status.failed': '失败',
    'flow.status.running': '运行中',
    'flow.status.pending': '未开始',

    'step.check.label': '校验台本',
    'step.check.desc': '检查参数、素材和节奏',
    'step.build.label': '配音 + 编译',
    'step.build.desc': '逐拍配音，按真实时长编译时间线',
    'step.snap.label': '渲染落定帧',
    'step.snap.desc': '每拍落定帧拼成 contact.jpg',
    'step.see.label': '视觉审查',
    'step.see.desc': '逐拍审查画面，写 review.json',
    'step.render.label': '出片',
    'step.render.desc': '渲染 out/final.mp4',
    'step.cut.label': '校验 + 编译',
    'step.cut.desc': '校验 cut.json 并编译时间线',
    'step.talk.label': '校验 + 编译',
    'step.talk.desc': '校验 talk.json 并编译时间线',
    'step.demo.label': '校验 + 编译',
    'step.demo.desc': '校验 demo.json 并编译时间线',
    'step.transcript.label': '打印原话',
    'step.transcript.desc': '输出原话与镜头表',

    'script.save': '保存',
    'script.saved': '已保存',
    'script.dirty': '有未保存的改动',
    'script.invalid': 'JSON 有误：{message}',
    'script.parseError': '台本解析失败：{message}',
    'script.hint': '直接编辑台本，保存后用「流程」里的校验或编译检查。',
    'script.pending': '台本还没写：可以直接在这里写 script.json，或者让 Agent 用 video-make-master 技能写。',

    'output.none': '还没有产物',
    'output.noneHint': '先在「流程」里跑到「出片」。',
    'output.final': '成片',
    'output.draft': '草稿',
    'output.contact': '落定帧拼图',
    'output.review': '视觉审查',
    'output.timeline': '时间线',
    'output.files': '文件',
    'output.seconds': '{seconds}s · {fps}fps · {width}×{height}',
    'output.reviewSummary': '{total} 项，{failed} 项有问题',
    'output.reviewOk': '通过',
    'output.reviewFail': '有问题',
    'output.reviewError': '审查失败',
    'output.score': '{score} 分',
    'output.snapCount': 'snap/ 下 {n} 张',
    'output.size': '{n} KB',
    'output.time': '更新于 {time}',

    'settings.title': '设置',
    'settings.engine': '引擎目录',
    'settings.enginePh': '/绝对路径/到/video-make-master',
    'settings.engineHint': '留空自动探测：插件配置 → 界面设置 → 环境变量 → 托管目录 → PATH → 工作区。',
    'settings.roots': '扫描目录',
    'settings.rootsHint': 'DSH 工作区会自动扫描；这里可以再加几个专门放视频工程的目录。',
    'settings.rootPh': '/绝对路径/到/视频工程目录',
    'settings.addRoot': '添加',
    'settings.remove': '移除',
    'settings.save': '保存',
    'settings.saved': '已保存',
    'settings.close': '关闭',
    'settings.engineNow': '当前引擎',
    'settings.doctor': '环境体检',
    'settings.installDeps': '安装依赖',
    'settings.installLog': '安装日志',
    'flow.depsBanner': '引擎缺依赖（Remotion / React），先到设置里点「安装依赖」。',
    'preflight.title': '环境检查',
    'preflight.deps': 'Remotion 依赖',
    'preflight.depsOk': '已就绪',
    'preflight.depsMissing': '缺少 Remotion / React 依赖（必需，不能跳过）',
    'preflight.visual': '视觉模型（可选）',
    'preflight.visualOk': '已配置',
    'preflight.visualMissing': '未配置，annotate / see 用不了',
    'preflight.configure': '去配置',
    'preflight.skip': '跳过视觉审查',
    'preflight.skipped': '已跳过视觉审查',
    'preflight.unskip': '恢复',
    'session.open': '打开会话',
    'session.create': '新建会话',
    'session.kickoff': '在会话里让 Agent 写台本',
    'session.failed': '无法创建会话：{message}',
    'session.preparing': '正在准备会话…',
    'settings.model': '视觉模型（可选）',
    'settings.modelHint': '给 annotate / see 用的视觉模型；不配就跳过视觉审查。',
    'settings.modelBase': '接口地址',
    'settings.modelName': '模型',
    'settings.modelKey': 'API Key',
    'settings.modelKeyPh': '已配置（留空保持不变）',
    'settings.modelClear': '清除密钥',
    'settings.install': '安装引擎',
    'settings.installHint': '还没找到引擎？可以从 GitHub 克隆一份并自动装好依赖。',
    'settings.installing': '安装引擎需要一点时间…',
    'settings.source.config': '插件配置',
    'settings.source.settings': '界面设置',
    'settings.source.env': '环境变量',
    'settings.source.managed': '插件托管',
    'settings.source.path': 'PATH 里的 vw',
    'settings.source.workspace': '工作区里的 video-make-master',
    'settings.noEngine': '还没有找到 video-make-master 引擎',
    'settings.projectsDir': '生成位置',
    'settings.projectsDirHint': '新工程默认建在这个目录下；留空就用 DSH 自己的 video-projects 目录（$DSH_HOME/video-workbench/视频制作大师），不会写进代码仓。',
    'settings.projectsDirPh': '留空 = DSH 的固定文件夹「视频制作大师」',
    'settings.npmRegistry': 'npm 源（可选）',
    'settings.npmRegistryHint': '装引擎依赖时用。留空自动：公共源直接用，内网/私有源回退到 npmjs。',
    'settings.npmRegistryPh': 'https://registry.npmjs.org/',
    'settings.doctorLog': '体检日志',

    'install.title': '安装引擎',
    'install.body': '将从 GitHub 克隆 video-make-master 到插件数据目录，并执行 npm install 与素材下载（约几百 MB）。需要 git 和 npm。',
    'install.confirm': '开始安装',
    'install.cancel': '取消',

    'new.title': '新建工程',
    'new.source': '源文件',
    'new.sourcePh': '/绝对路径/到/文章.pdf',
    'new.dir': '工程目录',
    'new.dirPh': '/绝对路径/到/新工程',
    'new.hint': '会在工程目录里跑 vw init，抽取正文与配图。',
    'new.create': '创建',
    'new.cancel': '取消',
    'new.required': '源文件和工程目录都要填',
    'new.failed': '新建失败：{message}',
    'new.creating': '正在初始化…',
    'new.name': '工程名称',
    'new.namePh': '留空自动命名',
    'new.autoDir': '将创建在 {dir}',
    'new.base': '生成位置',
    'new.defaultHint': '默认放在 {base} 下，可以改。',

    'mode.explainer': '讲解',
    'mode.cut': '剪辑',
    'mode.talk': '评述',
    'mode.demo': '演示',
    'unit.beats': '拍',
    'unit.points': '要点',
    'unit.scenes': '场景',

    'misc.loading': '加载中…',
    'misc.noProject': '从左侧选一个工程',
    'misc.noProjectHint': '或者新建一个，或者在设置里添加扫描目录。',
    'misc.close': '关闭',
    'toast.copyFailed': '复制失败',

    'error.generic': '出错了：{message}',
    'error.offline': '连不上工作台服务',

  },
  en: {
    'app.title': 'Video Workbench',
    'app.subtitle': 'Turn articles, docs, talks and recordings into narrated videos',
    'app.sidebar': 'Video Workbench',

    'rail.projects': 'Projects',
    'rail.count': '{n}',
    'rail.new': 'New project',
    'rail.settings': 'Settings',
    'rail.empty.title': 'No video project yet',
    'rail.empty.hint': 'Add a directory to the scan roots, or start from a source file.',
    'rail.engine.ok': 'Engine {version}',
    'rail.engine.missing': 'No engine found',
    'rail.engine.deps': 'Engine deps missing',
    'rail.pending': 'Needs script',

    'head.refresh': 'Refresh',
    'head.aspect': 'Aspect',
    'head.units': '{n} {unit}',
    'head.path': 'Project directory',

    'tabs.flow': 'Flow',
    'tabs.script': 'Script',
    'tabs.output': 'Output',

    'flow.hint': 'Run the steps in order. Each step runs one vw command in this project; the log streams below.',
    'flow.next': 'Next: {label}',
    'flow.allDone': 'All steps are done',
    'flow.running': 'Running: {label}',
    'flow.noEngine': 'Install the engine first',
    'flow.pending': 'This project is freshly initialised and has no script yet. Write script.json, then run the flow.',
    'flow.goScript': 'Write the script',
    'flow.empty': 'No run yet',
    'flow.emptyHint': 'Click any step, or press "Next".',
    'flow.log': 'Log',
    'flow.cancel': 'Stop',
    'flow.copy': 'Copy log',
    'flow.copied': 'Copied',
    'flow.exit': 'exit code {code}',
    'flow.elapsed': '{s}s',
    'flow.truncated': 'Log is long; only the most recent part is kept',
    'flow.status.ready': 'Ready',
    'flow.status.done': 'Done',
    'flow.status.failed': 'Failed',
    'flow.status.running': 'Running',
    'flow.status.pending': 'Pending',

    'step.check.label': 'Validate script',
    'step.check.desc': 'Check parameters, assets and pacing',
    'step.build.label': 'Voice + compile',
    'step.build.desc': 'Per-beat TTS, compile the timeline from real audio',
    'step.snap.label': 'Render frames',
    'step.snap.desc': 'Settled frame per beat into contact.jpg',
    'step.see.label': 'Visual review',
    'step.see.desc': 'Review each frame, write review.json',
    'step.render.label': 'Render',
    'step.render.desc': 'Render out/final.mp4',
    'step.cut.label': 'Validate + compile',
    'step.cut.desc': 'Validate cut.json and compile the timeline',
    'step.talk.label': 'Validate + compile',
    'step.talk.desc': 'Validate talk.json and compile the timeline',
    'step.demo.label': 'Validate + compile',
    'step.demo.desc': 'Validate demo.json and compile the timeline',
    'step.transcript.label': 'Print transcript',
    'step.transcript.desc': 'Output quotes and the shot list',

    'script.save': 'Save',
    'script.saved': 'Saved',
    'script.dirty': 'Unsaved changes',
    'script.invalid': 'Invalid JSON: {message}',
    'script.parseError': 'Script could not be parsed: {message}',
    'script.hint': 'Edit the script directly; save, then use Validate or Compile under Flow.',
    'script.pending': 'No script yet: write script.json here, or let the agent write it with the video-make-master skill.',

    'output.none': 'No artifacts yet',
    'output.noneHint': 'Run the flow up to "Render" first.',
    'output.final': 'Final video',
    'output.draft': 'Draft',
    'output.contact': 'Settled-frame sheet',
    'output.review': 'Visual review',
    'output.timeline': 'Timeline',
    'output.files': 'Files',
    'output.seconds': '{seconds}s · {fps}fps · {width}×{height}',
    'output.reviewSummary': '{total} reviewed, {failed} with issues',
    'output.reviewOk': 'pass',
    'output.reviewFail': 'issues',
    'output.reviewError': 'review failed',
    'output.score': 'score {score}',
    'output.snapCount': '{n} frames in snap/',
    'output.size': '{n} KB',
    'output.time': 'updated {time}',

    'settings.title': 'Settings',
    'settings.engine': 'Engine directory',
    'settings.enginePh': '/absolute/path/to/video-make-master',
    'settings.engineHint': 'Leave empty to auto-detect: plugin config → UI setting → env → managed dir → PATH → workspace.',
    'settings.roots': 'Scan roots',
    'settings.rootsHint': 'DSH workspaces are scanned automatically; add extra directories here.',
    'settings.rootPh': '/absolute/path/to/video-projects',
    'settings.addRoot': 'Add',
    'settings.remove': 'Remove',
    'settings.save': 'Save',
    'settings.saved': 'Saved',
    'settings.close': 'Close',
    'settings.engineNow': 'Current engine',
    'settings.doctor': 'Check environment',
    'settings.installDeps': 'Install dependencies',
    'settings.installLog': 'Install log',
    'flow.depsBanner': 'Engine dependencies (Remotion / React) are missing — install them in Settings.',
    'preflight.title': 'Environment check',
    'preflight.deps': 'Remotion dependencies',
    'preflight.depsOk': 'Ready',
    'preflight.depsMissing': 'Remotion / React dependencies missing (required, cannot be skipped)',
    'preflight.visual': 'Vision model (optional)',
    'preflight.visualOk': 'Configured',
    'preflight.visualMissing': 'Not configured; annotate / see unavailable',
    'preflight.configure': 'Configure',
    'preflight.skip': 'Skip visual review',
    'preflight.skipped': 'Visual review skipped',
    'preflight.unskip': 'Enable',
    'session.open': 'Open session',
    'session.create': 'New session',
    'session.kickoff': 'Let the agent write the script in a session',
    'session.failed': 'Could not create a session: {message}',
    'session.preparing': 'Preparing session…',
    'settings.model': 'Vision model (optional)',
    'settings.modelHint': 'Vision model for annotate / see; leave empty to skip the visual review.',
    'settings.modelBase': 'API base URL',
    'settings.modelName': 'Model',
    'settings.modelKey': 'API Key',
    'settings.modelKeyPh': 'Configured (leave empty to keep)',
    'settings.modelClear': 'Clear key',
    'settings.install': 'Install engine',
    'settings.installHint': 'No engine yet? Clone one from GitHub with dependencies installed.',
    'settings.installing': 'Installing the engine takes a while…',
    'settings.source.config': 'plugin config',
    'settings.source.settings': 'UI setting',
    'settings.source.env': 'environment',
    'settings.source.managed': 'managed by plugin',
    'settings.source.path': 'vw on PATH',
    'settings.source.workspace': 'video-make-master in a workspace',
    'settings.noEngine': 'video-make-master engine not found',
    'settings.projectsDir': 'Projects location',
    'settings.projectsDirHint': 'New projects go under this directory; leave empty to use DSH\'s own video-projects folder ($DSH_HOME/video-workbench/视频制作大师), never your code repo.',
    'settings.projectsDirPh': 'empty = DSH fixed folder "视频制作大师"',
    'settings.npmRegistry': 'npm registry (optional)',
    'settings.npmRegistryHint': 'Used when installing engine dependencies. Empty = auto: public registries as-is, private/internal registries fall back to npmjs.',
    'settings.npmRegistryPh': 'https://registry.npmjs.org/',
    'settings.doctorLog': 'Check log',

    'install.title': 'Install engine',
    'install.body': 'Clones video-make-master from GitHub into the plugin data directory and runs npm install plus the asset download (a few hundred MB). Needs git and npm.',
    'install.confirm': 'Install',
    'install.cancel': 'Cancel',

    'new.title': 'New project',
    'new.source': 'Source file',
    'new.sourcePh': '/absolute/path/to/article.pdf',
    'new.dir': 'Project directory',
    'new.dirPh': '/absolute/path/to/new-project',
    'new.hint': 'Runs vw init in the project directory to extract text and images.',
    'new.create': 'Create',
    'new.cancel': 'Cancel',
    'new.required': 'Source file and project directory are required',
    'new.failed': 'Create failed: {message}',
    'new.creating': 'Initialising…',
    'new.name': 'Project name',
    'new.namePh': 'Leave empty to auto-name',
    'new.autoDir': 'Will be created at {dir}',
    'new.base': 'Projects location',
    'new.defaultHint': 'Defaults under {base}; you can change it.',

    'mode.explainer': 'Explainer',
    'mode.cut': 'Cut',
    'mode.talk': 'Commentary',
    'mode.demo': 'Demo',
    'unit.beats': 'beats',
    'unit.points': 'points',
    'unit.scenes': 'scenes',

    'misc.loading': 'Loading…',
    'misc.noProject': 'Pick a project on the left',
    'misc.noProjectHint': 'Or create one, or add a scan root in Settings.',
    'misc.close': 'Close',
    'toast.copyFailed': 'Copy failed',

    'error.generic': 'Something went wrong: {message}',
    'error.offline': 'Cannot reach the workbench service',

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

/* ===== 05-sessions.js ===== */
/* 每个视频工程 = DSH 工作区「视频制作大师」下的一个独立会话。
 * 这里用 DSH 客户端服务（workspaces / sessions / uiWorkspace）创建会话、改名、
 * 发一条开工提示词，并切到那个会话，让执行过程在对话里可见。 */

let vwCtx = null
let vwDefaultBase = ''

const VW_STORE_SESSIONS = 'vw:sessions'

/** 工程目录 → DSH 会话 id（存在浏览器的 localStorage 里）。 */
function vwSessionMap() {
  try {
    const parsed = JSON.parse(globalThis.localStorage?.getItem(VW_STORE_SESSIONS) || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function vwSaveSessionMap(map) {
  try {
    globalThis.localStorage?.setItem(VW_STORE_SESSIONS, JSON.stringify(map))
  } catch {
    /* 隐私模式下忽略 */
  }
}

function vwServices() {
  const get = (name) => (vwCtx && typeof vwCtx.get === 'function' ? vwCtx.get(name) : null)
  return { workspaces: get('workspaces'), sessions: get('sessions'), uiWorkspace: get('uiWorkspace') }
}

/** 为工程创建（或找到已有的）独立 DSH 会话：工作区是「视频制作大师」文件夹。 */
async function vwEnsureProjectSession({ dir, title, kickoff, open = true }) {
  const { workspaces, sessions, uiWorkspace } = vwServices()
  if (!workspaces || !sessions) throw new Error('DSH session services are unavailable')
  const map = vwSessionMap()
  let sid = map[dir]
  let byId = {}
  try {
    byId = sessions.list?.getSnapshot?.()?.byId || {}
  } catch {
    byId = {}
  }
  if (!sid || !byId[sid]) {
    const base = vwDefaultBase || dir.replace(/\/[^/]+\/?$/, '')
    const ws = await workspaces.create({ path: base })
    sid = await sessions.create({ workspaceId: ws.workspaceId })
    map[dir] = sid
    vwSaveSessionMap(map)
  }
  let face = null
  let ref = null
  try {
    if (typeof sessions.retain === 'function') {
      ref = sessions.retain(sid, { source: 'video-workbench' })
      try {
        await ref.ready
      } catch {
        /* 打开失败也要继续尝试 */
      }
    }
    const actx = sessions.scope?.(sid)
    face = actx && sessions.sessionOf ? sessions.sessionOf(actx) : null
    if (face?.rename) {
      try {
        await face.rename(String(title || '视频工程').slice(0, 80))
      } catch {
        /* 改名失败不影响使用 */
      }
    }
    if (kickoff && face?.prompt) {
      const r = await face.prompt([{ type: 'text', text: kickoff }], 'queue')
      if (r && r.ok === false) throw new Error(r.error?.message || 'prompt rejected')
    }
  } finally {
    try {
      ref?.release?.()
    } catch {
      /* ignore */
    }
  }
  if (open && uiWorkspace?.openSession) {
    try {
      uiWorkspace.openSession(sid)
    } catch {
      /* 打不开会话不影响创建 */
    }
  }
  return sid
}

/** 让 Agent 在会话里开始该工程的提示词。 */
function vwKickoffPrompt(dir, title) {
  return [
    `使用 video-make-master 技能，为视频工程「${title || dir.split('/').pop()}」完成制作。`,
    `工程目录：${dir}`,
    '这个工程刚由视频工作台初始化（source.txt 与 assets.json 已就绪），台本还没写。',
    '请按技能流程：读 source.txt → 写 keyinfo.md 与 script.json → 运行 vw check / build / snap / render，直到 out/final.mp4 生成；每一步简要说明结果。',
  ].join('\n')
}

/** 已有会话时，让 Agent 接着把没做完的步骤跑完。 */
function vwKickoffContinuePrompt(dir, title) {
  return [
    `继续用 video-make-master 技能推进视频工程「${title || dir.split('/').pop()}」。`,
    `工程目录：${dir}`,
    '先看一下工程里已有的文件（script.json / timeline.json / contact.jpg / review.json / out/final.mp4），把还没完成的步骤按技能流程跑完；每一步简要说明结果。',
  ].join('\n')
}

/* ===== 10-api.js ===== */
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
  if (step.probe === 'review') return !!detail?.reviewMtime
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
    if (running) states.push('running')
    else if (done) states.push('done')
    else if (last && last.code !== 0) states.push('failed')
    else if (!nextFound) {
      states.push('ready')
      nextFound = true
    } else states.push('pending')
  }
  return states
}

/* ===== 20-ui.js ===== */
/* 基础 UI 片段：按钮、图标、徽标、输入框、弹层、侧栏图标。 */

/** 线性图标（stroke currentColor）。 */
const VW_ICON_PATHS = {
  refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M9 6l6 6-6 6',
  play: 'M8 5l11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.3.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.5 2.5a7 7 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.3-.9a7 7 0 0 0 2.1 1.2L10 21h4l.5-2.5a7 7 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  folder: 'M3 7h6l2 2h10v10H3z',
  terminal: 'M5 8l4 4-4 4M12 16h7',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
}

function Icon({ name, size }) {
  const px = size || 16
  const d = VW_ICON_PATHS[name]
  if (!d) return null
  const filled = name === 'play' || name === 'stop'
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: filled ? 'currentColor' : 'none',
      stroke: filled ? 'none' : 'currentColor',
      strokeWidth: 1.7,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      style: { display: 'block', flex: 'none' },
    },
    h('path', { d }),
  )
}

function Btn({ children, onClick, variant, disabled, title, size }) {
  const classes = ['vw-btn']
  if (variant) classes.push('is-' + variant)
  if (size === 'sm') classes.push('is-sm')
  return h('button', { type: 'button', className: classes.join(' '), onClick, disabled, title }, children)
}

function IconBtn({ icon, title, onClick, disabled, active }) {
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-iconbtn' + (active ? ' is-active' : ''),
      title,
      'aria-label': title,
      onClick,
      disabled,
    },
    h(Icon, { name: icon, size: 16 }),
  )
}

function Badge({ children, tone }) {
  return h('span', { className: 'vw-badge' + (tone ? ' is-' + tone : '') }, children)
}

function Spinner() {
  return h('i', { className: 'vw-spinner' })
}

function Input({ value, onChange, placeholder, type, onEnter }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder,
    onChange: (event) => onChange(event.target.value),
    onKeyDown: (event) => {
      if (event.key === 'Enter' && onEnter) onEnter()
    },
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

function Modal({ title, children, onClose, width }) {
  return h(
    'div',
    {
      className: 'vw-overlay',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'div',
      { className: 'vw-modal', style: width ? { width } : undefined, role: 'dialog', 'aria-label': title },
      h(
        'div',
        { className: 'vw-modal-head' },
        h('h2', { className: 'vw-modal-title' }, title),
        h(IconBtn, { icon: 'close', title: T('misc.close'), onClick: onClose }),
      ),
      h('div', { className: 'vw-modal-body' }, children),
    ),
  )
}

/** 侧栏图标：胶片框 + 播放三角（沿用掬月纸风的蓝与暖黄）。 */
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
    h('rect', { x: 4.5, y: 7.5, width: 27, height: 21, rx: 5, fill: '#176EA5' }),
    h('path', { d: 'M15.4 13.2 L24.2 18 L15.4 22.8 Z', fill: '#F5F3E9' }),
    h('rect', { x: 7.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
    h('rect', { x: 16, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
    h('rect', { x: 24.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
  )
}

/** 品牌山月标：工作台左上角与空状态共用。 */
function BrandMark({ size }) {
  const px = size || 28
  return h(
    'svg',
    { width: px, height: px, viewBox: '0 0 32 32', 'aria-hidden': true, style: { display: 'block' } },
    h('circle', { cx: 22, cy: 10, r: 6, fill: '#E3EFF4' }),
    h('path', { d: 'M3 27 L12 13 L18 21 L22 16 L29 27 Z', fill: '#176EA5' }),
    h('path', { d: 'M3 27 H29', stroke: '#D6DCD6', strokeWidth: 1.2 }),
  )
}

/* ===== 30-list.js ===== */
/* 左侧栏：品牌 + 引擎状态 + 工程列表 + 底部操作。 */

function ProjectRow({ project, active, onSelect }) {
  const unit = T(VW_UNIT_KEY[project.mode] || 'unit.beats')
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-proj' + (active ? ' is-active' : ''),
      onClick: () => onSelect(project.dir),
      title: project.dir,
    },
    h(
      'span',
      { className: 'vw-thumb' },
      project.contactMtime
        ? h('img', { src: vwFileUrl(project.dir, 'contact.jpg', project.contactMtime), alt: '' })
        : h(Icon, { name: 'film', size: 16 }),
    ),
    h(
      'span',
      { className: 'vw-proj-main' },
      h(
        'span',
        { className: 'vw-proj-title' },
        project.title || project.name,
      ),
      h(
        'span',
        { className: 'vw-proj-meta' },
        h('span', { className: 'vw-proj-mode' }, T(VW_MODE_KEY[project.mode] || project.mode)),
        h('span', { className: 'vw-proj-sep' }, '·'),
        h(
          'span',
          null,
          project.pending ? T('rail.pending') : T('head.units', { n: project.count, unit }),
        ),
        project.final ? h('span', { className: 'vw-proj-final', title: T('output.final') }, h(Icon, { name: 'check', size: 11 })) : null,
        project.scriptError ? h('span', { className: 'vw-proj-err', title: project.scriptError }, '!') : null,
      ),
    ),
  )
}

function ProjectList({ state, selectedDir, onSelect, onNew, onSettings }) {
  const projects = state?.projects ?? []
  const engine = state?.engine
  return h(
    'aside',
    { className: 'vw-rail' },
    h(
      'div',
      { className: 'vw-rail-head' },
      h(
        'div',
        { className: 'vw-brand' },
        h('span', { className: 'vw-brand-mark' }, h(BrandMark, { size: 28 })),
        h(
          'div',
          { className: 'vw-brand-text' },
          h('h1', { className: 'vw-brand-title' }, T('app.title')),
          h('p', { className: 'vw-brand-sub' }, T('app.subtitle')),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'vw-engine' + (engine?.ok ? (engine.deps ? '' : ' is-warn') : ' is-error'),
          onClick: onSettings,
          title: engine?.ok ? engine.dir : (engine?.tried || []).map((item) => item.path).join('\n'),
        },
        h('i', { className: 'vw-dot' }),
        h(
          'span',
          { className: 'vw-engine-text' },
          engine?.ok
            ? `${T('rail.engine.ok', { version: engine.version || '?' })}${engine.deps ? '' : ' · ' + T('rail.engine.deps')}`
            : T('rail.engine.missing'),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-rail-section' },
      h('span', { className: 'vw-rail-label' }, T('rail.projects')),
      h('span', { className: 'vw-rail-count' }, T('rail.count', { n: projects.length })),
    ),
    h(
      'div',
      { className: 'vw-proj-list' },
      projects.length
        ? projects.map((project) =>
            h(ProjectRow, {
              key: project.dir,
              project,
              active: project.dir === selectedDir,
              onSelect,
            }),
          )
        : h(
            'div',
            { className: 'vw-rail-empty' },
            h(Icon, { name: 'film', size: 22 }),
            h('p', { className: 'vw-rail-empty-title' }, T('rail.empty.title')),
            h('p', { className: 'vw-rail-empty-hint' }, T('rail.empty.hint')),
          ),
    ),
    h(
      'div',
      { className: 'vw-rail-foot' },
      h(
        Btn,
        { variant: 'primary', onClick: onNew, title: T('rail.new') },
        h(Icon, { name: 'plus', size: 14 }),
        h('span', null, T('rail.new')),
      ),
      h(IconBtn, { icon: 'settings', title: T('rail.settings'), onClick: onSettings }),
    ),
  )
}

/* ===== 40-detail.js ===== */
/* 工程详情：流程（步骤 + 日志）、台本编辑、产物预览。 */

function ScriptTab({ detail, onSave }) {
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
      h('span', { className: 'vw-file' }, h(Icon, { name: 'terminal', size: 14 }), detail.scriptFile),
      problem
        ? h('span', { className: 'vw-alert' }, problem)
        : dirty
          ? h('span', { className: 'vw-dirty' }, T('script.dirty'))
          : h(
              'span',
              { className: detail.pending ? 'vw-dirty' : 'vw-hint' },
              detail.pending ? T('script.pending') : T('script.hint'),
            ),
      h(
        Btn,
        { variant: 'primary', onClick: save, disabled: !dirty || !!problem || saving, size: 'sm' },
        saving ? '…' : T('script.save'),
      ),
    ),
    h('textarea', {
      className: 'vw-editor',
      value: text,
      spellCheck: false,
      placeholder: detail.pending ? T('script.pending') : '',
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

function jobStatusText(job) {
  if (job.status === 'running') return T('flow.status.running')
  if (job.status === 'done') return T('flow.status.done')
  if (job.status === 'failed') return T('flow.status.failed')
  return T('flow.status.pending')
}

function StepCard({ step, index, state, disabled, onClick }) {
  const label = T(step.label)
  const desc = T(step.desc)
  const statusIcon =
    state === 'running' ? h(Spinner) : state === 'done' ? h(Icon, { name: 'check', size: 15 }) : null
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-step is-' + state,
      onClick,
      disabled,
      title: desc,
    },
    h(
      'span',
      { className: 'vw-step-top' },
      h('span', { className: 'vw-step-idx' }, String(index + 1)),
      h('span', { className: 'vw-step-label' }, label),
      h('span', { className: 'vw-step-state' }, statusIcon),
    ),
    h('span', { className: 'vw-step-desc' }, desc),
    h('span', { className: 'vw-step-foot' }, T('flow.status.' + state)),
  )
}

function FlowTab({
  detail,
  state,
  job,
  results,
  onRun,
  onCancel,
  onCopyLog,
  copied,
  onGoScript,
  modelAvailable,
  skipSee,
  onSkipSee,
  onInstallDeps,
  onOpenSettings,
  sessionBusy,
  onKickoffSession,
}) {
  const steps = vwStepsFor(detail, modelAvailable)
  const states = vwStepStates(detail, results, job?.projectDir === detail.dir ? job : null, modelAvailable)
  const running = job?.status === 'running' && job.projectDir === detail.dir
  const engine = state?.engine
  const depsOk = engine?.deps !== false
  const modelOk = engine?.model !== false
  const installing = job?.cmd === 'engine' && job?.status === 'running'
  const nextIndex = states.findIndex((state) => state === 'ready')
  const logRef = useRef(null)

  useEffect(() => {
    const node = logRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [job?.log])

  const runStep = (index) => {
    const step = steps[index]
    if (step) onRun(step.cmd, ['.'])
  }

  return h(
    'div',
    { className: 'vw-flow' },
    engine?.ok && (!depsOk || !modelOk)
      ? h(
          'div',
          { className: 'vw-preflight' },
          h('div', { className: 'vw-preflight-title' }, T('preflight.title')),
          h(
            'div',
            { className: 'vw-preflight-row' },
            h('span', { className: 'vw-preflight-name' }, T('preflight.deps')),
            depsOk
              ? h('span', { className: 'vw-ok' }, h(Icon, { name: 'check', size: 13 }), T('preflight.depsOk'))
              : h('span', { className: 'vw-warn' }, T('preflight.depsMissing')),
            !depsOk
              ? h(
                  Btn,
                  { variant: 'primary', size: 'sm', onClick: onInstallDeps, disabled: installing || job?.status === 'running' },
                  T('preflight.installDeps'),
                )
              : null,
          ),
          h(
            'div',
            { className: 'vw-preflight-row' },
            h('span', { className: 'vw-preflight-name' }, T('preflight.visual')),
            modelOk
              ? h('span', { className: 'vw-ok' }, h(Icon, { name: 'check', size: 13 }), T('preflight.visualOk'))
              : skipSee
                ? h(
                    'span',
                    { className: 'vw-preflight-skipped' },
                    T('preflight.skipped'),
                    h(Btn, { size: 'sm', onClick: () => onSkipSee(false) }, T('preflight.unskip')),
                  )
                : h(
                    'span',
                    { className: 'vw-warn vw-preflight-actions' },
                    T('preflight.visualMissing'),
                    h(Btn, { size: 'sm', onClick: onOpenSettings }, T('preflight.configure')),
                    h(Btn, { size: 'sm', onClick: () => onSkipSee(true) }, T('preflight.skip')),
                  ),
          ),
        )
      : null,
    detail.pending
      ? h(
          'div',
          { className: 'vw-pending' },
          h(Icon, { name: 'spark', size: 16 }),
          h('span', { className: 'vw-pending-text' }, T('flow.pending')),
          h(Btn, { variant: 'primary', size: 'sm', onClick: onGoScript }, T('flow.goScript')),
          h(Btn, { size: 'sm', onClick: onKickoffSession, disabled: sessionBusy }, T('session.kickoff')),
        )
      : null,
    h('p', { className: 'vw-flow-hint' }, T('flow.hint')),
    h(
      'div',
      { className: 'vw-steps' },
      steps.map((step, index) =>
        h(StepCard, {
          key: step.cmd + ':' + index,
          step,
          index,
          state: states[index] || 'pending',
          disabled: running || !depsOk,
          onClick: () => runStep(index),
        }),
      ),
    ),
    h(
      'div',
      { className: 'vw-flow-actions' },
      running
        ? h(
            'button',
            { type: 'button', className: 'vw-next is-running', disabled: true },
            h(Spinner),
            h('span', null, T('flow.running', { label: T(steps[states.indexOf('running')]?.label || '') })),
          )
        : nextIndex >= 0
          ? h(
              'button',
              { type: 'button', className: 'vw-next', onClick: () => runStep(nextIndex), disabled: !depsOk },
              h(Icon, { name: 'play', size: 13 }),
              h('span', null, T('flow.next', { label: T(steps[nextIndex].label) })),
            )
          : h(
              'span',
              { className: 'vw-all-done' },
              h(Icon, { name: 'check', size: 15 }),
              h('span', null, T('flow.allDone')),
            ),
    ),
    h(
      'div',
      { className: 'vw-logcard' },
      h(
        'div',
        { className: 'vw-logcard-head' },
        h('span', { className: 'vw-logcard-title' }, T('flow.log')),
        job
          ? h(
              'span',
              { className: 'vw-logjob' },
              h('code', null, job.title),
              h(Badge, { tone: jobTone(job) }, jobStatusText(job)),
              h('span', { className: 'vw-hint' }, T('flow.elapsed', { s: vwElapsed(job) })),
              job.status === 'failed' ? h('span', { className: 'vw-hint' }, T('flow.exit', { code: job.code ?? '?' })) : null,
            )
          : null,
        job?.log
          ? h(
              Btn,
              { size: 'sm', onClick: onCopyLog, title: T('flow.copy') },
              h(Icon, { name: 'copy', size: 12 }),
              h('span', null, copied ? T('flow.copied') : T('flow.copy')),
            )
          : null,
        job?.status === 'running'
          ? h(
              Btn,
              { size: 'sm', variant: 'danger', onClick: onCancel },
              h(Icon, { name: 'stop', size: 12 }),
              h('span', null, T('flow.cancel')),
            )
          : null,
      ),
      job
        ? h('pre', { className: 'vw-log', ref: logRef }, job.log || '')
        : h(
            'div',
            { className: 'vw-log-empty' },
            h('p', { className: 'vw-log-empty-title' }, T('flow.empty')),
            h('p', { className: 'vw-hint' }, T('flow.emptyHint')),
          ),
      job?.truncated ? h('p', { className: 'vw-log-truncated' }, T('flow.truncated')) : null,
    ),
  )
}

function OutputTab({ detail }) {
  const dir = detail.dir
  const timeline = detail.timeline
  const review = detail.review
  const hasMedia = detail.final || detail.draft || detail.contactMtime || timeline || review

  if (!hasMedia) {
    return h(
      'div',
      { className: 'vw-output-empty' },
      h(Icon, { name: 'image', size: 26 }),
      h('p', { className: 'vw-output-empty-title' }, T('output.none')),
      h('p', { className: 'vw-hint' }, T('output.noneHint')),
    )
  }

  return h(
    'div',
    { className: 'vw-output' },
    detail.final
      ? h(
          'section',
          { className: 'vw-card' },
          h(
            'div',
            { className: 'vw-card-head' },
            h('h3', null, T('output.final')),
            h('span', { className: 'vw-hint' }, vwFormatBytes(detail.final.bytes)),
          ),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/final.mp4', detail.final.mtime) }),
        )
      : null,
    detail.draft
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.draft')), h('span', { className: 'vw-hint' }, vwFormatBytes(detail.draft.bytes))),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/draft.mp4', detail.draft.mtime) }),
        )
      : null,
    detail.contactMtime
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.contact'))),
          h('img', {
            className: 'vw-image',
            src: vwFileUrl(dir, 'contact.jpg', detail.contactMtime),
            alt: T('output.contact'),
          }),
        )
      : null,
    timeline
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.timeline'))),
          h(
            'p',
            { className: 'vw-hint' },
            T('output.seconds', {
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
          detail.snapCount ? h('p', { className: 'vw-hint' }, T('output.snapCount', { n: detail.snapCount })) : null,
        )
      : null,
    review
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.review')), h('span', { className: 'vw-hint' }, T('output.reviewSummary', { total: review.total, failed: review.failed }))),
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
                    item.ok === true ? T('output.reviewOk') : item.ok === false ? T('output.reviewFail') : T('output.reviewError'),
                  ),
                  item.score !== null ? h('span', { className: 'vw-hint' }, T('output.score', { score: item.score })) : null,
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
      h('div', { className: 'vw-card-head' }, h('h3', null, T('output.files'))),
      h(
        'ul',
        { className: 'vw-files' },
        (detail.files || []).map((file) =>
          h(
            'li',
            { key: file.name },
            h('span', { className: 'vw-file-name' }, file.name),
            h('span', { className: 'vw-hint' }, `${vwFormatBytes(file.bytes)} · ${vwFormatTime(file.mtime)}`),
          ),
        ),
      ),
    ),
  )
}

function ProjectDetail({
  detail,
  state,
  tab,
  setTab,
  job,
  results,
  onRun,
  onCancel,
  onSave,
  onRefresh,
  onCopyLog,
  copied,
  skipSee,
  onSkipSee,
  onInstallDeps,
  onOpenSettings,
  hasSession,
  sessionBusy,
  onOpenSession,
  onKickoffSession,
  onFreshSession,
}) {
  const projectJob = job && job.projectDir === detail.dir ? job : null
  const modelAvailable = state?.engine?.model !== false
  const unit = T(VW_UNIT_KEY[detail.mode] || 'unit.beats')
  return h(
    'div',
    { className: 'vw-detail' },
    h(
      'div',
      { className: 'vw-head' },
      h(
        'div',
        { className: 'vw-head-main' },
        h('h2', { className: 'vw-title' }, detail.title || detail.name),
        h(
          'div',
          { className: 'vw-chips' },
          h(Badge, { tone: detail.mode }, T(VW_MODE_KEY[detail.mode] || detail.mode)),
          detail.aspect ? h(Badge, null, detail.aspect) : null,
          detail.count ? h(Badge, null, T('head.units', { n: detail.count, unit })) : null,
        ),
        h('div', { className: 'vw-path', title: detail.dir }, detail.dir),
      ),
      h(
        'div',
        { className: 'vw-head-actions' },
        hasSession
          ? h(Btn, { size: 'sm', onClick: onOpenSession, disabled: sessionBusy }, h(Icon, { name: 'terminal', size: 13 }), h('span', null, T('session.open')))
          : h(Btn, { size: 'sm', onClick: onKickoffSession, disabled: sessionBusy }, h(Icon, { name: 'terminal', size: 13 }), h('span', null, T('session.create'))),
        h(IconBtn, { icon: 'refresh', title: T('head.refresh'), onClick: onRefresh }),
      ),
    ),
    !state?.engine?.ok
      ? h(
          'div',
          { className: 'vw-banner' },
          h(Icon, { name: 'spark', size: 16 }),
          h('span', null, T('settings.noEngine')),
        )
      : state.engine.deps === false
        ? h(
            'div',
            { className: 'vw-banner' },
            h(Icon, { name: 'spark', size: 16 }),
            h('span', null, T('flow.depsBanner')),
          )
        : null,
    h(
      'div',
      { className: 'vw-tabs', role: 'tablist' },
      ['flow', 'script', 'output'].map((id) =>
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
          T('tabs.' + id),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-body' },
      tab === 'flow'
        ? h(FlowTab, {
            detail,
            job: projectJob,
            results,
            onRun,
            onCancel,
            onCopyLog,
            copied,
            onGoScript: () => setTab('script'),
            modelAvailable,
            skipSee,
            onSkipSee,
            onInstallDeps,
            onOpenSettings,
            sessionBusy,
            onKickoffSession,
            state,
          })
        : tab === 'script'
          ? h(ScriptTab, { detail, onSave })
          : h(OutputTab, { detail }),
    ),
  )
}

/* ===== 50-panels.js ===== */
/* 弹层：设置（引擎 / 扫描目录 / 环境体检 / 安装引擎）与新建工程。 */

function SettingsPanel({ state, onSave, onClose, onDoctor, onInstall, onInstallDeps, job }) {
  const [engine, setEngine] = useState(state?.settings?.engine || '')
  const [projectsDir, setProjectsDir] = useState(state?.settings?.projectsDir || '')
  const [npmRegistry, setNpmRegistry] = useState(state?.settings?.npmRegistry || '')
  const savedModel = state?.settings?.model || {}
  const [modelBase, setModelBase] = useState(savedModel.baseURL || '')
  const [modelName, setModelName] = useState(savedModel.visionModel || '')
  const [modelKey, setModelKey] = useState('')
  const [clearKey, setClearKey] = useState(false)
  const [roots, setRoots] = useState(state?.settings?.roots || [])
  const [rootInput, setRootInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmInstall, setConfirmInstall] = useState(false)
  const current = state?.engine
  const doctor = job && job.cmd === 'doctor' ? job : null
  const engineJob = job && job.cmd === 'engine' ? job : null
  const running = job?.status === 'running'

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
      await onSave({ engine, roots, projectsDir, npmRegistry, model: { baseURL: modelBase, visionModel: modelName, apiKey: modelKey, clearKey } })
      setMessage(T('settings.saved'))
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return h(
    Modal,
    { title: T('settings.title'), onClose, width: '560px' },
    h(
      'div',
      { className: 'vw-setting' },
      h('span', { className: 'vw-setting-label' }, T('settings.engineNow')),
      h(
        'div',
        { className: 'vw-enginecard' + (current?.ok ? (current.deps ? '' : ' is-warn') : ' is-error') },
        h('i', { className: 'vw-dot' }),
        h(
          'div',
          { className: 'vw-enginecard-text' },
          current?.ok
            ? h('strong', null, `${T('rail.engine.ok', { version: current.version || '?' })} · ${T('settings.source.' + current.source)}`)
            : h('strong', null, T('settings.noEngine')),
          h('span', { className: 'vw-enginecard-path', title: current?.dir || '' }, current?.dir || (current?.tried || []).map((item) => item.path).join('  ·  ')),
        ),
      ),
    ),
    h(
      Field,
      { label: T('settings.engine'), hint: T('settings.engineHint') },
      h(Input, { value: engine, onChange: setEngine, placeholder: T('settings.enginePh') }),
    ),
    h(
      Field,
      { label: T('settings.projectsDir'), hint: T('settings.projectsDirHint') },
      h(Input, { value: projectsDir, onChange: setProjectsDir, placeholder: state?.defaultBase || T('settings.projectsDirPh') }),
    ),
    h(
      Field,
      { label: T('settings.npmRegistry'), hint: T('settings.npmRegistryHint') },
      h(Input, { value: npmRegistry, onChange: setNpmRegistry, placeholder: T('settings.npmRegistryPh') }),
    ),
    h(
      Field,
      { label: T('settings.model'), hint: T('settings.modelHint') },
      h(Input, { value: modelBase, onChange: setModelBase, placeholder: 'https://api.openai.com/v1' }),
    ),
    h('div', { className: 'vw-row vw-row-2' },
      h('span', { className: 'vw-field-label' }, T('settings.modelName')),
      h(Input, { value: modelName, onChange: setModelName, placeholder: 'gpt-4o-mini' }),
    ),
    h('div', { className: 'vw-row vw-row-2' },
      h('span', { className: 'vw-field-label' }, T('settings.modelKey')),
      h(Input, { value: modelKey, onChange: setModelKey, placeholder: savedModel.hasKey ? T('settings.modelKeyPh') : 'sk-…', type: 'password' }),
    ),
    savedModel.hasKey
      ? h('label', { className: 'vw-check' },
          h('input', { type: 'checkbox', checked: clearKey, onChange: (event) => setClearKey(event.target.checked) }),
          h('span', null, T('settings.modelClear')),
        )
      : null,
    h(
      Field,
      { label: T('settings.roots'), hint: T('settings.rootsHint') },
      h(
        'div',
        { className: 'vw-root-list' },
        roots.length
          ? roots.map((root) =>
              h(
                'div',
                { key: root, className: 'vw-root-row' },
                h('span', { className: 'vw-root-path', title: root }, root),
                h(IconBtn, { icon: 'trash', title: T('settings.remove'), onClick: () => removeRoot(root) }),
              ),
            )
          : null,
      ),
      h(
        'div',
        { className: 'vw-row' },
        h(Input, { value: rootInput, onChange: setRootInput, placeholder: T('settings.rootPh'), onEnter: addRoot }),
        h(Btn, { onClick: addRoot }, T('settings.addRoot')),
      ),
    ),
    h(
      'div',
      { className: 'vw-row vw-setting-actions' },
      h(Btn, { variant: 'primary', onClick: save, disabled: busy }, T('settings.save')),
      h(Btn, { onClick: onDoctor, disabled: !current?.ok || running }, T('settings.doctor')),
      current?.ok && !current.deps
        ? h(Btn, { variant: 'primary', onClick: onInstallDeps, disabled: running }, T('settings.installDeps'))
        : null,
      !current?.ok && !confirmInstall
        ? h(Btn, { onClick: () => setConfirmInstall(true), disabled: running }, T('settings.install'))
        : null,
      message ? h('span', { className: 'vw-hint' }, message) : null,
    ),
    confirmInstall
      ? h(
          'div',
          { className: 'vw-install' },
          h('p', null, T('install.body')),
          h(
            'div',
            { className: 'vw-row' },
            h(Btn, { variant: 'primary', onClick: () => { setConfirmInstall(false); onInstall() } }, T('install.confirm')),
            h(Btn, { onClick: () => setConfirmInstall(false) }, T('install.cancel')),
          ),
        )
      : null,
    !current?.ok && !confirmInstall ? h('p', { className: 'vw-hint' }, T('settings.installHint')) : null,
    running && job?.title === 'install engine' ? h('p', { className: 'vw-hint' }, T('settings.installing')) : null,
    doctor
      ? h(
          'div',
          { className: 'vw-doctor' },
          h(
            'div',
            { className: 'vw-doctor-head' },
            h('span', { className: 'vw-setting-label' }, T('settings.doctorLog')),
            h(Badge, { tone: doctor.status === 'done' ? 'ok' : doctor.status === 'failed' ? 'error' : 'idle' }, jobStatusText(doctor)),
          ),
          h('pre', { className: 'vw-log vw-log-sm' }, doctor.log || ''),
        )
      : null,
    engineJob
      ? h(
          'div',
          { className: 'vw-doctor' },
          h(
            'div',
            { className: 'vw-doctor-head' },
            h('span', { className: 'vw-setting-label' }, T('settings.installLog')),
            h(Badge, { tone: engineJob.status === 'done' ? 'ok' : engineJob.status === 'failed' ? 'error' : 'idle' }, jobStatusText(engineJob)),
          ),
          h('pre', { className: 'vw-log vw-log-sm' }, engineJob.log || ''),
        )
      : null,
  )
}

function vwSlug(text) {
  // 只取路径的最后一段作为工程名
  const base = String(text || '').trim().split(/[\\/]/).filter(Boolean).pop() || ''
  return base
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 40)
}

function vwTimestamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`
}

function NewProjectPanel({ base, onCreate, onClose, job }) {
  const [source, setSource] = useState('')
  const [name, setName] = useState('')
  const [dir, setDir] = useState('')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const creating = job?.cmd === 'init' && job.status === 'running'
  const safeBase = String(base || '').replace(/\/+$/, '')
  const autoName = vwSlug(name) || vwSlug(source) || `video-${vwTimestamp()}`
  const target = touched && dir.trim() ? dir.trim() : `${safeBase}/${autoName}`

  const create = async () => {
    if (!source.trim() || !target) {
      setMessage(T('new.required'))
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await onCreate(source.trim(), target)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return h(
    Modal,
    { title: T('new.title'), onClose, width: '520px' },
    h(
      Field,
      { label: T('new.source') },
      h(Input, { value: source, onChange: setSource, placeholder: T('new.sourcePh') }),
    ),
    h(
      Field,
      { label: T('new.name'), hint: T('new.hint') },
      h(Input, { value: name, onChange: setName, placeholder: autoName }),
    ),
    h(
      Field,
      { label: T('new.base'), hint: T('new.defaultHint', { base: safeBase || '—' }) },
      h(Input, {
        value: target,
        onChange: (value) => {
          setTouched(true)
          setDir(value)
        },
        placeholder: `${safeBase}/…`,
      }),
    ),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: create, disabled: busy || creating }, creating ? T('new.creating') : T('new.create')),
      h(Btn, { onClick: onClose }, T('new.cancel')),
      message ? h('span', { className: 'vw-alert' }, message) : null,
    ),
    h('p', { className: 'vw-hint' }, T('new.autoDir', { dir: target })),
  )
}

/* ===== 90-app.js ===== */
/* 根组件：侧栏 + 主区 + 弹层；以及客户端插件注册（主面板、侧栏图标）。 */

let vwLocaleSvc = null

const VW_STORE_SELECTED = 'vw:selectedDir'
const VW_STORE_TAB = 'vw:tab'
const VW_STORE_SKIP_SEE = 'vw:skipSee'

function vwLocalGet(key, fallback) {
  try {
    return globalThis.localStorage?.getItem(key) || fallback
  } catch {
    return fallback
  }
}

/** 日志里最后一条有意义的行（给失败提示用）。 */
function vwLastLogLine(log) {
  const lines = String(log || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('at ') && !line.startsWith('^'))
  return lines[lines.length - 1] || ''
}

function vwLocalSet(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value)
  } catch {
    /* 隐私模式下忽略 */
  }
}

function EmptyState({ onNew }) {
  return h(
    'div',
    { className: 'vw-empty' },
    h(BrandMark, { size: 44 }),
    h('p', { className: 'vw-empty-title' }, T('misc.noProject')),
    h('p', { className: 'vw-hint' }, T('misc.noProjectHint')),
    onNew
      ? h(Btn, { variant: 'primary', onClick: onNew }, h(Icon, { name: 'plus', size: 14 }), h('span', null, T('rail.new')))
      : null,
  )
}

function Workbench() {
  useLocaleTick(vwLocaleSvc)
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [selectedDir, setSelectedDir] = useState(() => vwLocalGet(VW_STORE_SELECTED, ''))
  const [detail, setDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [tab, setTab] = useState(() => vwLocalGet(VW_STORE_TAB, 'flow'))
  const [skipSee, setSkipSee] = useState(() => vwLocalGet(VW_STORE_SKIP_SEE, '0') === '1')
  const [job, setJob] = useState(null)
  const [panel, setPanel] = useState(null)
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)
  const [sessionBusy, setSessionBusy] = useState(false)
  const [, setSessionTick] = useState(0)

  const loadState = useCallback(async () => {
    try {
      const data = await vwApi('state')
      vwDefaultBase = data.defaultBase || vwDefaultBase
      setState(data)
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

  // 自动选第一个工程；选中的工程消失时回退。
  useEffect(() => {
    const projects = state?.projects || []
    if (!projects.length) return
    if (selectedDir && projects.some((project) => project.dir === selectedDir)) return
    setSelectedDir(projects[0].dir)
  }, [state, selectedDir])

  useEffect(() => {
    if (selectedDir) vwLocalSet(VW_STORE_SELECTED, selectedDir)
  }, [selectedDir])

  useEffect(() => {
    vwLocalSet(VW_STORE_TAB, tab)
  }, [tab])

  useEffect(() => {
    vwLocalSet(VW_STORE_SKIP_SEE, skipSee ? '1' : '0')
  }, [skipSee])

  const jobId = job?.id || ''
  const running = job?.status === 'running'

  // 任务运行期间轮询日志；结束后刷新工程列表与详情。
  useEffect(() => {
    if (!jobId || !running) return undefined
    let stopped = false
    const timer = setInterval(async () => {
      try {
        const data = await vwApi('job?id=' + encodeURIComponent(jobId))
        if (stopped) return
        setJob(data.job)
        if (data.job.status !== 'running') {
          if (data.job.cmd === 'init') {
            if (data.job.status === 'done' && data.job.projectDir) {
              setPanel(null)
              setSelectedDir(data.job.projectDir)
              const name = data.job.projectDir.split('/').filter(Boolean).pop() || '视频工程'
              vwEnsureProjectSession({ dir: data.job.projectDir, title: name, kickoff: null, open: false })
                .then(() => setSessionTick((n) => n + 1))
                .catch(() => {})
            } else if (data.job.status === 'failed') {
              setToast(T('new.failed', { message: vwLastLogLine(data.job.log) }))
            }
          }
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

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  const run = useCallback(
    async (cmd, args = [], dir) => {
      const target = dir || selectedDir || state?.roots?.[0] || ''
      try {
        const data = await vwApi('run', { method: 'POST', body: { cmd, dir: target, args } })
        setJob(data.job)
        setTab('flow')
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

  const copyLog = useCallback(async () => {
    try {
      await globalThis.navigator?.clipboard?.writeText(job?.log || '')
      setCopied(true)
    } catch {
      setToast(T('toast.copyFailed'))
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
      await loadState()
    },
    [loadState],
  )

  const installEngine = useCallback(async () => {
    try {
      const data = await vwApi('engine/install', { method: 'POST', body: { confirm: true } })
      setJob(data.job)
    } catch (err) {
      setToast(err.message)
    }
  }, [])

  const openProjectSession = useCallback(async (dir, title, opts = {}) => {
    if (!dir) return
    setSessionBusy(true)
    try {
      const map = vwSessionMap()
      const fresh = opts.fresh === true
      const exists = Boolean(map[dir]) && !fresh
      if (fresh) {
        delete map[dir]
        vwSaveSessionMap(map)
      }
      const text = opts.kickoff ? (exists ? vwKickoffContinuePrompt(dir, title) : vwKickoffPrompt(dir, title)) : ''
      await vwEnsureProjectSession({ dir, title, kickoff: text || null, open: true })
      setSessionTick((n) => n + 1)
    } catch (err) {
      setToast(T('session.failed', { message: err.message }))
    } finally {
      setSessionBusy(false)
    }
  }, [])

  const installDeps = useCallback(async () => {
    try {
      const data = await vwApi('engine/deps', { method: 'POST', body: { confirm: true } })
      if (data.job) setJob(data.job)
      else await loadState()
    } catch (err) {
      setToast(err.message)
    }
  }, [loadState])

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
    h(ProjectList, {
      state,
      selectedDir,
      onSelect: setSelectedDir,
      onNew: () => setPanel('new'),
      onSettings: () => setPanel('settings'),
    }),
    h(
      'main',
      { className: 'vw-main' },
      detail
        ? h(ProjectDetail, {
            detail,
            state,
            tab,
            setTab,
            job,
            results: state.results,
            onRun: run,
            onCancel: cancel,
            onSave: saveScript,
            onRefresh: () => {
              loadDetail(selectedDir)
              loadState()
            },
            onCopyLog: copyLog,
            copied,
            skipSee,
            onSkipSee: setSkipSee,
            onInstallDeps: installDeps,
            onOpenSettings: () => setPanel('settings'),
            hasSession: Boolean(vwSessionMap()[detail.dir]),
            sessionBusy,
            onOpenSession: () => openProjectSession(detail.dir, detail.title || detail.name, {}),
            onKickoffSession: () => openProjectSession(detail.dir, detail.title || detail.name, { kickoff: true }),
            onFreshSession: () => openProjectSession(detail.dir, detail.title || detail.name, { kickoff: true, fresh: true }),
          })
        : detailError
          ? h('div', { className: 'vw-empty' }, h('p', { className: 'vw-alert' }, detailError))
          : h(EmptyState, { onNew: () => setPanel('new') }),
    ),
    panel === 'settings'
      ? h(SettingsPanel, {
          state,
          onSave: saveSettings,
          onClose: () => setPanel(null),
          onDoctor: () => run('doctor', [], state.roots?.[0] || ''),
          onInstall: installEngine,
          onInstallDeps: installDeps,
          job,
        })
      : null,
    panel === 'new'
      ? h(NewProjectPanel, {
          base: state.defaultBase,
          onCreate: createProject,
          onClose: () => setPanel(null),
          job,
        })
      : null,
    toast ? h('div', { className: 'vw-toast' }, toast) : null,
  )
}

/** 客户端插件入口：注册字典、主面板页面和侧栏图标。 */
function apply(ctx) {
  vwCtx = ctx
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
/* 工作台样式：掬月纸风 —— 暖纸底、蓝墨字、靛青主色与宋体标题；深色主题自动切换。 */

const VW_STYLES = `
.vw-root {
  --vw-paper: #F5F3E9;
  --vw-side: #EEEBE1;
  --vw-surface: #FAF9F3;
  --vw-ink: #233E4B;
  --vw-muted: #536970;
  --vw-line: #D6DCD6;
  --vw-blue: #176EA5;
  --vw-brand: #2A93DE;
  --vw-tint: #E3EFF4;
  --vw-hover: #D4E8F1;
  --vw-secondary: #DCE6E6;
  --vw-green: #386957;
  --vw-green-bg: #E7EFE8;
  --vw-red: #A94F40;
  --vw-red-bg: #F7E9E0;
  --vw-amber: #84571F;
  --vw-amber-bg: #F6EEDB;
  --vw-serif: "Songti SC", "STSongti-SC-Bold", "Songti TC", Georgia, "Noto Serif CJK SC", serif;
  --vw-sans: var(--dsw-font-family, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif);
  --vw-mono: var(--ds-font-family-code, ui-monospace, "SF Mono", Menlo, Consolas, monospace);
  position: relative;
  display: flex;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--vw-paper);
  color: var(--vw-ink);
  font-family: var(--vw-sans);
  font-size: 13px;
  line-height: 1.55;
  font-variant-numeric: tabular-nums;
}
body[data-ds-dark-theme] .vw-root {
  --vw-paper: #1B262C;
  --vw-side: #151F24;
  --vw-surface: #202E35;
  --vw-ink: #E4ECEE;
  --vw-muted: #9FB1B7;
  --vw-line: #33454D;
  --vw-blue: #6BB6DF;
  --vw-brand: #4AA7DD;
  --vw-tint: #22363F;
  --vw-hover: #2A424C;
  --vw-secondary: #2B3E46;
  --vw-green: #7DB69A;
  --vw-green-bg: #1E3229;
  --vw-red: #E08B7C;
  --vw-red-bg: #3A2420;
  --vw-amber: #D9A55F;
  --vw-amber-bg: #3A2F1D;
}
.vw-root, .vw-root * { box-sizing: border-box; }
.vw-root h1, .vw-root h2, .vw-root h3, .vw-root p { margin: 0; }
.vw-root button { font: inherit; }
.vw-root svg { flex: none; }

/* ---------- 侧栏 ---------- */
.vw-rail {
  display: flex;
  flex-direction: column;
  width: 268px;
  flex: none;
  min-height: 0;
  background: var(--vw-side);
  border-right: 1px solid var(--vw-line);
}
.vw-rail-head { padding: 18px 16px 12px; display: flex; flex-direction: column; gap: 12px; }
.vw-brand { display: flex; align-items: center; gap: 9px; min-width: 0; }
.vw-brand-text { min-width: 0; }
.vw-brand-title {
  font-family: var(--vw-serif);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.6px;
  line-height: 1.25;
  white-space: nowrap;
}
.vw-brand-sub { font-size: 11px; color: var(--vw-muted); margin-top: 2px; line-height: 1.4; }
.vw-engine {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 5px 9px;
  border: 1px solid var(--vw-line);
  border-radius: 8px;
  background: transparent;
  color: var(--vw-muted);
  font-size: 11px;
  text-align: left;
  cursor: pointer;
}
.vw-engine:hover { background: rgba(23, 110, 165, 0.06); }
.vw-engine-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-engine-warn { flex: none; color: var(--vw-amber); }
.vw-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--vw-green); flex: none; }
.vw-engine.is-warn .vw-dot { background: var(--vw-amber); }
.vw-engine.is-error .vw-dot { background: var(--vw-red); }
.vw-engine.is-error { color: var(--vw-red); }

.vw-rail-section { display: flex; align-items: baseline; justify-content: space-between; padding: 6px 16px 6px; }
.vw-rail-label { font-size: 12px; font-weight: 600; letter-spacing: 0.4px; }
.vw-rail-count { font-size: 11px; color: var(--vw-muted); }
.vw-proj-list { flex: 1; min-height: 0; overflow: auto; padding: 2px 8px 10px; display: flex; flex-direction: column; gap: 2px; }
.vw-proj {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.vw-proj:hover { background: rgba(23, 110, 165, 0.06); }
.vw-proj.is-active { background: var(--vw-tint); }
.vw-proj.is-active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2.5px;
  border-radius: 2px;
  background: var(--vw-blue);
}
.vw-thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 36px;
  flex: none;
  border: 1px solid var(--vw-line);
  border-radius: 6px;
  background: var(--vw-surface);
  color: var(--vw-muted);
  overflow: hidden;
}
.vw-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.vw-proj-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.vw-proj-title { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-proj-meta { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--vw-muted); white-space: nowrap; }
.vw-proj-sep { opacity: 0.6; }
.vw-proj-final { display: inline-flex; color: var(--vw-green); margin-left: 2px; }
.vw-proj-err { display: inline-flex; align-items: center; justify-content: center; width: 13px; height: 13px; border-radius: 50%; background: var(--vw-red); color: #fff; font-size: 10px; font-weight: 700; margin-left: 2px; }
.vw-rail-empty { padding: 28px 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--vw-muted); }
.vw-rail-empty-title { font-size: 12px; color: var(--vw-ink); }
.vw-rail-empty-hint { font-size: 11px; line-height: 1.5; }
.vw-rail-foot { display: flex; align-items: center; gap: 6px; padding: 10px 12px; border-top: 1px solid var(--vw-line); }
.vw-rail-foot .vw-btn.is-primary { flex: 1; justify-content: center; }

/* ---------- 按钮 / 徽标 / 输入 ---------- */
.vw-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--vw-line);
  border-radius: 7px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.vw-btn:hover:not(:disabled) { background: var(--vw-hover); border-color: var(--vw-blue); }
.vw-btn:disabled { opacity: 0.45; cursor: default; }
.vw-btn.is-primary { background: var(--vw-blue); border-color: var(--vw-blue); color: #fff; }
.vw-btn.is-primary:hover:not(:disabled) { background: #165B85; border-color: #165B85; }
.vw-btn.is-danger { border-color: var(--vw-red); color: var(--vw-red); background: var(--vw-red-bg); }
.vw-btn.is-sm { padding: 3px 9px; font-size: 11.5px; }
.vw-iconbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--vw-muted);
  cursor: pointer;
}
.vw-iconbtn:hover:not(:disabled) { background: var(--vw-hover); color: var(--vw-blue); }
.vw-iconbtn:disabled { opacity: 0.4; cursor: default; }
.vw-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid var(--vw-line);
  background: var(--vw-surface);
  color: var(--vw-muted);
  font-size: 11px;
  line-height: 1.5;
  white-space: nowrap;
}
.vw-badge.is-ok { color: var(--vw-green); border-color: color-mix(in srgb, var(--vw-green) 40%, transparent); background: var(--vw-green-bg); }
.vw-badge.is-error { color: var(--vw-red); border-color: color-mix(in srgb, var(--vw-red) 40%, transparent); background: var(--vw-red-bg); }
.vw-badge.is-warn { color: var(--vw-amber); border-color: color-mix(in srgb, var(--vw-amber) 40%, transparent); background: var(--vw-amber-bg); }
.vw-badge.is-idle { color: var(--vw-muted); }
.vw-badge.is-explainer, .vw-badge.is-cut, .vw-badge.is-talk, .vw-badge.is-demo {
  color: var(--vw-blue);
  border-color: color-mix(in srgb, var(--vw-blue) 35%, transparent);
  background: var(--vw-tint);
}
.vw-input {
  flex: 1;
  min-width: 0;
  padding: 6px 9px;
  border: 1px solid var(--vw-line);
  border-radius: 7px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.vw-input:focus { border-color: var(--vw-blue); }
.vw-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 14px; }
.vw-field-label { font-size: 12px; font-weight: 600; }
.vw-field-hint { font-size: 11px; color: var(--vw-muted); line-height: 1.5; }
.vw-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.vw-hint { font-size: 11.5px; color: var(--vw-muted); }
.vw-alert { font-size: 11.5px; color: var(--vw-red); }
.vw-dirty { font-size: 11.5px; color: var(--vw-amber); }

.vw-spinner {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1.6px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: vw-spin 0.8s linear infinite;
  flex: none;
}
@keyframes vw-spin { to { transform: rotate(360deg); } }
.vw-loading { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 48px; color: var(--vw-muted); }

/* ---------- 主区 ---------- */
.vw-main { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.vw-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 40px; text-align: center; color: var(--vw-muted); }
.vw-empty-title { font-family: var(--vw-serif); font-size: 17px; font-weight: 700; color: var(--vw-ink); letter-spacing: 0.4px; }
.vw-detail { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.vw-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 26px 10px; }
.vw-head-main { min-width: 0; }
.vw-title {
  font-family: var(--vw-serif);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.5px;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vw-chips { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
.vw-path { margin-top: 6px; font-family: var(--vw-mono); font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-head-actions { flex: none; padding-top: 2px; }
.vw-pending {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
  border: 1px solid color-mix(in srgb, var(--vw-blue) 30%, transparent);
  border-radius: 8px;
  background: var(--vw-tint);
  color: var(--vw-ink);
  font-size: 12px;
}
.vw-pending-text { flex: 1; min-width: 0; }
.vw-preflight {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
}
.vw-preflight-title { font-size: 11px; font-weight: 600; color: var(--vw-muted); letter-spacing: 0.4px; }
.vw-preflight-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; }
.vw-preflight-name { min-width: 112px; color: var(--vw-muted); }
.vw-preflight-actions { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.vw-preflight-skipped { display: inline-flex; align-items: center; gap: 6px; color: var(--vw-muted); }
.vw-ok { display: inline-flex; align-items: center; gap: 4px; color: var(--vw-green); font-size: 12px; }
.vw-warn { color: var(--vw-amber); }
.vw-row-2 { margin-bottom: 8px; gap: 6px; }
.vw-row-2 .vw-field-label { width: 64px; flex: none; font-size: 12px; font-weight: 600; }
.vw-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--vw-muted); }
.vw-banner {
  margin: 0 26px 8px;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  border: 1px solid color-mix(in srgb, var(--vw-amber) 40%, transparent);
  border-radius: 8px;
  background: var(--vw-amber-bg);
  color: var(--vw-amber);
  font-size: 12px;
}
.vw-tabs { display: flex; gap: 2px; padding: 0 26px; border-bottom: 1px solid var(--vw-line); flex: none; }
.vw-tab {
  padding: 8px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--vw-muted);
  font-size: 13px;
  cursor: pointer;
}
.vw-tab:hover { color: var(--vw-ink); }
.vw-tab.is-active { color: var(--vw-blue); border-bottom-color: var(--vw-blue); font-weight: 600; }
.vw-body { flex: 1; min-height: 0; overflow: auto; padding: 18px 26px 32px; }

/* ---------- 流程 ---------- */
.vw-flow { display: flex; flex-direction: column; gap: 12px; }
.vw-flow-hint { font-size: 11.5px; color: var(--vw-muted); }
.vw-steps { display: flex; flex-wrap: wrap; gap: 8px; }
.vw-step {
  flex: 1 1 150px;
  min-width: 148px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 11px 8px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.vw-step:hover:not(:disabled) { border-color: var(--vw-blue); }
.vw-step:disabled { cursor: default; }
.vw-step.is-ready { border-color: var(--vw-blue); box-shadow: var(--vw-step-shadow, 0 1px 0 rgba(23, 110, 165, 0.12)); }
.vw-step.is-running { border-color: var(--vw-blue); box-shadow: 0 0 0 2px color-mix(in srgb, var(--vw-blue) 22%, transparent); }
.vw-step.is-failed { border-color: var(--vw-red); background: var(--vw-red-bg); }
.vw-step.is-done { background: color-mix(in srgb, var(--vw-tint) 55%, var(--vw-surface)); }
.vw-step-top { display: flex; align-items: center; gap: 6px; }
.vw-step-idx {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  border: 1px solid var(--vw-line);
  background: var(--vw-side);
  color: var(--vw-muted);
  font-size: 10px;
  flex: none;
}
.vw-step.is-done .vw-step-idx,
.vw-step.is-ready .vw-step-idx { background: var(--vw-blue); border-color: var(--vw-blue); color: #fff; }
.vw-step.is-failed .vw-step-idx { background: var(--vw-red); border-color: var(--vw-red); color: #fff; }
.vw-step-label { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-step-state { flex: none; display: inline-flex; width: 15px; height: 15px; align-items: center; justify-content: center; color: var(--vw-green); }
.vw-step.is-running .vw-step-state { color: var(--vw-blue); }
.vw-step-desc { font-size: 11px; color: var(--vw-muted); line-height: 1.45; min-height: 16px; }
.vw-step-foot { font-size: 10.5px; color: var(--vw-muted); }
.vw-step.is-ready .vw-step-foot { color: var(--vw-blue); }

.vw-flow-actions { display: flex; align-items: center; }
.vw-next {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border: 1px solid var(--vw-blue);
  border-radius: 8px;
  background: var(--vw-blue);
  color: #fff;
  font-size: 12.5px;
  cursor: pointer;
}
.vw-next:hover:not(:disabled) { background: #165B85; }
.vw-next.is-running { opacity: 0.8; cursor: default; }
.vw-all-done { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--vw-green); font-weight: 600; }

/* 日志 */
.vw-logcard { border: 1px solid var(--vw-line); border-radius: 10px; background: var(--vw-surface); overflow: hidden; }
.vw-logcard-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 7px 12px; border-bottom: 1px solid var(--vw-line); }
.vw-logcard-title { font-size: 12px; font-weight: 600; }
.vw-logjob { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.vw-logjob code { font-family: var(--vw-mono); font-size: 11px; color: var(--vw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 320px; }
.vw-logjob .vw-btn { margin-left: auto; }
.vw-log {
  margin: 0;
  padding: 12px;
  max-height: 340px;
  overflow: auto;
  background: transparent;
  color: var(--vw-ink);
  font-family: var(--vw-mono);
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}
.vw-log-sm { max-height: 180px; padding: 8px 10px; }
.vw-log-empty { padding: 24px 14px; text-align: center; display: flex; flex-direction: column; gap: 4px; }
.vw-log-empty-title { font-size: 12px; color: var(--vw-ink); }
.vw-log-truncated { padding: 6px 12px; border-top: 1px solid var(--vw-line); font-size: 11px; color: var(--vw-amber); }

/* ---------- 台本 ---------- */
.vw-script { display: flex; flex-direction: column; gap: 8px; min-height: 420px; }
.vw-script-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.vw-file { display: inline-flex; align-items: center; gap: 5px; font-family: var(--vw-mono); font-size: 11.5px; color: var(--vw-muted); }
.vw-script-bar .vw-hint, .vw-script-bar .vw-dirty, .vw-script-bar .vw-alert { flex: 1; min-width: 120px; }
.vw-editor {
  flex: 1;
  min-height: 380px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
  color: var(--vw-ink);
  font-family: var(--vw-mono);
  font-size: 12px;
  line-height: 1.6;
  resize: vertical;
  outline: none;
  tab-size: 2;
}
.vw-editor:focus { border-color: var(--vw-blue); }

/* ---------- 产物 ---------- */
.vw-output { display: flex; flex-direction: column; gap: 12px; }
.vw-output-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 48px 20px; text-align: center; color: var(--vw-muted); }
.vw-output-empty-title { font-size: 13px; color: var(--vw-ink); }
.vw-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--vw-line);
  border-radius: 10px;
  background: var(--vw-surface);
}
.vw-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.vw-card-head h3 { font-size: 13px; font-weight: 650; }
.vw-video { width: 100%; max-height: 460px; border-radius: 8px; background: #000; }
.vw-image { width: 100%; border-radius: 8px; border: 1px solid var(--vw-line); display: block; }
.vw-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.vw-review { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.vw-review-item { display: flex; flex-direction: column; gap: 3px; padding-bottom: 8px; border-bottom: 1px solid var(--vw-line); }
.vw-review-item:last-child { border-bottom: none; padding-bottom: 0; }
.vw-review-head { display: flex; align-items: center; gap: 8px; }
.vw-issue { font-size: 12px; padding-left: 10px; border-left: 2px solid var(--vw-amber); }
.vw-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.vw-files li { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 12px; }
.vw-file-name { font-family: var(--vw-mono); font-size: 11.5px; }

/* ---------- 弹层 ---------- */
.vw-overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 7vh 20px 20px;
  background: rgba(35, 62, 75, 0.32);
  backdrop-filter: blur(2px);
}
body[data-ds-dark-theme] .vw-overlay { background: rgba(0, 0, 0, 0.5); }
.vw-modal {
  width: min(560px, 100%);
  max-height: 86vh;
  overflow: auto;
  border: 1px solid var(--vw-line);
  border-radius: 14px;
  background: var(--vw-surface);
  box-shadow: 0 18px 60px rgba(35, 62, 75, 0.28);
  padding: 16px 20px 18px;
}
.vw-modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.vw-modal-title { font-family: var(--vw-serif); font-size: 17px; font-weight: 700; letter-spacing: 0.4px; }
.vw-setting { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.vw-setting-label { font-size: 11px; font-weight: 600; color: var(--vw-muted); letter-spacing: 0.4px; }
.vw-enginecard {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--vw-line);
  border-radius: 8px;
  background: var(--vw-paper);
}
.vw-enginecard.is-warn { border-color: color-mix(in srgb, var(--vw-amber) 45%, transparent); }
.vw-enginecard.is-error { border-color: color-mix(in srgb, var(--vw-red) 45%, transparent); }
.vw-enginecard-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.vw-enginecard-text strong { font-size: 12px; font-weight: 600; }
.vw-enginecard-path { font-family: var(--vw-mono); font-size: 10.5px; color: var(--vw-muted); word-break: break-all; }
.vw-root-list { display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px; }
.vw-root-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 0; }
.vw-root-path { font-family: var(--vw-mono); font-size: 11px; color: var(--vw-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vw-setting-actions { margin-top: 2px; }
.vw-install {
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--vw-amber) 40%, transparent);
  border-radius: 8px;
  background: var(--vw-amber-bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}
.vw-doctor { margin-top: 12px; }
.vw-doctor-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.vw-doctor .vw-log { border: 1px solid var(--vw-line); border-radius: 8px; background: var(--vw-paper); }

.vw-toast {
  position: absolute;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  z-index: 40;
  max-width: 70%;
  padding: 8px 14px;
  border-radius: 9px;
  background: var(--vw-ink);
  color: var(--vw-paper);
  font-size: 12px;
  box-shadow: 0 8px 24px rgba(35, 62, 75, 0.25);
}
`
    return { inject: ['slots', 'locale'], apply }
  },
})
