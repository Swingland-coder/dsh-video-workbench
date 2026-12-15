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
