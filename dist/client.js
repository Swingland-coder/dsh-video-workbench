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
    'rail.search': '搜索工程',
    'rail.none': '没有匹配的工程',
    'flow.progress': '制作进度',
    'flow.count': '已完成 {n} / {total} 步',
    'flow.start': '运行下一步',
    'flow.again': '重试此步',
    'flow.preview': '预览成片',
    'flow.active': '正在运行',
    'flow.blocked': '请先完成环境检查',
    'flow.broken': '请修复台本',
    'flow.stopped': '已停止',
    'flow.recent': '运行日志',
    'flow.expand': '展开日志',
    'flow.collapse': '收起日志',
    'flow.tail': '回到最新',
    'flow.notReady': '请先写好台本，再运行制作流程。',
    'flow.blockedHint': '依赖就绪后即可运行流程。',
    'flow.disabled': '暂不可运行',
    'flow.other': '另一项任务正在运行',
    'script.fix': '修改台本',
    'script.line': '{n} 行',
    'script.ready': 'JSON 有效',
    'output.enlarge': '查看大图',
    'output.toFlow': '返回流程',
    'settings.general': '引擎与目录',
    'settings.vision': '视觉模型',
    'settings.logs': '任务日志',
    'settings.wait': '正在安装…',
    'misc.saving': '正在保存…',
    'misc.updated': '已刷新工程',
    'new.noEngine': '先在设置中安装引擎，再创建工程。',
    'flow.failed': '{label}失败',
    'rail.title': '{title}，{dir}',
    'flow.step': '第 {n} 步',
    'script.changed': '磁盘上的台本已更新，保留了你的草稿。',
    'flow.doneHint': '成片已保存至 out/final.mp4。',
    'script.discard': '放弃草稿',
    'error.refresh': '重新加载',
    'flow.fixHint': '请先在台本页修正 JSON 格式。',
    'script.conflict': '磁盘文件有更新。保存会覆盖它，继续吗？',
    'flow.single': '点击可单独运行这一步',
    'new.type': 'PDF / MD / TXT',
    'misc.back': '返回项目',
    'settings.viewLog': '查看安装日志',
    'flow.logErr': '读取任务日志失败，正在重试…',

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
    'rail.collapse': '收起侧栏',
    'rail.expand': '展开侧栏',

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
    'flow.pending': '工程还没有台本。先写 script.json，再运行流程。',
    'flow.goScript': '去写台本',
    'flow.empty': '还没有运行记录',
    'flow.emptyHint': '点击任意步骤单独运行，或点击「运行下一步」。',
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
    'step.snap.desc': '提取每拍的落定帧，拼成 contact.jpg',
    'step.see.label': '视觉审查',
    'step.see.desc': '逐拍检查画面，生成 review.json',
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
    'output.reviewSummaryErr': '{total} 项，{failed} 项有问题，{errors} 项审查失败',
    'output.reviewAllFailed': '视觉审查没有跑成功（共 {total} 项）',
    'output.reviewConfigureHint': '在设置里配置视觉模型后重跑「视觉审查」，或在流程页跳过它。',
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
    'preflight.installDeps': '立即安装',
    'preflight.title': '环境检查',
    'preflight.deps': 'Remotion 依赖',
    'preflight.depsOk': '已就绪',
    'preflight.depsMissing': '缺少 Remotion / React，安装后才能运行',
    'preflight.visual': '视觉模型（可选）',
    'preflight.visualOk': '已配置',
    'preflight.visualMissing': '未配置，无法使用 annotate / see',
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
    'settings.modelHint': '给 annotate / see 用的视觉模型。留空即跟随当前 DSH 的模型配置；不配也可以跳过视觉审查。',
    'settings.modelDshHint': '当前 DSH 默认：{provider} · {model}（下面留空即使用它）',
    'settings.modelKeyDshPh': '使用 DSH 当前配置（留空即可）',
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
    'settings.projectsDirHint': '留空使用 DSH 的「视频制作大师」目录，不会写进代码仓。',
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
    'rail.search': 'Search projects',
    'rail.none': 'No matching projects',
    'flow.progress': 'Production',
    'flow.count': '{n} of {total} steps complete',
    'flow.start': 'Run next step',
    'flow.again': 'Retry step',
    'flow.preview': 'Preview video',
    'flow.active': 'Running',
    'flow.blocked': 'Complete setup first',
    'flow.broken': 'Fix the script',
    'flow.stopped': 'Stopped',
    'flow.recent': 'Run log',
    'flow.expand': 'Expand log',
    'flow.collapse': 'Collapse log',
    'flow.tail': 'Jump to latest',
    'flow.notReady': 'Write the script before running the flow.',
    'flow.blockedHint': 'Install the dependencies to run the flow.',
    'flow.disabled': 'Unavailable',
    'flow.other': 'Another task is running',
    'script.fix': 'Edit script',
    'script.line': '{n} lines',
    'script.ready': 'Valid JSON',
    'output.enlarge': 'Enlarge image',
    'output.toFlow': 'Back to flow',
    'settings.general': 'Engine & paths',
    'settings.vision': 'Vision model',
    'settings.logs': 'Task log',
    'settings.wait': 'Installing…',
    'misc.saving': 'Saving…',
    'misc.updated': 'Project refreshed',
    'new.noEngine': 'Install the engine in Settings before creating a project.',
    'flow.failed': '{label} failed',
    'rail.title': '{title}, {dir}',
    'flow.step': 'Step {n}',
    'script.changed': 'The file changed on disk. Your draft is preserved.',
    'flow.doneHint': 'Saved to out/final.mp4.',
    'script.discard': 'Discard draft',
    'error.refresh': 'Reload',
    'flow.fixHint': 'Fix the JSON in Script first.',
    'script.conflict': 'The file has changed on disk. Overwrite it?',
    'flow.single': 'Click to run just this step',
    'new.type': 'PDF / MD / TXT',
    'misc.back': 'Back to projects',
    'settings.viewLog': 'View install log',
    'flow.logErr': 'Could not load the log. Retrying…',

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
    'rail.engine.deps': 'Missing dependencies',
    'rail.pending': 'Needs script',
    'rail.collapse': 'Collapse sidebar',
    'rail.expand': 'Expand sidebar',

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
    'flow.pending': 'No script yet. Write script.json to start.',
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
    'output.reviewSummaryErr': '{total} reviewed, {failed} with issues, {errors} failed',
    'output.reviewAllFailed': 'The visual review could not run ({total} items)',
    'output.reviewConfigureHint': 'Configure a vision model in Settings and rerun the visual review, or skip it on the Flow tab.',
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
    'preflight.installDeps': 'Install now',
    'preflight.title': 'Environment check',
    'preflight.deps': 'Remotion dependencies',
    'preflight.depsOk': 'Ready',
    'preflight.depsMissing': 'Remotion and React are required.',
    'preflight.visual': 'Vision model (optional)',
    'preflight.visualOk': 'Configured',
    'preflight.visualMissing': 'Not configured; annotate / see unavailable',
    'preflight.configure': 'Configure',
    'preflight.skip': 'Skip visual review',
    'preflight.skipped': 'Visual review skipped',
    'preflight.unskip': 'Enable',
    'session.open': 'Open session',
    'session.create': 'New session',
    'session.kickoff': 'Ask Agent to write it',
    'session.failed': 'Could not create a session: {message}',
    'session.preparing': 'Preparing session…',
    'settings.model': 'Vision model (optional)',
    'settings.modelHint': 'Vision model for annotate / see. Leave empty to follow the current DSH model config; you can also skip the visual review.',
    'settings.modelDshHint': 'Current DSH default: {provider} · {model} (leave the fields below empty to use it)',
    'settings.modelKeyDshPh': 'Using the current DSH config (leave empty)',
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
    'settings.projectsDirHint': 'Leave empty to use the DSH folder outside your code repository.',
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

/* ===== 20-ui.js ===== */
/* 基础 UI 片段：按钮、图标、徽标、输入框、弹层、侧栏图标。 */

/** 线性图标（stroke currentColor）。 */
const VW_ICON_PATHS = {
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zm-2 5.5 5 5',
  flow: 'M3 4h6v5H3zM15 15h6v5h-6zM6 9v6q0 2.5 2.5 2.5H15M9 6.5h9m-3-3 3 3-3 3',
  script: 'M5 3h9l5 5v13H5zM14 3v6h5M9 12h6m-6 4h5',
  output: 'M5 3h14M3 7h18v14H3zM10 11l5 3-5 3z',
  chat: 'M7 18H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v10q0 2-2 2h-7l-5 3v-3zM8 9h8m-8 4h5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 7v5l3 2',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  collapse: 'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  aspect: 'M3 5h18v14H3z',
  warn: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 7v6m0 3v.3',
  right: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  save: 'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
  down: 'M6 9l6 6 6-6',
  lines: 'M4 6h16M4 12h16M4 18h12',
  tune: 'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
  folderOpen: 'M3 18V5h6l2 2h9v3M3 19l3-8h16l-3 8Z',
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
      strokeWidth: 1.6,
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
  return h('i', { className: 'vw-spinner', 'aria-hidden': true })
}

function Input({ value, onChange, placeholder, type, onEnter, disabled, label }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder, disabled,
    'aria-label': label,
    autoComplete: type === 'password' ? 'new-password' : 'off',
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
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    const modal = ref.current
    const field = [...modal.querySelectorAll('input:enabled')].find(el => el.getClientRects().length)
    ;(field || modal.querySelector('button'))?.focus({preventScroll:true})
    return () => prev?.focus?.({preventScroll:true})
  }, [])
  const keys = e => {
    if(e.key === 'Escape') { e.stopPropagation(); onClose() }
    if(e.key !== 'Tab') return
    const els = [...ref.current.querySelectorAll('button:enabled, input:enabled, [tabindex="0"]')].filter(el => el.getClientRects().length)
    const first = els[0], last = els.at(-1)
    if(e.shiftKey && e.target === first) { e.preventDefault(); last?.focus() }
    if(!e.shiftKey && e.target === last) { e.preventDefault(); first?.focus() }
  }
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
      { className: 'vw-modal', style: width ? { width } : undefined, role: 'dialog', 'aria-label': title, 'aria-modal': true, ref, onKeyDown: keys },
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

/** 侧栏图标：黑白简笔画，跟宿主其它侧栏图标同一套线条（currentColor + 圆头描边）。 */
function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 3.2, y: 5.2, width: 17.6, height: 13.6, rx: 2.4 }),
    h('path', { d: 'M10.2 9.2l4.8 2.8-4.8 2.8z' }),
  )
}

