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
