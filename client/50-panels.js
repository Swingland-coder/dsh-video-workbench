/* 弹层：设置（引擎 / 扫描目录 / 环境体检 / 安装引擎）与新建工程。 */

function SettingsPanel({ state, onSave, onClose, onDoctor, onInstall, job }) {
  const [engine, setEngine] = useState(state?.settings?.engine || '')
  const [roots, setRoots] = useState(state?.settings?.roots || [])
  const [rootInput, setRootInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmInstall, setConfirmInstall] = useState(false)
  const current = state?.engine
  const doctor = job && job.cmd === 'doctor' ? job : null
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
      await onSave({ engine, roots })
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
  )
}

function NewProjectPanel({ onCreate, onClose }) {
  const [source, setSource] = useState('')
  const [dir, setDir] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const create = async () => {
    if (!source.trim() || !dir.trim()) {
      setMessage(T('new.required'))
      return
    }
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
    Modal,
    { title: T('new.title'), onClose, width: '520px' },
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
      h(Btn, { variant: 'primary', onClick: create, disabled: busy }, T('new.create')),
      h(Btn, { onClick: onClose }, T('new.cancel')),
      message ? h('span', { className: 'vw-alert' }, message) : null,
    ),
  )
}