/** 品牌山月标：工作台左上角与空状态共用。 */
function BrandMark({ size = 38 }) {
  return h('svg', { width:size, height:size, viewBox:'0 0 44 44', fill:'currentColor', 'aria-hidden':true },
    h('circle',{cx:22,cy:22,r:20,fill:'none',stroke:'currentColor',strokeWidth:1.5}),
    h('circle',{cx:27.5,cy:13,r:5,fill:'var(--vw-sun, #da794e)'}),
    h('path',{d:'M3 25 15 10 25 23 31 16 41 26 31 23 24 27 15 16 10 24 15 20 22 28 13 25 5 29Z'}),
    h('path',{d:'M5 30Q14 26 23 29T39 29M9 34Q15 31 23 33T35 33M15 37Q19 35 26 37',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round'}))
}

/* ===== 25-landscape.js ===== */
/* 江上行舟。固定种子生成两张离线矢量背景，整页复用，不在轮询时重绘路径。 */
function vwLandscape(night = false) {
  let seed = 6353
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const n = v => Math.round(v * 10) / 10
  const col = (day, dusk) => night ? dusk : day
  const haze = col('#eef4f3','#203846')
  const ink = col('#183f50','#081f2d')
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 222" preserveAspectRatio="xMidYMid slice">'
  const path = (d,fill,opacity=1,extra='') => {
    s += '<path d="'+ d +'" fill="'+fill+'" opacity="'+opacity+'" '+extra+'/>'
  }
  const gradient = (id,a,b,alpha=1) => {
    s += '<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'" stop-opacity="'+alpha+'"/></linearGradient></defs>'
    return 'url(#'+id+')'
  }
  path('M0 0H800V222H0Z',gradient('sky',col('#dfecee','#233f53'),col('#fffbf0','#476372')))
  s += '<defs><radialGradient id="halo"><stop stop-color="'+col('#ffe1b7','#a3cec8')+'" stop-opacity=".74"/><stop offset="1" stop-color="'+haze+'" stop-opacity="0"/></radialGradient></defs><ellipse cx="444" cy="78" rx="201" ry="153" fill="url(#halo)"/>'
  gradient('sun',col('#ee8257','#fff3dd'),col('#ffc990','#fbd6a5'))
  s += '<circle cx="444" cy="73" r="31" fill="url(#sun)"/>'
  // 递归细分山脊，在脊线背光面叠加皴线。
  const chain = (pts,rough) => {
    const result = []
    function segment(a,b) {
      const w=b[0]-a[0]
      if(w<3.8){result.push(a);return}
      const mid=[a[0]+w*.5,(a[1]+b[1])*.5+(rand()-.5)*Math.pow(w,.7)*rough]
      segment(a,mid)
      segment(mid,b)
    }
    for(let i=1;i<pts.length;i++) segment(pts[i-1],pts[i])
    return [...result,pts[pts.length-1]]
  }
  let layer=0
  function mountain(pts,base,top,foot,rough=1,texture=0) {
    const line=chain(pts,rough)
    const wash=gradient('h'+layer++,top,foot)
    path('M'+line.map(([x,y])=>n(x)+' '+n(y)).join(' L')+'L'+pts.at(-1)[0]+' '+base+'H'+pts[0][0]+'Z',wash)
    let shade='',light=''
    for(const [x,y] of line) {
      if(rand()>texture)continue
      let len=(base-y)*(.15+rand()*.68),dx=len*(rand()-.05)*.6
      let p='M'+n(x)+' '+n(y)+'q'+n(-dx*.15)+' '+n(len*.42)+' '+n(-dx)+' '+n(len)+'l'+n(dx*.75)+' '+n(-len*.6)+'Z'
      if(rand()>.39) shade+=p
      else light+=p
    }
    if(shade)path(shade,ink,.085)
    if(light)path(light,haze,.14)
    return line
  }
  const fog=col('#f5f6ed','#496875'), far=col('#a6c0c8','#627f8e')
  mountain([[0,160],[94,113],[189,123],[242,76],[266,85],[299,65],[371,99],[386,91],[413,105],[470,94],[488,79],[510,92],[571,57],[607,66],[686,13],[711,35],[721,27],[800,64]],157,far,fog,1.25,.22)
  mountain([[0,135],[174,114],[255,137],[321,94],[341,103],[371,110],[404,128],[442,122],[530,105],[612,95],[800,48]],160,col('#95b5bf','#547889'),fog,1,.3)
  mountain([[420,150],[487,134],[538,94],[551,96],[594,45],[606,55],[622,72],[640,63],[672,94],[718,74],[800,120]],159,col('#638d9e','#31546a'),fog,1.6,.8)
  mountain([[0,136],[142,119],[191,87],[208,101],[241,112],[264,133],[295,121],[344,154],[432,162]],168,col('#6696a6','#284c62'),fog,1.2,.53)
  mountain([[334,164],[443,143],[500,124],[538,136],[589,105],[662,92],[737,15],[755,36],[796,9],[800,21]],168,col('#336c82','#163a4c'),col('#cbdedf','#486573'),1.25,.7)
  function mist(y,w,x,opacity){
    path('M'+x+' '+y+'q'+n(w*.35)+' -6 '+w+' -1q'+n(-w*.3)+' 0 '+n(-w*.64)+' 6Z',fog,opacity)
  }
  for(let i=0;i<19;i++)mist(n(110+rand()*45),n(rand()*170+70),n(119+rand()*580),.25)
  path('M0 163H800V222H0Z',gradient('river',fog,col('#b2ced4','#25475b')))
  let water='',shine=''
  for(let i=0;i<200;i++) {
    const y=rand()*58,x=rand()*690+50
    const d='M'+n(x)+' '+n(163+y)+'l'+n(3+rand()*54)+' -.4l-3 .85Z'
    if(rand()>.35)water+=d
    else shine+=d
  }
  path(water,col('#6594a5','#acc4cc'),.27)
  path(shine,'#fff5d7',.65)
  // 岸边林梢、塔影。
  s+='<defs><path id="fir" d="M0 0l-.7 3L-2 5l1.3-.3L-3 8l2-.4-2.6 3.4 2-.5-2.5 3 3.7-.7.3 3.2.4-3.2 3.7.7-2.7-3 2.1.5L1 7.4l2 .6-2.4-3.3L2 5 .6 3Z"/></defs>'
  function forest(line,color,scale) {
    s+='<g fill="'+color+'">'
    for(const [x,y] of line){
      const k=n((.14+rand()*.85)*scale)
      s+='<use href="#fir" transform="translate('+n(x)+' '+n(y-11*k)+') scale('+k+')"/>'
    }
    s+='</g>'
  }
  let ridge=mountain([[0,130],[97,128],[189,142],[230,151],[251,150],[300,169],[350,172]],173,col('#426e83','#163344'),col('#9dbac0','#3c5b6b'),.75)
  forest(ridge,col('#507e90','#1c4154'),.96)
  ridge=mountain([[485,176],[552,160],[590,153],[614,133],[637,132],[700,99],[766,49],[800,74]],179,col('#245972','#112e3d'),col('#97b3b6','#395568'),1,.45)
  forest(ridge,col('#37657a','#143445'),1.22)
  s+='<g transform="translate(627 127)" fill="'+ink+'"><path d="M-10 6V0H10V6ZM-.6 -33L0 -44l.8 11Z"/>'
  for(let i=0;i<4;i++) {
    s+='<g transform="translate(0 '+(-8*i)+') scale('+(1-i*.13)+' 1)"><path d="M-8 1V-6L-17-9Q-10-8 0-14Q10-8 17-9L8-6V1Z"/><path fill="#f9d298" d="M-5-5h1v3h-1zm5 0h1v3H0zm5 0h1v3H5z"/></g>'
  }
  s+='</g>'
  ridge=mountain([[530,203],[586,189],[630,173],[666,176],[715,142],[742,145],[800,104]],208,col('#124561','#081d2c'),col('#508599','#193a4d'),1.25,.54)
  forest(ridge,col('#1b4c60','#0b2432'),2)
  path('M506 208Q594 199 649 201L800 178V222H728L745 218H625L666 215Z',col('#315e70','#0c2431'))
  ridge=mountain([[676,222],[723,206],[740,184],[768,176],[800,163]],224,ink,ink,1.2)
  forest(ridge,ink,3.55)
  // 江面一叶篷舟，远雁。
  s+='<g transform="translate(384 191)" fill="'+ink+'"><path d="M-29-5Q-15-1 28-4L21 0H-20Z M-3-4Q0-16 15-11L21-4Z M-13-3L-12-12L-9-14L-6-4Z M-16-12L-10-16L-5-13Z"/><path d="M-9 -9L-28 3M-27 1H26M-17 3H6" stroke="'+ink+'" stroke-width=".85"/><path d="M3-9h4v4H3Z" fill="#ffd591"/></g>'
  for(const [x,y,k] of [[310,65,1.2],[336,55,.98],[350,49,.65],[349,70,.8],[367,60,.55],[526,68,.7],[540,62,.5]]) {
    s+='<path transform="translate('+x+' '+y+')scale('+k+')" d="M-8 -3Q-2 -3 0 0Q3 -5 9 -5Q3 -3 0 2Q-3 -1 -8 -3" fill="'+ink+'"/>'
  }
  s+='<defs><filter id="grain"><feTurbulence baseFrequency=".76" numOctaves="3" stitchTiles="stitch"/></filter><linearGradient id="fade"><stop stop-color="'+haze+'"/><stop offset=".16" stop-color="'+haze+'" stop-opacity=".86"/><stop offset=".44" stop-color="'+haze+'" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" filter="url(#grain)" opacity=".13"/><rect width="100%" height="100%" fill="url(#fade)"/></svg>'
  return s
}

const vwScenery = night => 'url("data:image/svg+xml,' + encodeURIComponent(vwLandscape(night)) + '")'

/* ===== 30-list.js ===== */
/* 工程导航。列表独立滚动，固定缩略图占位，避免状态轮询触发重新加载。 */
function ProjectRow({ project:p, active, onSelect }) {
  const unit = T(VW_UNIT_KEY[p.mode] || 'unit.beats')
  const title=p.title || p.name
  return h('button',{type:'button',className:'vw-proj'+(active?' is-active':''),
    onClick:()=>onSelect(p.dir),'aria-current':active?'true':undefined,title:T('rail.title',{title,dir:p.dir})},
    h('span',{className:'vw-thumb'},p.contactMtime
      ? h('img',{src:vwFileUrl(p.dir,'contact.jpg',p.contactMtime),width:60,height:36,alt:'',loading:'lazy',decoding:'async',
          onError:e=>{e.currentTarget.hidden=true},onLoad:e=>{e.currentTarget.hidden=false}}):null,
      h(Icon,{name:'film',size:17})),
    h('span',{className:'vw-proj-main'},h('span',{className:'vw-proj-title'},title),
      h('span',{className:'vw-proj-meta'},p.pending ? T('rail.pending') :
        T(VW_MODE_KEY[p.mode] || p.mode)+'  ·  '+T('head.units',{n:p.count,unit}))),
    p.scriptError?h('span',{className:'vw-alert',role:'img','aria-label':p.scriptError,title:p.scriptError},h(Icon,{name:'warn'})):
    p.final?h('span',{className:'vw-proj-final',role:'img','aria-label':T('output.final'),title:T('output.final')},h(Icon,{name:'check',size:12})):null)
}

function ProjectList({state, selectedDir, onSelect, onNew, onSettings, collapsed, onToggleRail}) {
  const projects=state?.projects || [], engine=state?.engine
  const [search,setSearch]=useState(false), [query,setQuery]=useState('')
  const show=projects.filter(p=>(p.title+' '+p.name).toLowerCase().includes(query.trim().toLowerCase()))
  const list=useRef(null)
  useEffect(()=>{list.current?.querySelector('.is-active')?.scrollIntoView({block:'nearest'})},[selectedDir])
  if (collapsed) {
    return h('aside',{className:'vw-rail is-collapsed'},
      h('div',{className:'vw-rail-collapsed-head'},
        h('button',{type:'button',className:'vw-iconbtn vw-rail-toggle',title:T('rail.expand'),'aria-label':T('rail.expand'),onClick:onToggleRail},h(Icon,{name:'expand',size:16})),
        h(BrandMark,{size:30})),
      h('div',{className:'vw-rail-collapsed-foot'},
        h(IconBtn,{icon:'plus',title:T('rail.new'),onClick:onNew}),
        h(IconBtn,{icon:'settings',title:T('rail.settings'),onClick:onSettings})))
  }
  return h('aside',{className:'vw-rail'},
    h('div',{className:'vw-rail-head'},
      h('div',{className:'vw-brand'},h(BrandMark,{size:38}),h('h1',null,T('app.title')),
        h('button',{type:'button',className:'vw-iconbtn vw-rail-toggle',title:T('rail.collapse'),'aria-label':T('rail.collapse'),onClick:onToggleRail},h(Icon,{name:'collapse',size:15}))),
      h('p',{className:'vw-brand-sub'},T('app.subtitle')),
      h('button',{className:'vw-engine'+(!engine?.ok?' is-error':engine.deps===false?' is-warn':''),type:'button',
        onClick:onSettings,title:engine?.dir || T('rail.settings')},h('i',{className:'vw-dot'}),
        engine?.ok?T('rail.engine.ok',{version:engine.version||'?'})+(engine.deps===false?' · '+T('rail.engine.deps'):''):T('rail.engine.missing'),
        h(Icon,{name:'chevron',size:13}))),
    h('div',{className:'vw-rail-section'},
      search?h('input',{className:'vw-input',autoFocus:true,'aria-label':T('rail.search'),placeholder:T('rail.search'),value:query,
        onChange:e=>setQuery(e.target.value),onKeyDown:e=>{if(e.key==='Escape'){setQuery('');setSearch(false)}}}):
        h(React.Fragment,null,h('strong',null,T('rail.projects')),h('span',{className:'vw-rail-count'},projects.length)),
      h(IconBtn,{icon:search?'close':'search',title:T(search?'misc.close':'rail.search'),onClick:()=>{setSearch(!search);setQuery('')}})),
    h('div',{className:'vw-proj-list',ref:list},show.length?show.map(p=>h(ProjectRow,{key:p.dir,project:p,active:p.dir===selectedDir,onSelect})):
      h('div',{className:'vw-rail-empty'},h(Icon,{name:'film',size:24}),h('strong',null,T(query?'rail.none':'rail.empty.title')),query?null:h('p',null,T('rail.empty.hint')))),
    h('div',{className:'vw-rail-foot'},
      h(Btn,{variant:'primary',onClick:onNew},h(Icon,{name:'plus',size:18}),T('rail.new')),
      h(IconBtn,{icon:'settings',title:T('rail.settings'),onClick:onSettings})))
}

/* ===== 40-detail.js ===== */
/* 台本草稿留在当前工作台实例中，切换页面不写入磁盘。 */
function vwHighlight(text) {
  if(text.length>100000) return text
  const re=/("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|-?\b\d+(?:\.\d+)?\b|\b(?:null|true|false)\b)/g
  return text.split(re).map((token,i,arr)=>i%2===0 ? token :
    h('span',{key:i,className:token[0]!=='"'?'vw-number':/^\s*:/.test(arr[i+1])?'vw-key':'vw-string'},token))
}

function ScriptTab({detail,onSave,drafts}) {
  const original=detail.scriptText||'', id=detail.dir+'/'+detail.scriptFile
  const [text,setText]=useState(()=>drafts?.get(id)?.text??original)
  const [saving,setSaving]=useState(false)
  const gutter=useRef(null), mirror=useRef(null), input=useRef(null)
  const dirty=text!==original, lines=text.split('\n').length
  const formatted=useMemo(()=>vwHighlight(text),[text])
  const conflict=dirty && drafts?.has(id) && drafts.get(id).base!==original
  useEffect(()=>{if(!drafts?.has(id)) setText(original)},[original,id])
  const change=value=>{
    if(value===original) drafts?.delete(id)
    else drafts?.set(id,{text:value,base:drafts.get(id)?.base??original})
    setText(value)
  }
  let problem=''
  if(dirty) {
    try { JSON.parse(text) } catch(e) { problem=T('script.invalid',{message:e.message}) }
  } else if(detail.scriptError) problem=T('script.parseError',{message:detail.scriptError})
  const save=async()=>{
    if(!dirty||saving||problem||(conflict&&!window.confirm(T('script.conflict'))))return
    setSaving(true)
    try { if(await onSave(text)!==false) drafts?.delete(id) } finally { setSaving(false) }
  }
  const sync=()=>{
    const el=input.current
    mirror.current.scrollTop=el.scrollTop
    mirror.current.scrollLeft=el.scrollLeft
    gutter.current.scrollTop=el.scrollTop
  }
  return h('div',{className:'vw-script'},
    h('div',{className:'vw-script-bar'},
      h('strong',{className:'vw-file'},h(Icon,{name:'code',size:18}),detail.scriptFile),
      h('span',{className:problem?'vw-alert':dirty?'vw-warn':'vw-hint',role:'status'},
        problem || (conflict?T('script.changed'):dirty?T('script.dirty'):detail.pending?T('rail.pending'):T('script.hint'))),
      dirty?h(Btn,{size:'sm',disabled:saving,onClick:()=>change(original)},T('script.discard')):null,
      h(Btn,{variant:'primary',disabled:!dirty||!!problem||saving,onClick:save},h(Icon,{name:'save'}),T(saving?'misc.saving':'script.save'))),
    h('div',{className:'vw-code-area'},
      h('pre',{className:'vw-gutter',ref:gutter,'aria-hidden':true},Array.from({length:lines},(_,i)=>i+1).join('\n')),
      h('pre',{className:'vw-mirror',ref:mirror,'aria-hidden':true},formatted,'\n'),
      h('textarea',{className:'vw-editor',value:text,ref:input,wrap:'off','aria-label':detail.scriptFile,'aria-invalid':!!problem,
        readOnly:saving,spellCheck:false,placeholder:detail.pending?T('script.pending'):'',onScroll:sync,
        onChange:e=>{change(e.target.value);requestAnimationFrame(()=>{if(input.current)sync()})},onKeyDown:e=>{
          if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}
        }})),
    h('div',{className:'vw-editor-foot'},h('span',null,T('script.line',{n:lines})),!problem&&text?h('span',{className:'vw-ok'},h(Icon,{name:'check'}),T('script.ready')):null))
}

function jobTone(job) {
  return ({done:'ok',failed:'error',cancelled:'warn'})[job.status]||'idle'
}
function jobStatusText(job) {
  return T(job.status==='cancelled'?'flow.stopped':'flow.status.'+job.status)
}
function vwClock(s) {
  const mm=Math.floor(s/60)
  return String(mm).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0')
}
function vwLogColor(log) {
  return log.split('\n').map((line,i)=>{
    const [,time,tag,body]=line.match(/^(\[?\d\d:\d\d:\d\d\]?\s*)?(\[[^\]]{1,18}\]\s*|[$✓✔✗›>]\s*)?(.*)$/s)||[]
    const kind=/error|failed|错误|失败|✗/i.test(line)?'error':/✓|✔|done|success|完成|\[ok\]/i.test(line)?'ok':''
    return h('span',{key:i,className:'vw-log-line '+kind},time?h('span',{className:'vw-log-time'},time):null,
      tag?h('b',null,tag):null,body||(!time&&!tag?'\u200b':''))
  })
}

function LogCard({job,onCopyLog,copied,onCancel,emptyHint}) {
  const ref=useRef(null), stick=useRef(true)
  const [expanded,setExpanded]=useState(false),[paused,setPaused]=useState(false)
  const limit=24000, raw=job?.log||''
  const recent=raw.slice(-limit).replace(/\r\n?/g,'\n')
  const tail=recent.split('\n').slice(-450).join('\n')
  const formatted=useMemo(()=>vwLogColor(tail),[tail])
  useEffect(()=>{stick.current=true;setPaused(false)},[job?.id])
  useEffect(()=>{if(stick.current&&ref.current)ref.current.scrollTop=ref.current.scrollHeight},[job?.log,expanded])
  return h('section',{className:'vw-logcard'+(expanded?' is-expanded':''),onKeyDown:e=>{if(e.key==='Escape')setExpanded(false)}},
    h('div',{className:'vw-logcard-head'},
      h('h3',null,h(Icon,{name:'terminal',size:19}),T('flow.recent')),
      job?h('div',{className:'vw-logjob'},
        h('code',null,job.title),h(Badge,{tone:jobTone(job)},job.status==='running'?h(Spinner):h('i',{className:'vw-dot'}),jobStatusText(job)),
        h('span',{className:'vw-hint'},h(Icon,{name:'clock',size:14}),T('flow.elapsed',{s:vwElapsed(job)})),
        job.status==='failed'?h('span',{className:'vw-alert'},T('flow.exit',{code:job.code??'?'})):null):null,
      job?h('div',{className:'vw-tools'},
        raw?h(Btn,{size:'sm',onClick:onCopyLog},h(Icon,{name:copied?'check':'copy',size:15}),T(copied?'flow.copied':'flow.copy')):null,
        job.status==='running'?h(Btn,{size:'sm',variant:'danger',onClick:onCancel},h(Icon,{name:'stop',size:14}),T('flow.cancel')):null,
        h(IconBtn,{icon:expanded?'collapse':'expand',title:T(expanded?'flow.collapse':'flow.expand'),onClick:()=>setExpanded(!expanded)})):null),
    job?h('pre',{className:'vw-log',ref,tabIndex:0,'aria-label':T('flow.log'),onScroll:e=>{
      const el=e.currentTarget
      stick.current=el.scrollHeight-el.offsetHeight-el.scrollTop<26
      setPaused(!stick.current)
    }},formatted,job.status==='running'?h('i',{className:'vw-caret'}):null):
    h('div',{className:'vw-log-empty'},h('strong',null,T('flow.empty')),h('p',null,emptyHint||T('flow.emptyHint'))),
    paused?h('div',{className:'vw-tail'},h(Btn,{size:'sm',onClick:()=>{ref.current.scrollTop=ref.current.scrollHeight}},h(Icon,{name:'down'}),T('flow.tail'))):null,
    job?.truncated||raw.length>limit||recent.length>tail.length?h('p',{className:'vw-log-truncated'},T('flow.truncated')):null)
}

function Preflight({engine,onOpenSettings,onInstallDeps,job,skipSee,onSkipSee}) {
  const installing=job?.cmd==='engine'&&job.status==='running'
  if(!engine?.ok)return h('div',{className:'vw-banner'},h(Icon,{name:'warn'}),T('settings.noEngine'),
    h(Btn,{onClick:onOpenSettings,variant:'primary',size:'sm'},T('rail.settings')))
  if(engine.deps!==false&&engine.model!==false)return null
  const ok=key=>h('span',{className:'vw-ok'},h(Icon,{name:'check'}),T(key))
  return h('section',{className:'vw-preflight'},
    h('h3',null,h(Icon,{name:'tune',size:18}),T('preflight.title')),
    h('div',{className:'vw-preflight-row'},h('strong',null,T('preflight.deps')),
      engine.deps!==false?ok('preflight.depsOk'):h(React.Fragment,null,
        h('span',{className:'vw-warn'},T('preflight.depsMissing')),
        h('div',{className:'vw-tools'},h(Btn,{size:'sm',onClick:onInstallDeps,variant:'primary',disabled:job?.status==='running'},
          installing?h(Spinner):null,T(installing?'settings.wait':'preflight.installDeps')))),
      job?.cmd==='engine'&&job.status!=='done'?h(Btn,{size:'sm',onClick:()=>onOpenSettings('logs')},T('settings.viewLog')):null),
    h('div',{className:'vw-preflight-row'},h('strong',null,T('preflight.visual')),
      engine.model!==false?ok('preflight.visualOk'):skipSee?h(React.Fragment,null,h('span',null,T('preflight.skipped')),
        h(Btn,{size:'sm',onClick:()=>onSkipSee(false)},T('preflight.unskip'))):
        h(React.Fragment,null,h('span',null,T('preflight.visualMissing')),
        h('div',{className:'vw-tools'},h(Btn,{size:'sm',onClick:()=>onOpenSettings('vision')},T('preflight.configure')),
          h(Btn,{size:'sm',onClick:()=>onSkipSee(true)},T('preflight.skip'))))))
}

function StepCard({step,index,state,disabled,onClick}) {
  const label=T(step.label),desc=T(step.desc),status=T(state==='unavailable'?'flow.disabled':'flow.status.'+state)
  return h('button',{className:'vw-step is-'+state,type:'button',disabled,onClick,
    'aria-label':[T('flow.step',{n:index+1}),label,desc,status].join(' · '),
    'aria-current':/ready|running|failed/.test(state)?'step':undefined,
    title:desc+(disabled?'':' · '+T('flow.single'))},
    h('span',{className:'vw-step-idx'},state==='done'?h(Icon,{name:'check',size:19}):state==='running'?h(Spinner):state==='failed'?'!':index+1),
    h('strong',null,label),h('span',{className:'vw-step-status'},status))
}

function FlowTab(props) {
  const {detail,state,job,results,onRun,onGoScript,onGoOutput,modelAvailable,sessionBusy,onKickoffSession,globalJob}=props
  const steps=vwStepsFor(detail,modelAvailable), states=vwStepStates(detail,results,job,modelAvailable)
  const unavailable=!state?.engine?.ok||state.engine.deps===false
  const waiting=detail.pending||!!detail.scriptError
  const running=job?.status==='running', other=globalJob?.status==='running'&&globalJob.id!==job?.id
  const locked=unavailable||waiting||running||other||props.starting
  const focus=['running','failed','ready'].map(x=>states.indexOf(x)).find(i=>i>=0)??-1
  const step=steps[focus], failed=states[focus]==='failed', complete=states.every(x=>x==='done')&&steps.length>0
  const run=i=>{if(!locked&&steps[i])onRun(steps[i].cmd,['.'])}
  const count=states.filter(x=>x==='done').length
  const error=failed&&job?.cmd===step.cmd?vwLastLogLine(job.log).replace(/^(?:\[?\d\d:\d\d:\d\d\]?\s*)?(?:\[error\]\s*)?/i,''):''
  const heading=waiting?T(detail.pending?'rail.pending':'flow.broken'):complete?T('flow.allDone'):
    failed?T('flow.failed',{label:T(step.label)}):step?T(step.label):T('flow.blocked')
  const desc=waiting?T(detail.pending?'flow.pending':'flow.fixHint'):
    complete?T('flow.doneHint'):error||T(step?.desc||'flow.blockedHint')
  return h('div',{className:'vw-flow'},
    h(Preflight,{...props,job:globalJob||job,engine:state?.engine}),
    h('section',{className:'vw-pipeline'},
      h('div',{className:'vw-scene'+(failed&&!waiting?' is-failed':'')},
        h('div',{className:'vw-cap'},
          h('span',{className:'vw-bars','aria-hidden':true},steps.map((s,i)=>h('i',{key:s.cmd,className:waiting?'':states[i]}))),
          waiting?T('flow.progress'):T('flow.count',{n:count,total:steps.length})),
        h('div',{className:'vw-current',role:'status'},
          h('h3',null,complete&&!waiting?h('span',{className:'vw-finished'},h(Icon,{name:'check',size:25})):null,heading),
          !waiting&&!complete&&step&&!unavailable&&!running&&!failed?h(Badge,{tone:'idle'},h('i',{className:'vw-dot'}),T('flow.status.'+states[focus])):null),
        h('p',{className:'vw-note',title:desc},desc),
        h('div',{className:'vw-row'},waiting?h(React.Fragment,null,
          h(Btn,{variant:'primary',onClick:onGoScript},h(Icon,{name:'script'}),T(detail.pending?'flow.goScript':'script.fix')),
          detail.pending?h(Btn,{onClick:onKickoffSession,disabled:sessionBusy},h(Icon,{name:'spark'}),T('session.kickoff')):null):
          complete?h(Btn,{variant:'primary',onClick:onGoOutput},h(Icon,{name:'play'}),T('flow.preview')):
          h(Btn,{variant:running?'primary is-running':'primary',onClick:()=>run(focus),disabled:locked||!step,title:step?T('flow.next',{label:T(step.label)}):undefined},
            running?h(Spinner):h(Icon,{name:failed?'refresh':'play'}),
            T(running?'flow.active':unavailable?'flow.blocked':other?'flow.other':failed?'flow.again':'flow.start')))),
      h('div',{className:'vw-steps'},steps.map((s,i)=>h(StepCard,{key:s.cmd,index:i,step:s,state:waiting?'pending':unavailable&&states[i]==='ready'?'unavailable':states[i],disabled:locked,onClick:()=>run(i)})))),
    h(LogCard,{...props,emptyHint:waiting?T('flow.notReady'):unavailable?T('flow.blockedHint'):null}))
}

function OutputTab({detail:d,onGoFlow}) {
  const {dir,timeline:t,review,files=[]}=d
  const [zoom,setZoom]=useState(false)
  const section=(key,meta,content,cls='')=>h('section',{className:'vw-card '+cls},
    h('div',{className:'vw-card-head'},h('h3',null,T('output.'+key)),meta),content)
  const video=kind=>section(kind,h('span',{className:'vw-hint'},vwFormatBytes(d[kind].bytes)),
    h('video',{className:'vw-video',controls:true,preload:'metadata','aria-label':T('output.'+kind),src:vwFileUrl(dir,'out/'+kind+'.mp4',d[kind].mtime)}),'vw-film')
  const sheet=d.contactMtime?h('img',{className:'vw-image',src:vwFileUrl(dir,'contact.jpg',d.contactMtime),alt:T('output.contact')}):null
  const media=d.final||d.draft
  const info=t?section('timeline',h(Icon,{name:'clock',size:17}),
    h('div',{className:'vw-timing'},
      h('strong',null,vwClock(t.seconds)),h('p',null,T('output.seconds',t)),
      h('div',{className:'vw-arrays'},Object.entries(t.arrays||{}).map(([key,val])=>h('div',{key},key,h('strong',null,val)))),
      d.snapCount?h('p',{className:'vw-hint'},T('output.snapCount',{n:d.snapCount})):null),'vw-timeline'):null
  if(!media&&!t&&!review&&!sheet)return h('div',{className:'vw-empty'},h(Icon,{name:'image',size:34}),
    h('h3',null,T('output.none')),h('p',null,T('output.noneHint')),h(Btn,{onClick:onGoFlow},h(Icon,{name:'back'}),T('output.toFlow')))
  return h('div',{className:'vw-output'},
    h('div',{className:'vw-reel'+(media&&t?' has-info':'')},media?video(d.final?'final':'draft'):null,info),
    d.draft&&d.final?h('details',{className:'vw-draft'},h('summary',null,h(Icon,{name:'film'}),T('output.draft'),
      h('span',{className:'vw-hint'},vwFormatBytes(d.draft.bytes)),h(Icon,{name:'down'})),video('draft')):null,
    sheet?section('contact',h(IconBtn,{icon:'expand',title:T('output.enlarge'),onClick:()=>setZoom(true)}),
      h('button',{className:'vw-sheet','aria-label':T('output.enlarge'),onClick:()=>setZoom(true)},sheet)):null,
    review?section('review',
      review.errors&&review.errors===review.total
        ? h('span',{className:'vw-warn'},T('output.reviewSummaryErr',review))
        : h('span',{className:review.failed||review.errors?'vw-warn':'vw-ok'},T(review.errors?'output.reviewSummaryErr':'output.reviewSummary',review)),
      review.errors&&review.errors===review.total
        ? h('div',{className:'vw-review-empty'},h(Icon,{name:'warn',size:17}),h('p',{className:'vw-alert'},T('output.reviewAllFailed',{total:review.total})),
            h('p',{className:'vw-hint'},review.items[0]?.error||''),h('p',{className:'vw-hint'},T('output.reviewConfigureHint')))
        : h('ul',{className:'vw-review'},review.items.map((item,i)=>h('li',{key:i},
            h('div',{className:'vw-row'},h('strong',null,item.id||'—'),
              h(Badge,{tone:item.ok===true?'ok':item.ok===false?'warn':'error'},T(item.ok===true?'output.reviewOk':item.ok===false?'output.reviewFail':'output.reviewError')),
              item.score!=null?h('span',{className:'vw-hint'},T('output.score',item)):null),
            item.error?h('p',{className:'vw-alert'},item.error):null,
            (item.issues||[]).map((issue,j)=>h('p',{key:j,className:'vw-issue'},'['+issue.kind+'] '+issue.detail)))))):null,
    section('files',null,h('ul',{className:'vw-files'},files.map(file=>h('li',{key:file.name},
      h('code',null,file.name),h('span',{className:'vw-hint'},vwFormatBytes(file.bytes)+' · '+vwFormatTime(file.mtime)))))),
    zoom?h(Modal,{title:T('output.contact'),width:'1160px',onClose:()=>setZoom(false)},sheet):null)
}

function ProjectDetail(props) {
  const {detail:d,state,tab,setTab,job,onRefresh,sessionBusy,hasSession,onOpenSession,onKickoffSession,onBack}=props
  const projectJob=job?.projectDir===d.dir?job:null
  const unit=T(VW_UNIT_KEY[d.mode]||'unit.beats')
  const tabs=['flow','script','output']
  const changeTab=(e,i)=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
    e.preventDefault()
    const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3
    setTab(tabs[next])
    e.currentTarget.parentElement.children[next].focus()
  }
  return h('div',{className:'vw-detail'},
    h('div',{className:'vw-head'},
      h('div',{className:'vw-head-main'},
        h('button',{className:'vw-back',onClick:onBack},h(Icon,{name:'back'}),T('misc.back')),
        h('div',{className:'vw-headline'},h('h2',{className:'vw-title'},d.title||d.name),
          h('div',{className:'vw-chips'},
            h(Badge,{tone:'idle'},T(VW_MODE_KEY[d.mode]||d.mode)),
            d.aspect?h(Badge,null,h(Icon,{name:'aspect',size:14}),d.aspect):null,
            !d.pending&&d.count?h(Badge,null,h(Icon,{name:'film',size:14}),T('head.units',{n:d.count,unit})):null,
            d.timeline?.seconds?h(Badge,null,h(Icon,{name:'clock',size:13}),vwClock(d.timeline.seconds)):null)),
        h('div',{className:'vw-path',title:d.dir},h(Icon,{name:'folder',size:15}),h('span',null,d.dir))),
      h('div',{className:'vw-head-actions'},
        h(Btn,{onClick:hasSession?onOpenSession:onKickoffSession,disabled:sessionBusy},h(Icon,{name:'chat',size:17}),
          T(sessionBusy?'session.preparing':hasSession?'session.open':'session.create')),
        h(IconBtn,{icon:'refresh',title:T('head.refresh'),onClick:onRefresh}))),
    h('div',{className:'vw-tabs',role:'tablist','aria-label':d.title||d.name},tabs.map((id,i)=>
      h('button',{key:id,role:'tab',type:'button',className:'vw-tab','aria-selected':tab===id,tabIndex:tab===id?0:-1,
        onKeyDown:e=>changeTab(e,i),onClick:()=>setTab(id)},h(Icon,{name:id,size:17}),T('tabs.'+id)))),
    h('div',{className:'vw-body',role:'tabpanel',key:tab,'aria-label':T('tabs.'+tab)},
      tab==='flow'?h(FlowTab,{...props,job:projectJob,globalJob:props.globalJob||job,
        onGoScript:()=>setTab('script'),onGoOutput:()=>setTab('output'),modelAvailable:state?.engine?.model!==false&&!props.skipSee}):
      tab==='script'?h(ScriptTab,{...props}):h(OutputTab,{detail:d,onGoFlow:()=>setTab('flow')})))
}

/* ===== 50-panels.js ===== */
/* 弹层：设置（引擎 / 扫描目录 / 环境体检 / 安装引擎）与新建工程。 */

function SettingsPanel({ state, onSave, onClose, onDoctor, onInstall, onInstallDeps, job, initialPage }) {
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
  const [page,setPage]=useState(initialPage||'general')
  const current = state?.engine
  const doctor = job && job.cmd === 'doctor' ? job : null
  const engineJob = job && job.cmd === 'engine' ? job : null
  const running = job?.status === 'running'

  const jobLog=useRef(null)
  useEffect(()=>{if(page==='logs'&&jobLog.current)jobLog.current.scrollTop=jobLog.current.scrollHeight},[page,job?.log])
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
      await onSave({ engine, roots, projectsDir, npmRegistry, model: { baseURL: modelBase, visionModel: modelName, apiKey: clearKey ? '' : modelKey, clearKey } })
      setModelKey(''); setClearKey(false); setMessage(T('settings.saved'))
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
    h('div',{className:'vw-switch'},['general','vision',...(doctor || engineJob || page==='logs'?['logs']:[])].map(id=>
      h('button',{type:'button',key:id,'aria-pressed':page===id,onClick:()=>{setPage(id);setConfirmInstall(false)}},T('settings.'+id)))),
    h('div',{className:'vw-fields',hidden:page!=='general'||confirmInstall},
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
        h(Input, { label:T('settings.roots'),value: rootInput, onChange: setRootInput, placeholder: T('settings.rootPh'), onEnter: addRoot }),
        h(Btn, { onClick: addRoot }, T('settings.addRoot')),
      ),
    ),
    ),
    h('div',{className:'vw-fields',hidden:page!=='vision'||confirmInstall},
      h('p',{className:'vw-hint'},T('settings.modelHint')),
      savedModel.dsh?.available?h('p',{className:'vw-hint vw-dsh-model'},T('settings.modelDshHint',{provider:savedModel.dsh.provider||'DSH',model:savedModel.dsh.model||''})):null,
      h(Field,{label:T('settings.modelBase')},h(Input,{value:modelBase,onChange:setModelBase,placeholder:savedModel.dsh?.available&&savedModel.dsh.baseURL?savedModel.dsh.baseURL:'https://api.openai.com/v1'})),
      h(Field,{label:T('settings.modelName')},h(Input,{value:modelName,onChange:setModelName,placeholder:savedModel.dsh?.available&&savedModel.dsh.model?savedModel.dsh.model:'gpt-4o-mini'})),
      h(Field,{label:T('settings.modelKey')},h(Input,{value:clearKey?'':modelKey,disabled:clearKey,onChange:setModelKey,placeholder:savedModel.hasKey&&!clearKey?T('settings.modelKeyPh'):savedModel.dsh?.available?T('settings.modelKeyDshPh'):'sk-…',type:'password'})),
      savedModel.hasKey?h('label',{className:'vw-check'},h('input',{type:'checkbox',checked:clearKey,onChange:e=>setClearKey(e.target.checked)}),T('settings.modelClear')):null),
    h('div',{className:'vw-fields',hidden:page!=='logs'||confirmInstall},
    !doctor&&!engineJob?h('div',{className:'vw-terminal-placeholder'},running?T('misc.loading'):T('flow.empty')):null,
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
          h('pre', { className: 'vw-log vw-log-sm',ref:jobLog }, (doctor.log || '').slice(-12000)),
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
          h('pre', { className: 'vw-log vw-log-sm',ref:jobLog }, (engineJob.log || '').slice(-12000)),
        )
      : null,
    ),
    confirmInstall
      ? h(
          'div',
          { className: 'vw-install' },
          h('p', null, T('install.body')),
          h(
            'div',
            { className: 'vw-row' },
            h(Btn, { variant: 'primary', onClick: () => { setConfirmInstall(false); setPage('logs'); onInstall() } }, T('install.confirm')),
            h(Btn, { onClick: () => setConfirmInstall(false) }, T('install.cancel')),
          ),
        )
      : null,
    !current?.ok && !confirmInstall ? h('p', { className: 'vw-hint' }, T('settings.installHint')) : null,
    running && job?.title === 'install engine' ? h('p', { className: 'vw-hint' }, T('settings.installing')) : null,

    !confirmInstall?h('div',{className:'vw-setting-actions vw-row'},
      h(Btn,{onClick:()=>{setPage('logs');onDoctor()},disabled:!current?.ok||running},h(Icon,{name:'tune'}),T('settings.doctor')),
      current?.ok && !current.deps?h(Btn,{onClick:()=>{setPage('logs');onInstallDeps()},disabled:running},T('settings.installDeps')):null,
      !current?.ok?h(Btn,{onClick:()=>setConfirmInstall(true),disabled:running},T('settings.install')):null,
      message?h('span',{role:'status',className:message===T('settings.saved')?'vw-ok':'vw-alert'},message):null,
      h(Btn,{variant:'primary',onClick:save,disabled:busy},h(Icon,{name:'save'}),T(busy?'misc.saving':'settings.save'))):null,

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

