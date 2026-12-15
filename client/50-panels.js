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
