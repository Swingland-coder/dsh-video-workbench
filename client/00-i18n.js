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
