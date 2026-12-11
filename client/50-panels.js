/* 顶部面板：设置、新建工程、安装引擎确认。 */

function SettingsPanel({ state, onSave, onClose }) {
  const [engine, setEngine] = useState(state?.settings?.engine || '')
  const [roots, setRoots] = useState(state?.settings?.roots || [])
  const [rootInput, setRootInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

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
    'div',
    { className: 'vw-panel' },
    h(
      'div',
      { className: 'vw-panel-head' },
      h('h3', null, T('settings.title')),
      h(Btn, { size: 'sm', onClick: onClose }, T('action.close')),
    ),
    h(
      Field,
      { label: T('settings.engine'), hint: T('settings.engineHint') },
      h(Input, { value: engine, onChange: setEngine, placeholder: T('settings.enginePh') }),
    ),
    h(
      Field,
      { label: T('settings.roots') },
      h(
        'div',
        { className: 'vw-root-list' },
        roots.length
          ? roots.map((root) =>
              h(
                'div',
                { key: root, className: 'vw-root-row' },
                h('span', null, root),
                h(Btn, { size: 'sm', onClick: () => removeRoot(root) }, T('action.remove')),
              ),
            )
          : h('p', { className: 'vw-hint' }, T('list.noRoots')),
      ),
      h(
        'div',
        { className: 'vw-row' },
        h(Input, { value: rootInput, onChange: setRootInput, placeholder: T('list.rootPh') }),
        h(Btn, { onClick: addRoot }, T('action.add')),
      ),
    ),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: save, disabled: busy }, T('action.save')),
      message ? h('span', { className: 'vw-hint' }, message) : null,
    ),
  )
}

function NewProjectPanel({ onCreate, onClose }) {
  const [source, setSource] = useState('')
  const [dir, setDir] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const create = async () => {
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
    'div',
    { className: 'vw-panel' },
    h(
      'div',
      { className: 'vw-panel-head' },
      h('h3', null, T('new.title')),
      h(Btn, { size: 'sm', onClick: onClose }, T('action.close')),
    ),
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
      h(Btn, { variant: 'primary', onClick: create, disabled: busy || !source.trim() || !dir.trim() }, T('action.create')),
      message ? h('span', { className: 'vw-alert' }, message) : null,
    ),
  )
}

function ConfirmInstall({ onConfirm, onCancel }) {
  return h(
    'div',
    { className: 'vw-confirm' },
    h('p', null, T('confirm.install')),
    h(
      'div',
      { className: 'vw-row' },
      h(Btn, { variant: 'primary', onClick: onConfirm }, T('action.install')),
      h(Btn, { onClick: onCancel }, T('action.cancel')),
    ),
  )
}