function NewProjectPanel({ base, onCreate, onClose, job, blocked, onSettings }) {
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
    if (!source.trim() || !target || (touched&&!dir.trim())) {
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
      { label: T('new.source')+'  ·  '+T('new.type'),hint:T('new.hint') },
      h(Input, { value: source, onChange: setSource, placeholder: T('new.sourcePh') }),
    ),
    h(
      Field,
      { label: T('new.name') },
      h(Input, { value: name, onChange: setName, placeholder: autoName }),
    ),
    h(
      Field,
      { label: T('new.base'), hint: T('new.defaultHint', { base: safeBase || '—' }) },
      h(Input, {
        value: touched ? dir : target,
        onChange: (value) => {
          setTouched(true)
          setDir(value)
        },
        placeholder: `${safeBase}/…`,
      }),
    ),
    h('p',{className:'vw-location'},h(Icon,{name:'folderOpen',size:18}),T('new.autoDir',{dir:target})),
    blocked?h('div',{className:'vw-banner'},T('new.noEngine'),h(Btn,{onClick:onSettings},T('rail.settings'))):null,
    h('div',{className:'vw-row vw-new-actions'},
      message?h('span',{className:'vw-alert',role:'alert'},message):null,
      h(Btn,{onClick:onClose},T('new.cancel')),
      h(Btn,{variant:'primary',onClick:create,disabled:blocked||busy||creating},creating||busy?h(Spinner):h(Icon,{name:'plus'}),T(creating||busy?'new.creating':'new.create'))))
}

