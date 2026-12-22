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
