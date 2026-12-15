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