/* ===== 90-app.js ===== */
/* 根组件：侧栏 + 主区 + 弹层；以及客户端插件注册（主面板、侧栏图标）。 */

let vwLocaleSvc = null

const VW_STORE_SELECTED = 'vw:selectedDir'
const VW_STORE_TAB = 'vw:tab'
const VW_STORE_SKIP_SEE = 'vw:skipSee'
const VW_STORE_RAIL = 'vw:railCollapsed'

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

function EmptyState({ onNew, noProjects }) {
  return h(
    'div',
    { className: 'vw-empty' },
    h(BrandMark, { size: 44 }),
    h('p', { className: 'vw-empty-title' }, T(noProjects?'rail.empty.title':'misc.noProject')),
    h('p', { className: 'vw-hint' }, T(noProjects?'rail.empty.hint':'misc.noProjectHint')),
    onNew
      ? h(Btn, { variant: 'primary', onClick: onNew }, h(Icon, { name: 'plus', size: 14 }), h('span', null, T('rail.new')))
      : null,
  )
}

function Workbench() {
  useLocaleTick(vwLocaleSvc)
  const drafts=useRef(new Map())
  const [railOnly,setRailOnly]=useState(false)
  const [starting,setStarting]=useState(false)
  const [pollError,setPollError]=useState(false)
  const [settingsPage,setSettingsPage]=useState('general')
  const detailSeq=useRef(0), stateSeq=useRef(0), latestInit=useRef('')
  const [state, setState] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [selectedDir, setSelectedDir] = useState(() => vwLocalGet(VW_STORE_SELECTED, ''))
  const [detail, setDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [tab, setTab] = useState(() => vwLocalGet(VW_STORE_TAB, 'flow'))
  const [skipSee, setSkipSee] = useState(() => vwLocalGet(VW_STORE_SKIP_SEE, '0') === '1')
  const [railCollapsed, setRailCollapsed] = useState(() => vwLocalGet(VW_STORE_RAIL, '0') === '1')
  const [job, setJob] = useState(null)
  const [panel, setPanel] = useState(null)
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)
  const [sessionBusy, setSessionBusy] = useState(false)
  const [, setSessionTick] = useState(0)

  const loadState = useCallback(async () => {
    const request=++stateSeq.current
    try {
      const data = await vwApi('state')
      if(request!==stateSeq.current)return
      setJob(old=>old?.status==='running'?old:data.jobs?.find(j=>j.status==='running')||old||null)
      if(data.engine?.model) setSkipSee(false)
      vwDefaultBase = data.defaultBase || vwDefaultBase
      setState(data)
      if(latestInit.current&&data.projects.some(p=>p.dir===latestInit.current)){
        setSelectedDir(latestInit.current)
        latestInit.current=''
      }
      setLoadError('')
      return true
    } catch (err) {
      if(request===stateSeq.current)setLoadError(err.message)
    }
  }, [])

  const loadDetail = useCallback(async (dir) => {
    const request=++detailSeq.current
    if (!dir) {
      setDetail(null)
      return
    }
    try {
      const value=await vwApi('project?dir='+encodeURIComponent(dir))
      if(request!==detailSeq.current)return
      setDetail(value)
      setDetailError('')
      return true
    } catch (err) {
      if(request!==detailSeq.current)return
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
    if (!state) return
    if (!projects.length) {setSelectedDir('');return}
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

  useEffect(() => {
    vwLocalSet(VW_STORE_RAIL, railCollapsed ? '1' : '0')
  }, [railCollapsed])

  const activeDetail=detail?.dir===selectedDir?detail:null
  const visibleJob=job?.projectDir===selectedDir?job:state?.jobs?.find(x=>x.projectDir===selectedDir && x.cmd!=='init')
  // Host 的目录扫描有 2 秒缓存。短任务可能早于缓存过期，需要再读一次。
  useEffect(()=>{
    if(!job?.projectDir || job.status!=='done')return
    const timer=setTimeout(loadState,2100)
    return ()=>clearTimeout(timer)
  },[job?.id,job?.status,loadState])
  const jobId = job?.id || ''
  const running = job?.status === 'running'

  // 任务运行期间轮询日志；结束后刷新工程列表与详情。
  useEffect(() => {
    if (!jobId || !running) return undefined
    let stopped = false
    let polling=false
    const timer = setInterval(async () => {
      if(polling)return
      polling=true
      try {
        const data = await vwApi('job?id=' + encodeURIComponent(jobId))
        if (stopped) return
        setPollError(false)
        setJob(data.job)
        if (data.job.status !== 'running') {
          if (data.job.cmd === 'init') {
            if (data.job.status === 'done' && data.job.projectDir) {
              setPanel(null)
              setTab('flow')
              setRailOnly(false)
              latestInit.current=data.job.projectDir
              const name = data.job.projectDir.split('/').filter(Boolean).pop() || T('app.title')
              vwEnsureProjectSession({ dir: data.job.projectDir, title: name, kickoff: null, open: false })
                .then(() => setSessionTick((n) => n + 1))
                .catch(() => {})
            } else if (data.job.status === 'failed') {
              setToast(T('new.failed', { message: vwLastLogLine(data.job.log) }))
            }
          }
          loadState()
          if(data.job.cmd!=='init')loadDetail(selectedDir)
        }
      } catch {
        if(!stopped)setPollError(true)
      } finally { polling=false }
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
      setStarting(true)
      const target = dir || selectedDir || state?.roots?.[0] || ''
      try {
        const data = await vwApi('run', { method: 'POST', body: { cmd, dir: target, args } })
        setJob(data.job)
        if(cmd!=='doctor'){ setTab('flow');setPanel(null) }
      } catch (err) {
        setToast(err.message)
      }
      finally { setStarting(false) }
    },
    [selectedDir, state],
  )

  const cancel = useCallback(async () => {
    if (!visibleJob?.id) return
    try {
      const data = await vwApi('job/cancel', { method: 'POST', body: { id: visibleJob.id } })
      setJob(data.job)
    } catch (err) {
      setToast(err.message)
    }
  }, [visibleJob])

  const copyLog = useCallback(async () => {
    try {
      await globalThis.navigator.clipboard.writeText(visibleJob?.log || '')
      setCopied(true)
    } catch {
      setToast(T('toast.copyFailed'))
    }
  }, [visibleJob])

  const saveScript = useCallback(
    async (text) => {
      try {
        await vwApi('project/file', { method: 'PUT', body: { dir: selectedDir, name: detail?.scriptFile, text } })
        setToast(T('script.saved'))
        await loadDetail(selectedDir)
        await loadState()
        return true
      } catch (err) {
        setToast(err.message)
        return false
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
      try {
        const data = await vwApi('run', { method: 'POST', body: { cmd: 'init', dir: parent, args: [source, dir] } })
        setJob(data.job)
      } catch(err) {setToast(T('new.failed',{message:err.message}));throw err}
    },
    [],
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

  const openSettings=(page)=>{setSettingsPage(['vision','logs'].includes(page)?page:'general');setPanel('settings')}
  const loading=h('div',{className:'vw-loading',role:'status'},h(Spinner),T('misc.loading'))
  const problem=(message,retry)=>h('div',{className:'vw-empty',role:'alert'},h(Icon,{name:'warn',size:28}),
    h('p',{className:'vw-alert'},T('error.generic',{message})),h(Btn,{onClick:retry},T('error.refresh')))
  if (!state) {
    return h(
      'div',
      { className: 'vw-root' },
      h('style', null, VW_STYLES),
      loadError?problem(loadError,loadState):loading)
  }
  return h(
    'div',
    { className:'vw-root'+(railOnly?' is-list':'') },
    h('style', null, VW_STYLES),
    h(ProjectList, {
      state,
      selectedDir,
      onSelect: dir=>{setRailOnly(false);setDetailError('');setSelectedDir(dir)},
      onNew: () => setPanel('new'),
      onSettings:openSettings,
      collapsed:railCollapsed,
      onToggleRail:()=>setRailCollapsed(v=>!v),
    }),
    h(
      'main',
      { className: 'vw-main' },
      activeDetail
        ? h(ProjectDetail, {
            key:activeDetail.dir,
            detail:activeDetail,
            drafts:drafts.current,
            onBack:()=>setRailOnly(true),
            starting,
            globalJob:job,
            state,
            tab,
            setTab,
            job:visibleJob,
            results: state.results,
            onRun: run,
            onCancel: cancel,
            onSave: saveScript,
            onRefresh: () => {
              Promise.all([loadDetail(selectedDir),loadState()]).then(ok=>{if(ok.every(Boolean))setToast(T('misc.updated'))})
            },
            onCopyLog: copyLog,
            copied,
            skipSee,
            onSkipSee: setSkipSee,
            onInstallDeps: installDeps,
            onOpenSettings:openSettings,
            hasSession: Boolean(vwSessionMap()[detail.dir]),
            sessionBusy,
            onOpenSession: () => openProjectSession(detail.dir, detail.title || detail.name, {}),
            onKickoffSession: () => openProjectSession(detail.dir, detail.title || detail.name, { kickoff: true }),
            onFreshSession: () => openProjectSession(detail.dir, detail.title || detail.name, { kickoff: true, fresh: true }),
          })
        : selectedDir&&detailError?problem(detailError,()=>loadDetail(selectedDir)):
        selectedDir?loading:h(EmptyState,{noProjects:!state.projects.length,onNew:()=>setPanel('new')}),
    ),
    panel === 'settings'
      ? h(SettingsPanel, {
          state,
          initialPage:settingsPage,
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
          blocked:!state.engine?.ok, onSettings:openSettings,
          onCreate: createProject,
          onClose: () => setPanel(null),
          job,
        })
      : null,
    toast||pollError||loadError?h('div',{className:'vw-toast',role:'status'},pollError?T('flow.logErr'):loadError||toast):null,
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
/* 掬月 · 江上行舟。容器查询以 DSH main 槽为准，不读取宿主窗口宽度。 */
const VW_STYLES = `
.vw-root {
  --vw-paper:#f9f9f6; --vw-side:#f0f2ef; --vw-surface:#ffffff; --vw-code:#f6f8f9;
  --vw-ink:#1e3543; --vw-sub:#405665; --vw-muted:#5e707b; --vw-line:#dbe2e3; --vw-edge:#778a98;
  --vw-blue:#14679b; --vw-btn:#1169a2; --vw-hover:#0b5688; --vw-on:#ffffff; --vw-tint:#e2eff8; --vw-select:#dcebf6;
  --vw-green:#236d55; --vw-green-bg:#e3f3eb; --vw-red:#aa3d34; --vw-red-bg:#fbece8;
  --vw-amber:#895813; --vw-amber-bg:#fff2dc; --vw-sun:#e18252;
  --vw-scene:#eef4f3; --vw-view:${vwScenery(false)};
  --vw-mask:rgba(20,37,48,.36); --vw-shadow:0 2px 4px #183b4e05;
  --vw-serif:"Songti SC","STSongti-SC-Bold","Noto Serif CJK SC","Source Han Serif SC","SimSun",Georgia,serif;
  --vw-sans:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  --vw-mono:ui-monospace,"SF Mono",Menlo,Consolas,"PingFang SC",monospace;
  color-scheme:light; container:vw / inline-size; position:relative; isolation:isolate;
  display:flex; width:100%; height:100%; min-height:0; min-width:0; overflow:hidden;
  background:var(--vw-paper); color:var(--vw-ink); font:14px/1.55 var(--vw-sans); font-variant-numeric:tabular-nums;
}
body[data-ds-dark-theme] .vw-root {
  --vw-paper:#151e25; --vw-side:#111a20; --vw-surface:#1b2831; --vw-code:#15222b;
  --vw-ink:#ecf2f5; --vw-sub:#cad9e2; --vw-muted:#a2b6c1; --vw-line:#344751; --vw-edge:#738e9e;
  --vw-blue:#8acbff; --vw-btn:#85caff; --vw-hover:#a7d9ff; --vw-on:#102b3e; --vw-tint:#263f51; --vw-select:#233d51;
  --vw-green:#85d8b4; --vw-green-bg:#1d3e36; --vw-red:#ffaca4; --vw-red-bg:#452d2e;
  --vw-amber:#f3c184; --vw-amber-bg:#403327; --vw-sun:#ffc28e;
  --vw-scene:#203846; --vw-view:${vwScenery(true)};
  --vw-mask:rgba(0,7,13,.62); --vw-shadow:0 2px 4px #00000011;
  color-scheme:dark;
}
.vw-root,.vw-root * { box-sizing:border-box; scrollbar-width:thin; scrollbar-color:color-mix(in srgb,var(--vw-muted) 46%, transparent) transparent }
.vw-root :is(h1,h2,h3,p,ul,pre) { margin:0; padding:0; color:inherit }
.vw-root [hidden] { display:none!important }
.vw-root :is(button,input,textarea,summary) { margin:0; color:inherit; font:inherit; letter-spacing:normal }
.vw-root button { padding:0; border:none; background:none; text-align:inherit; cursor:pointer; transition:background .15s,color .15s,border-color .15s }
.vw-root button:disabled { cursor:default }
.vw-root :is(button,summary,pre,textarea,input):focus-visible { outline:2px solid var(--vw-blue); outline-offset:2px }
.vw-root :is(pre,code) { font-family:var(--vw-mono) }
.vw-root svg { display:block; flex:none }
.vw-root h3 { font-size:16px; line-height:1.45; display:flex; align-items:center; gap:8px; font-weight:600 }
.vw-row,.vw-tools,.vw-head-actions,.vw-chips,.vw-logjob,.vw-card-head,.vw-rail-foot,.vw-preflight-row,.vw-doctor-head,.vw-rail-section,.vw-switch,.vw-brand,.vw-file,.vw-enginecard,.vw-hint,.vw-ok,.vw-tabs,.vw-headline,.vw-check,.vw-current { display:flex; align-items:center; gap:9px }
.vw-row,.vw-tools,.vw-chips,.vw-logjob,.vw-preflight-row,.vw-current,.vw-headline { flex-wrap:wrap }
.vw-tools { margin-left:auto }
.vw-root .vw-btn,.vw-root .vw-iconbtn,.vw-root .vw-back { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:0 15px; min-height:36px; font-size:13px; font-weight:500; text-align:center; line-height:1.4; border:1px solid var(--vw-line); background:var(--vw-surface); border-radius:8px; box-shadow:var(--vw-shadow); color:var(--vw-sub); flex:none; max-width:100% }
.vw-root .vw-iconbtn { padding:0; width:34px; min-height:34px; background:none; border-color:transparent; box-shadow:none }
.vw-root .vw-btn.is-sm { min-height:31px; padding:0 11px; font-size:12px; gap:5px; border-radius:7px }
.vw-root .vw-btn.is-danger { color:var(--vw-red); background:var(--vw-red-bg); border-color:color-mix(in srgb,var(--vw-red) 26%,transparent) }
.vw-root :is(.vw-btn,.vw-iconbtn):hover:enabled { color:var(--vw-blue); background:var(--vw-tint); border-color:transparent }
.vw-root .vw-btn.is-danger:hover:enabled { color:var(--vw-red); border-color:currentColor; background:var(--vw-red-bg) }
.vw-root .vw-btn.is-primary { color:var(--vw-on); background:var(--vw-btn); border-color:transparent; box-shadow:0 2px 4px #1e4c7014 }
.vw-root .vw-btn.is-primary:hover:enabled { color:var(--vw-on); background:var(--vw-hover) }
.vw-root :is(.vw-btn,.vw-iconbtn):disabled { background:var(--vw-code); color:var(--vw-muted); border-color:var(--vw-line); box-shadow:none }
.vw-dot { flex:none; width:6px; height:6px; border-radius:50%; background:currentColor }
.vw-spinner { display:inline-block; flex:none; width:1em; height:1em; border:2px solid currentColor; border-right-color:transparent; border-radius:50%; animation:vw-spin .9s linear infinite }
@keyframes vw-spin { to {transform:rotate(360deg)} }
.vw-hint,.vw-root p.vw-hint,.vw-field-hint { font-size:12px; color:var(--vw-muted); gap:5px; overflow-wrap:anywhere }
.vw-root .vw-alert { color:var(--vw-red); overflow-wrap:anywhere }
.vw-root .vw-warn { color:var(--vw-amber) }
.vw-root .vw-ok { color:var(--vw-green); gap:4px }
.vw-badge { display:inline-flex; align-items:center; justify-content:center; gap:5px; padding:3px 8px; font:500 12px/1.4 var(--vw-sans); background:var(--vw-side); color:var(--vw-sub); border-radius:5px }
.vw-badge.is-idle { color:var(--vw-blue); background:var(--vw-tint) }
.vw-badge.is-ok { color:var(--vw-green); background:var(--vw-green-bg) }
.vw-badge.is-warn { color:var(--vw-amber); background:var(--vw-amber-bg) }
.vw-badge.is-error { color:var(--vw-red); background:var(--vw-red-bg) }

/* 项目侧栏 */
.vw-rail { display:flex; flex:0 0 268px; flex-direction:column; min-width:0; min-height:0; overflow:hidden; background:var(--vw-side); border-right:1px solid var(--vw-line) }
.vw-rail-head { padding:26px 21px 20px; border-bottom:1px solid var(--vw-line) }
.vw-rail.is-collapsed { flex:0 0 56px; align-items:center }
.vw-rail-collapsed-head { display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; padding:14px 0 12px; border-bottom:1px solid var(--vw-line) }
.vw-rail-collapsed-foot { display:flex; flex-direction:column; align-items:center; gap:6px; width:100%; margin-top:auto; padding:12px 0; border-top:1px solid var(--vw-line) }
.vw-rail.is-collapsed .vw-iconbtn { width:38px; min-height:38px }
.vw-rail-toggle { margin-left:auto; width:30px; min-height:30px }
.vw-rail.is-collapsed .vw-rail-toggle { margin:0 }
.vw-brand { color:var(--vw-blue); gap:10px }
.vw-brand h1 { color:var(--vw-ink); font:700 22px/1.3 var(--vw-serif); letter-spacing:.035em }
.vw-rail-head .vw-brand-sub { font-size:12px; line-height:1.75; margin:11px 0 13px; color:var(--vw-muted); text-wrap:balance }
.vw-root .vw-engine { display:inline-flex; align-items:center; gap:8px; color:var(--vw-sub); font:500 12px/1.5 var(--vw-sans); border-radius:30px; background:var(--vw-surface); border:1px solid var(--vw-line); padding:5px 9px 5px 12px; overflow-wrap:anywhere }
.vw-engine .vw-dot { color:var(--vw-green); box-shadow:0 0 0 3px var(--vw-green-bg); width:7px; height:7px }
.vw-engine.is-error .vw-dot { color:var(--vw-red); box-shadow:0 0 0 3px var(--vw-red-bg) }
.vw-engine.is-warn .vw-dot { color:var(--vw-amber); box-shadow:0 0 0 3px var(--vw-amber-bg) }
.vw-root .vw-engine:hover { border-color:var(--vw-blue) }
.vw-rail-section { padding:11px 15px 7px 21px; font-size:13px; gap:8px }
.vw-rail-count { color:var(--vw-muted); font:500 12px/1.5 var(--vw-mono) }
.vw-rail-section .vw-iconbtn { margin-left:auto }
.vw-rail-section .vw-input { height:32px }
.vw-proj-list { overflow:auto; min-height:0; flex:1; padding:0 10px 12px; overscroll-behavior:contain }
.vw-root .vw-proj { display:flex; align-items:center; width:100%; min-height:62px; margin:0 0 3px; padding:10px; border-radius:9px; position:relative; gap:11px; text-align:left }
.vw-proj:hover { background:var(--vw-paper) }
.vw-proj.is-active { background:var(--vw-select); color:var(--vw-blue) }
.vw-proj.is-active:before { content:''; position:absolute; width:3px; height:32px; border-radius:2px; background:var(--vw-blue); left:0 }
.vw-thumb { position:relative; flex:none; display:grid; place-items:center; width:60px; height:36px; background:var(--vw-line); color:var(--vw-muted); border-radius:5px; overflow:hidden }
.vw-thumb img { position:absolute; inset:0; z-index:1; object-fit:cover; width:60px; height:36px }
.vw-proj-main { min-width:0; display:flex; flex:1; flex-direction:column; gap:4px }
.vw-proj-title,.vw-path span,.vw-root-path { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0 }
.vw-proj-title { font-size:13.5px; font-weight:550; line-height:20px }
.vw-proj-meta { color:var(--vw-muted); white-space:pre-wrap; font-size:12px; line-height:17px }
.vw-proj.is-active .vw-proj-meta { color:var(--vw-sub) }
.vw-proj-final { display:grid; place-items:center; width:15px; height:15px; border-radius:50%; border:1.3px solid var(--vw-green); color:var(--vw-green) }
.vw-proj-final svg { stroke-width:2.2 }
.vw-rail-foot { padding:16px; border-top:1px solid var(--vw-line); gap:10px }
.vw-rail-foot .vw-btn { min-height:40px; flex:1; font-size:14px }
.vw-rail-foot .vw-iconbtn,.vw-head-actions .vw-iconbtn { width:40px; min-height:40px; border:1px solid var(--vw-line); background:var(--vw-surface) }
.vw-rail-foot .vw-iconbtn svg { width:19px; height:19px }

/* 主视图 */
.vw-main { container:desk / inline-size; flex:1; min-width:0; overflow:hidden }
.vw-detail { --pad:clamp(22px,3.55cqw,54px); height:100%; display:flex; flex-direction:column; max-width:1520px; margin:auto }
.vw-head { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; padding:32px var(--pad) 0 }
.vw-head-main { flex:1; min-width:0 }
.vw-headline { gap:10px 18px }
.vw-root .vw-title { font:700 26px/1.35 var(--vw-serif); letter-spacing:.02em; overflow-wrap:anywhere }
.vw-chips { gap:6px }
.vw-path { display:flex; gap:7px; margin-top:10px; align-items:center; font:12px/18px var(--vw-mono); color:var(--vw-muted) }
.vw-head-actions .vw-iconbtn { width:36px; min-height:36px }
.vw-root .vw-back { display:none }
.vw-tabs { padding:13px var(--pad) 0; gap:28px; border-bottom:1px solid var(--vw-line) }
.vw-root .vw-tab { display:flex; align-items:center; gap:8px; justify-content:center; position:relative; padding:15px 6px 14px; color:var(--vw-muted); font-size:14px; font-weight:500 }
.vw-root .vw-tab:hover,.vw-root .vw-tab[aria-selected=true] { color:var(--vw-blue) }
.vw-root .vw-tab[aria-selected=true] { font-weight:650 }
.vw-tab[aria-selected=true]:after { position:absolute; content:''; height:2.5px; border-radius:3px; background:currentColor; bottom:-1px; left:0; right:0 }
.vw-body { flex:1; overflow:auto; padding:24px var(--pad) 32px; overscroll-behavior:contain }
.vw-flow,.vw-output { display:flex; flex-direction:column; gap:20px }
.vw-flow { min-height:100% }
.vw-pipeline,.vw-logcard,.vw-script,.vw-card,.vw-draft,.vw-preflight { background:var(--vw-surface); border:1px solid var(--vw-line); border-radius:14px; box-shadow:var(--vw-shadow); min-width:0 }
.vw-pipeline { overflow:hidden; flex:none }
.vw-scene { background:linear-gradient(90deg,var(--vw-scene) 21%,transparent 53%),var(--vw-scene) var(--vw-view) no-repeat right center; background-size:100% 100%,min(79%,752px) 100%; padding:23px 28px 24px }
.vw-cap { display:flex; align-items:center; gap:11px; color:var(--vw-sub); font-size:12px; font-weight:500 }
.vw-bars { display:flex; gap:3px }
.vw-bars i { width:18px; height:5px; border-radius:3px; background:color-mix(in srgb,var(--vw-blue) 16%,transparent) }
.vw-bars .done { background:var(--vw-blue) }
.vw-bars .running { background:var(--vw-blue); opacity:.55 }
.vw-bars .failed { background:var(--vw-red) }
.vw-current { margin:11px 0 4px; gap:12px }
.vw-current h3 { font:700 26px/1.35 var(--vw-serif); letter-spacing:.025em }
.vw-current .vw-badge,.vw-logjob .vw-badge { border-radius:30px; padding:3px 9px; gap:6px }
.vw-current .vw-badge.is-idle { background:var(--vw-select) }
.vw-scene .vw-note { font-size:13px; line-height:21px; color:var(--vw-sub); overflow-wrap:anywhere; max-width:49%; text-wrap:pretty }
.vw-scene .vw-row { margin-top:19px }
.vw-scene .vw-btn { min-height:37px; font-size:14px; padding:0 17px }
.vw-scene.is-failed .vw-note,.vw-scene.is-failed .vw-current { color:var(--vw-red) }
.vw-scene.is-failed .vw-note { font:12.5px/20px var(--vw-mono); max-height:60px; overflow:auto }
.vw-steps { display:flex; align-items:stretch; padding:19px 11px 20px; border-top:1px solid var(--vw-line) }
.vw-root .vw-step { flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; position:relative; text-align:center; gap:3px; border-radius:8px; color:var(--vw-sub); padding:3px 4px }
.vw-step:not(:first-child):before { content:''; position:absolute; right:calc(50% + 25px); width:calc(100% - 50px); top:18px; background:var(--vw-line); height:1.5px }
.vw-step.is-done:before,.vw-step.is-ready:before,.vw-step.is-running:before,.vw-step.is-failed:before { background:color-mix(in srgb,var(--vw-blue) 50%,var(--vw-line)) }
.vw-step-idx { display:grid; place-items:center; height:31px; width:31px; background:var(--vw-code); color:var(--vw-muted); border:1px solid var(--vw-line); border-radius:50%; font:600 14px/1 var(--vw-mono); margin-bottom:6px }
.vw-step strong { font-size:14px; font-weight:600; line-height:1.45; overflow-wrap:anywhere }
.vw-step-status { font-size:12px; line-height:1.5; color:var(--vw-muted) }
.vw-step.is-done .vw-step-idx { background:var(--vw-tint); border-color:transparent; color:var(--vw-blue) }
.vw-step-idx svg { stroke-width:2.4 }
.vw-step:is(.is-running,.is-ready) .vw-step-idx { background:var(--vw-btn); color:var(--vw-on); border-color:transparent; box-shadow:0 0 0 4px var(--vw-tint) }
.vw-step:is(.is-running,.is-ready) :is(strong,.vw-step-status),.vw-step:enabled:hover strong { color:var(--vw-blue) }
.vw-step:enabled:hover .vw-step-idx { outline:2px solid var(--vw-blue); outline-offset:2px }
.vw-step.is-failed .vw-step-idx { border-color:currentColor; background:var(--vw-red-bg) }
.vw-step.is-failed :is(.vw-step-idx,strong,.vw-step-status) { color:var(--vw-red) }
.vw-step.is-pending strong { color:var(--vw-muted) }
.vw-banner,.vw-preflight { padding:16px 20px; font-size:13px }
.vw-banner { border-radius:10px; display:flex; align-items:center; flex-wrap:wrap; gap:10px; color:var(--vw-amber); background:var(--vw-amber-bg) }
.vw-banner .vw-btn { margin-left:auto }
.vw-preflight-row { margin-top:12px; gap:7px 18px }
.vw-preflight-row strong { font-weight:550; min-width:116px }
.vw-preflight-row+.vw-preflight-row { border-top:1px solid var(--vw-line); padding-top:12px }

/* 运行记录与代码编辑器 */
.vw-logcard { position:relative; display:flex; flex-direction:column; flex:1 0 196px; min-height:196px; max-height:400px; overflow:hidden }
.vw-logcard-head,.vw-script-bar { padding:14px 21px; display:flex; align-items:center; flex-wrap:wrap; gap:10px 16px; min-height:58px; border-bottom:1px solid var(--vw-line) }
.vw-logcard-head h3 svg,.vw-file svg { color:var(--vw-blue) }
.vw-logjob { border-left:1px solid var(--vw-line); padding-left:16px; font-size:12px; gap:12px }
.vw-logjob code { font-size:13px; color:var(--vw-sub) }
.vw-logcard .vw-log,.vw-doctor .vw-log { background:var(--vw-code); color:var(--vw-sub); flex:1; overflow:auto; max-height:340px; white-space:pre-wrap; overflow-wrap:anywhere; font:12.5px/2 var(--vw-mono); padding:16px 22px; overscroll-behavior:contain; outline-offset:-3px }
.vw-log-line { display:block }
.vw-log-line b { color:var(--vw-blue); font-weight:550 }
.vw-log-time { color:var(--vw-muted); margin-right:12px }
.vw-log-line.ok,.vw-log-line.ok b { color:var(--vw-green) }
.vw-log-line.error,.vw-log-line.error b { color:var(--vw-red) }
.vw-logcard.is-expanded { position:absolute; inset:18px; z-index:3; max-height:none; box-shadow:0 0 0 200vmax var(--vw-mask) }
.vw-logcard.is-expanded .vw-log { max-height:none }
.vw-logcard .vw-log-truncated { color:var(--vw-amber); padding:7px 18px; background:var(--vw-amber-bg); font-size:12px }
.vw-tail { position:absolute; right:18px; bottom:12px }
.vw-caret { display:block; width:7px; height:15px; background:var(--vw-blue); margin-top:4px }
.vw-rail-empty,.vw-log-empty,.vw-empty,.vw-loading { flex:1; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; color:var(--vw-muted); font-size:13px; gap:6px; padding:22px; text-align:center; overflow-wrap:anywhere }
.vw-empty { gap:11px; min-height:280px }
.vw-empty>svg,.vw-loading { color:var(--vw-blue) }
.vw-empty h3,.vw-empty .vw-empty-title { font:700 23px/1.5 var(--vw-serif); color:var(--vw-ink) }
.vw-empty .vw-btn { margin-top:8px }
.vw-rail-empty,.vw-log-empty { font-size:12px; line-height:1.7 }
.vw-rail-empty { height:auto }
.vw-rail-empty strong,.vw-log-empty strong { font-size:14px; font-weight:550; color:var(--vw-sub) }
.vw-loading { flex-direction:row; gap:10px }
.vw-script { overflow:hidden }
.vw-script-bar { font-size:12px }
.vw-script-bar>span { flex:1; min-width:140px; overflow-wrap:anywhere }
.vw-file { font:600 14px/1.4 var(--vw-mono) }
.vw-code-area { display:grid; grid-template-columns:56px minmax(0,1fr); height:max(380px,calc(100cqh - 103px)); min-height:380px; resize:vertical; overflow:hidden; background:var(--vw-surface) }
.vw-root .vw-editor,.vw-root .vw-mirror,.vw-root .vw-gutter { padding:19px 20px; font:13px/24px var(--vw-mono); white-space:pre; tab-size:2; margin:0; border:0; height:100%; overflow:hidden; min-height:0; grid-area:1/2; font-variant-ligatures:none }
.vw-root .vw-gutter { grid-area:1/1; user-select:none; background:var(--vw-code); border-right:1px solid var(--vw-line); text-align:right; padding:19px 10px 19px 0; color:var(--vw-muted) }
.vw-root .vw-editor { resize:none; color:transparent; background:none; caret-color:var(--vw-ink); overflow:auto; width:100%; outline-offset:-2px; position:relative }
.vw-root .vw-editor::selection { color:transparent; background:color-mix(in srgb,var(--vw-blue) 20%,transparent) }
.vw-root .vw-editor::placeholder { color:var(--vw-muted); white-space:pre-wrap }
.vw-mirror { pointer-events:none; user-select:none }
.vw-key { color:var(--vw-blue) }
.vw-number { color:var(--vw-amber) }
.vw-string { color:var(--vw-green) }
.vw-editor-foot { display:flex; justify-content:space-between; gap:10px; font-size:12px; padding:10px 18px; border-top:1px solid var(--vw-line); color:var(--vw-muted) }

/* 作品与素材 */
.vw-reel { display:grid; gap:18px }
.vw-reel.has-info { grid-template-columns:minmax(0,1fr) minmax(218px,24%) }
.vw-card { padding:18px 20px 20px }
.vw-card-head,.vw-doctor-head { justify-content:space-between; margin-bottom:14px; gap:12px }
.vw-video,.vw-image,.vw-sheet { display:block; width:100%; border-radius:9px; overflow:hidden }
.vw-video { max-height:460px; background:#070e13; aspect-ratio:16/9; object-fit:contain }
.vw-root .vw-sheet { cursor:zoom-in; border:1px solid var(--vw-line) }
.vw-timing { color:var(--vw-muted); font-size:12px }
.vw-timing>strong { font:500 28px/1.45 var(--vw-mono); color:var(--vw-ink) }
.vw-arrays { margin:18px 0 12px; padding:12px 0; border-block:1px solid var(--vw-line) }
.vw-arrays>div { display:flex; justify-content:space-between; gap:8px; font:13px/2.2 var(--vw-mono); overflow-wrap:anywhere }
.vw-arrays strong { color:var(--vw-ink) }
.vw-draft summary { display:flex; align-items:center; gap:9px; padding:15px 20px; font-weight:600; cursor:pointer }
.vw-draft summary svg:last-child { margin-left:auto }
.vw-draft[open] summary svg:last-child { transform:rotate(180deg) }
.vw-draft .vw-card { border:none; padding-top:0 }
.vw-draft .vw-card-head { display:none }
.vw-files,.vw-review { display:flex; flex-direction:column; gap:6px; padding:10px 2px 2px; font-size:13px }
.vw-review-empty { display:flex; flex-direction:column; gap:6px; padding:10px 2px 2px; font-size:13px }
.vw-review-empty .vw-alert { margin:0 }
.vw-review-empty .vw-hint { margin:0 }
.vw-review { list-style:none; font-size:13px }
.vw-files li,.vw-review li { padding:12px 0; overflow-wrap:anywhere }
.vw-files li+li,.vw-review li+li { border-top:1px solid var(--vw-line) }
.vw-files li { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap }
.vw-review .vw-issue { margin-top:8px; padding-left:10px; border-left:3px solid var(--vw-amber); color:var(--vw-amber) }

/* 表单与弹层 */
.vw-overlay { position:absolute; z-index:10; inset:0; background:var(--vw-mask); display:grid; place-items:center; padding:22px; grid-template:100%/100%; backdrop-filter:blur(2px) }
.vw-modal { display:flex; flex-direction:column; background:var(--vw-surface); border-radius:16px; border:1px solid var(--vw-line); color:var(--vw-ink); box-shadow:0 20px 80px #071b3030; max-width:100%; max-height:100%; min-width:0; overflow:hidden; font-size:13px }
.vw-modal-head { padding:16px 21px 15px 25px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--vw-line) }
.vw-modal .vw-modal-title { font:700 22px/1.4 var(--vw-serif) }
.vw-modal-body,.vw-fields { display:flex; flex-direction:column; gap:17px; min-width:0 }
.vw-modal-body { padding:20px 25px 0; overflow:auto; overscroll-behavior:contain }
.vw-modal-body>.vw-image { flex:none; margin-bottom:20px }
.vw-setting-label,.vw-field-label { font-size:13px; font-weight:600 }
.vw-setting>.vw-setting-label { display:none }
.vw-enginecard { background:var(--vw-green-bg); color:var(--vw-green); gap:12px; padding:13px 16px; border-radius:9px }
.vw-enginecard.is-warn,.vw-install { background:var(--vw-amber-bg); color:var(--vw-amber) }
.vw-enginecard.is-error { background:var(--vw-red-bg); color:var(--vw-red) }
.vw-enginecard-text { display:grid; gap:3px; min-width:0 }
.vw-enginecard-path { color:var(--vw-sub); font:11.5px/1.5 var(--vw-mono); overflow-wrap:anywhere }
.vw-switch { padding:4px; gap:4px; background:var(--vw-code); border-radius:9px; flex-wrap:wrap }
.vw-switch button { flex:auto; text-align:center; color:var(--vw-muted); font-weight:500; padding:7px; border-radius:6px; font-size:13px }
.vw-switch button[aria-pressed=true] { color:var(--vw-blue); background:var(--vw-surface); box-shadow:0 1px 4px #1128301f }
.vw-field { display:flex; flex-direction:column; gap:6px; min-width:0 }
.vw-root .vw-input { border:1px solid var(--vw-edge); border-radius:7px; width:100%; min-width:0; height:37px; flex:0 0 auto; background:var(--vw-surface); padding:0 11px; color:var(--vw-ink); font-size:13px; text-overflow:ellipsis }
.vw-input::placeholder { color:var(--vw-muted) }
.vw-rail-section .vw-input,.vw-row .vw-input { flex:1 }
.vw-root-list:empty { display:none }
.vw-root-row,.vw-location { display:flex; gap:10px; align-items:center }
.vw-root-row { justify-content:space-between; background:var(--vw-code); padding:0 7px 0 12px; border-radius:6px }
.vw-root-row+.vw-root-row { margin-top:4px }
.vw-location,.vw-install { padding:14px; border-radius:9px; overflow-wrap:anywhere }
.vw-modal p.vw-location { background:var(--vw-tint); color:var(--vw-sub); padding:13px; font:12px/1.7 var(--vw-mono) }
.vw-install .vw-row { margin-top:12px }
.vw-install { margin-bottom:20px }
.vw-check { cursor:pointer; font-size:13px }
.vw-check input { accent-color:var(--vw-btn) }
.vw-setting-actions,.vw-new-actions { position:sticky; bottom:0; z-index:1; padding:16px 25px; margin:1px -25px 0; border-top:1px solid var(--vw-line); background:var(--vw-surface); justify-content:flex-end }
.vw-setting-actions .is-primary { margin-left:auto }
.vw-new-actions .vw-alert { margin-right:auto }
.vw-doctor .vw-log { max-height:180px; line-height:1.7; border-radius:8px; padding:12px }
.vw-toast { position:absolute; z-index:20; bottom:26px; left:50%; transform:translateX(-50%); padding:11px 21px; border-radius:24px; background:#152f3f; color:#fff; box-shadow:0 5px 28px #19334620; font-size:13px; max-width:85%; overflow-wrap:anywhere; border:1px solid #ffffff40; pointer-events:none }
@container desk (max-width:850px) {
  .vw-detail { --pad:22px }
  .vw-head { padding-top:21px }
  .vw-tabs { padding-top:6px }
  .vw-headline { gap:8px }
  .vw-root .vw-title { font-size:24px }
  .vw-head-actions { gap:6px }
  .vw-head-actions .vw-btn { padding:0 11px }
  .vw-body { padding-top:18px; padding-bottom:20px }
  .vw-scene { padding:20px; background-image:linear-gradient(90deg,var(--vw-scene) 24%,transparent 67%),var(--vw-view); background-size:100% 100%,85% 100%; background-position:center,right -25px center }
  .vw-scene .vw-note { max-width:55% }
  .vw-steps { padding:14px 7px }
  .vw-step strong { font-size:13px }
  .vw-logcard-head { padding:10px 14px; gap:9px }
  .vw-logjob { padding-left:10px; gap:8px }
  .vw-flow,.vw-output { gap:15px }
  .vw-reel.has-info { grid-template-columns:100% }
  .vw-timing { display:flex; align-items:center; flex-wrap:wrap; gap:14px }
  .vw-arrays { display:flex; gap:15px; padding:0; margin:0; border:0; flex-wrap:wrap }
  .vw-arrays>div { font-size:12px }
  .vw-timing>strong { font-size:19px }
}
@container desk (max-width:650px) {
  .vw-detail { --pad:18px }
  .vw-headline { flex-direction:column; align-items:flex-start }
  .vw-root .vw-title { font-size:22px }
  .vw-scene { background-size:100% 100%,90% 100%; background-image:linear-gradient(90deg,var(--vw-scene) 32%,transparent 70%),var(--vw-view) }
  .vw-scene .vw-note { max-width:59% }
  .vw-logcard-head .vw-logjob { order:3; width:100%; border-left:0; padding-left:0 }
  .vw-logcard .vw-log { font-size:12px; padding:12px 15px }
  .vw-script-bar { gap:9px; padding:12px }
  .vw-code-area { grid-template-columns:40px minmax(0,1fr) }
  .vw-root .vw-mirror,.vw-root .vw-editor { padding:12px }
  .vw-root .vw-gutter { padding-block:12px }
  .vw-current h3 { font-size:23px }
}
@container vw (max-width:840px) { .vw-rail { flex-basis:222px } .vw-thumb,.vw-thumb img { width:46px; height:32px } }
@container vw (max-width:730px) {
  .vw-rail { display:none }
  .vw-root.is-list .vw-rail { display:flex; flex:1 }
  .vw-root.is-list .vw-main { display:none }
  .vw-root .vw-back { display:flex; border:none; background:none; padding:0; color:var(--vw-blue); box-shadow:none; min-height:28px; margin-bottom:6px }
}
@container desk (max-width:525px) {
  .vw-head { flex-wrap:wrap; gap:8px }
  .vw-head-main { flex-basis:100% }
  .vw-head-actions { flex-wrap:wrap }
  .vw-tabs { gap:8px }
  .vw-root .vw-tab { font-size:13px; gap:4px }
  .vw-scene { background-position:center,right bottom; background-size:100% 100%,110% 120px; background-image:linear-gradient(180deg,var(--vw-scene) 44%,transparent 100%),var(--vw-view); padding:17px 16px 70px }
  .vw-scene .vw-note { max-width:100% }
  .vw-steps { flex-direction:column; padding:8px }
  .vw-root .vw-step { flex-direction:row; gap:10px; padding:7px }
  .vw-step-idx { width:25px; height:25px; font-size:12px; margin:0 }
  .vw-step-status { margin-left:auto }
  .vw-step:not(:first-child):before { display:none }
  .vw-overlay { padding:8px }
  .vw-modal-body { padding:15px 16px 0 }
  .vw-setting-actions,.vw-new-actions { margin:0 -16px; padding:12px 16px }
  .vw-root .vw-editor,.vw-root .vw-mirror { font-size:12px }
}
@media(prefers-reduced-motion:reduce){ .vw-root * { animation:none!important;transition:none!important } }
@media(forced-colors:active){ .vw-root .vw-editor { color:CanvasText } .vw-root .vw-mirror { visibility:hidden } }
.vw-root .vw-step.is-unavailable .vw-step-idx { border-style:dashed }
.vw-terminal-placeholder { padding:12px; background:var(--vw-code) }
.vw-root .vw-btn.is-primary.is-running { background:var(--vw-tint); color:var(--vw-blue) }
.vw-current .vw-finished { color:var(--vw-green) }
.vw-steps:has(.vw-step:nth-child(4):last-child),.vw-steps:has(.vw-step:nth-child(3):last-child) { padding-inline:5% }
.vw-body { container-type:size }
.vw-root .vw-mirror { overflow:scroll; scrollbar-color:transparent transparent }
.vw-root .vw-editor { scrollbar-color:color-mix(in srgb,var(--vw-muted) 45%,transparent) transparent }
.vw-root .vw-log-empty { min-height:120px }
.vw-root .vw-rail-empty { text-wrap:pretty }
.vw-setting-actions>.vw-alert { flex-basis:100% }
.vw-root .vw-loading { color:var(--vw-muted) }
.vw-root .vw-step:focus-visible { outline-offset:0 }
@container desk (max-width:650px) {
  .vw-scene .vw-btn { font-size:13px; padding:0 11px }
  .vw-scene .vw-note { font-size:12.5px }
  .vw-head-actions .vw-btn { max-width:175px }
  .vw-preflight-row { gap:8px }
  .vw-preflight-row strong { min-width:0 }
}
@container desk (max-width:525px) { .vw-scene .vw-note { max-width:none } }
 .vw-modal-body>div { flex-shrink:0 }
`
    return { inject: ['slots', 'locale'], apply }
  },
})
