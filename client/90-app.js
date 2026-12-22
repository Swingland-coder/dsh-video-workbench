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
