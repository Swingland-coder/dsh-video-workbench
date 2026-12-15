/* 工程详情：流程（步骤 + 日志）、台本编辑、产物预览。 */

function ScriptTab({ detail, onSave }) {
  const [text, setText] = useState(detail.scriptText || '')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setText(detail.scriptText || '')
  }, [detail.dir, detail.scriptFile, detail.mtime])

  const dirty = text !== (detail.scriptText || '')
  let problem = ''
  if (detail.scriptError) {
    problem = T('script.parseError', { message: detail.scriptError })
  } else if (dirty) {
    try {
      JSON.parse(text)
    } catch (err) {
      problem = T('script.invalid', { message: err.message })
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      await onSave(text)
    } finally {
      setSaving(false)
    }
  }

  return h(
    'div',
    { className: 'vw-script' },
    h(
      'div',
      { className: 'vw-script-bar' },
      h('span', { className: 'vw-file' }, h(Icon, { name: 'terminal', size: 14 }), detail.scriptFile),
      problem
        ? h('span', { className: 'vw-alert' }, problem)
        : dirty
          ? h('span', { className: 'vw-dirty' }, T('script.dirty'))
          : h(
              'span',
              { className: detail.pending ? 'vw-dirty' : 'vw-hint' },
              detail.pending ? T('script.pending') : T('script.hint'),
            ),
      h(
        Btn,
        { variant: 'primary', onClick: save, disabled: !dirty || !!problem || saving, size: 'sm' },
        saving ? '…' : T('script.save'),
      ),
    ),
    h('textarea', {
      className: 'vw-editor',
      value: text,
      spellCheck: false,
      placeholder: detail.pending ? T('script.pending') : '',
      onChange: (event) => setText(event.target.value),
    }),
  )
}

function jobTone(job) {
  if (job.status === 'done') return 'ok'
  if (job.status === 'failed') return 'error'
  if (job.status === 'cancelled') return 'warn'
  return 'idle'
}

function jobStatusText(job) {
  if (job.status === 'running') return T('flow.status.running')
  if (job.status === 'done') return T('flow.status.done')
  if (job.status === 'failed') return T('flow.status.failed')
  return T('flow.status.pending')
}

function StepCard({ step, index, state, disabled, onClick }) {
  const label = T(step.label)
  const desc = T(step.desc)
  const statusIcon =
    state === 'running' ? h(Spinner) : state === 'done' ? h(Icon, { name: 'check', size: 15 }) : null
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-step is-' + state,
      onClick,
      disabled,
      title: desc,
    },
    h(
      'span',
      { className: 'vw-step-top' },
      h('span', { className: 'vw-step-idx' }, String(index + 1)),
      h('span', { className: 'vw-step-label' }, label),
      h('span', { className: 'vw-step-state' }, statusIcon),
    ),
    h('span', { className: 'vw-step-desc' }, desc),
    h('span', { className: 'vw-step-foot' }, T('flow.status.' + state)),
  )
}

function FlowTab({
  detail,
  state,
  job,
  results,
  onRun,
  onCancel,
  onCopyLog,
  copied,
  onGoScript,
  modelAvailable,
  skipSee,
  onSkipSee,
  onInstallDeps,
  onOpenSettings,
  sessionBusy,
  onKickoffSession,
}) {
  const steps = vwStepsFor(detail, modelAvailable)
  const states = vwStepStates(detail, results, job?.projectDir === detail.dir ? job : null, modelAvailable)
  const running = job?.status === 'running' && job.projectDir === detail.dir
  const engine = state?.engine
  const depsOk = engine?.deps !== false
  const modelOk = engine?.model !== false
  const installing = job?.cmd === 'engine' && job?.status === 'running'
  const nextIndex = states.findIndex((state) => state === 'ready')
  const logRef = useRef(null)

  useEffect(() => {
    const node = logRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [job?.log])

  const runStep = (index) => {
    const step = steps[index]
    if (step) onRun(step.cmd, ['.'])
  }

  return h(
    'div',
    { className: 'vw-flow' },
    engine?.ok && (!depsOk || !modelOk)
      ? h(
          'div',
          { className: 'vw-preflight' },
          h('div', { className: 'vw-preflight-title' }, T('preflight.title')),
          h(
            'div',
            { className: 'vw-preflight-row' },
            h('span', { className: 'vw-preflight-name' }, T('preflight.deps')),
            depsOk
              ? h('span', { className: 'vw-ok' }, h(Icon, { name: 'check', size: 13 }), T('preflight.depsOk'))
              : h('span', { className: 'vw-warn' }, T('preflight.depsMissing')),
            !depsOk
              ? h(
                  Btn,
                  { variant: 'primary', size: 'sm', onClick: onInstallDeps, disabled: installing || job?.status === 'running' },
                  T('preflight.installDeps'),
                )
              : null,
          ),
          h(
            'div',
            { className: 'vw-preflight-row' },
            h('span', { className: 'vw-preflight-name' }, T('preflight.visual')),
            modelOk
              ? h('span', { className: 'vw-ok' }, h(Icon, { name: 'check', size: 13 }), T('preflight.visualOk'))
              : skipSee
                ? h(
                    'span',
                    { className: 'vw-preflight-skipped' },
                    T('preflight.skipped'),
                    h(Btn, { size: 'sm', onClick: () => onSkipSee(false) }, T('preflight.unskip')),
                  )
                : h(
                    'span',
                    { className: 'vw-warn vw-preflight-actions' },
                    T('preflight.visualMissing'),
                    h(Btn, { size: 'sm', onClick: onOpenSettings }, T('preflight.configure')),
                    h(Btn, { size: 'sm', onClick: () => onSkipSee(true) }, T('preflight.skip')),
                  ),
          ),
        )
      : null,
    detail.pending
      ? h(
          'div',
          { className: 'vw-pending' },
          h(Icon, { name: 'spark', size: 16 }),
          h('span', { className: 'vw-pending-text' }, T('flow.pending')),
          h(Btn, { variant: 'primary', size: 'sm', onClick: onGoScript }, T('flow.goScript')),
          h(Btn, { size: 'sm', onClick: onKickoffSession, disabled: sessionBusy }, T('session.kickoff')),
        )
      : null,
    h('p', { className: 'vw-flow-hint' }, T('flow.hint')),
    h(
      'div',
      { className: 'vw-steps' },
      steps.map((step, index) =>
        h(StepCard, {
          key: step.cmd + ':' + index,
          step,
          index,
          state: states[index] || 'pending',
          disabled: running || !depsOk,
          onClick: () => runStep(index),
        }),
      ),
    ),
    h(
      'div',
      { className: 'vw-flow-actions' },
      running
        ? h(
            'button',
            { type: 'button', className: 'vw-next is-running', disabled: true },
            h(Spinner),
            h('span', null, T('flow.running', { label: T(steps[states.indexOf('running')]?.label || '') })),
          )
        : nextIndex >= 0
          ? h(
              'button',
              { type: 'button', className: 'vw-next', onClick: () => runStep(nextIndex), disabled: !depsOk },
              h(Icon, { name: 'play', size: 13 }),
              h('span', null, T('flow.next', { label: T(steps[nextIndex].label) })),
            )
          : h(
              'span',
              { className: 'vw-all-done' },
              h(Icon, { name: 'check', size: 15 }),
              h('span', null, T('flow.allDone')),
            ),
    ),
    h(
      'div',
      { className: 'vw-logcard' },
      h(
        'div',
        { className: 'vw-logcard-head' },
        h('span', { className: 'vw-logcard-title' }, T('flow.log')),
        job
          ? h(
              'span',
              { className: 'vw-logjob' },
              h('code', null, job.title),
              h(Badge, { tone: jobTone(job) }, jobStatusText(job)),
              h('span', { className: 'vw-hint' }, T('flow.elapsed', { s: vwElapsed(job) })),
              job.status === 'failed' ? h('span', { className: 'vw-hint' }, T('flow.exit', { code: job.code ?? '?' })) : null,
            )
          : null,
        job?.log
          ? h(
              Btn,
              { size: 'sm', onClick: onCopyLog, title: T('flow.copy') },
              h(Icon, { name: 'copy', size: 12 }),
              h('span', null, copied ? T('flow.copied') : T('flow.copy')),
            )
          : null,
        job?.status === 'running'
          ? h(
              Btn,
              { size: 'sm', variant: 'danger', onClick: onCancel },
              h(Icon, { name: 'stop', size: 12 }),
              h('span', null, T('flow.cancel')),
            )
          : null,
      ),
      job
        ? h('pre', { className: 'vw-log', ref: logRef }, job.log || '')
        : h(
            'div',
            { className: 'vw-log-empty' },
            h('p', { className: 'vw-log-empty-title' }, T('flow.empty')),
            h('p', { className: 'vw-hint' }, T('flow.emptyHint')),
          ),
      job?.truncated ? h('p', { className: 'vw-log-truncated' }, T('flow.truncated')) : null,
    ),
  )
}

function OutputTab({ detail }) {
  const dir = detail.dir
  const timeline = detail.timeline
  const review = detail.review
  const hasMedia = detail.final || detail.draft || detail.contactMtime || timeline || review

  if (!hasMedia) {
    return h(
      'div',
      { className: 'vw-output-empty' },
      h(Icon, { name: 'image', size: 26 }),
      h('p', { className: 'vw-output-empty-title' }, T('output.none')),
      h('p', { className: 'vw-hint' }, T('output.noneHint')),
    )
  }

  return h(
    'div',
    { className: 'vw-output' },
    detail.final
      ? h(
          'section',
          { className: 'vw-card' },
          h(
            'div',
            { className: 'vw-card-head' },
            h('h3', null, T('output.final')),
            h('span', { className: 'vw-hint' }, vwFormatBytes(detail.final.bytes)),
          ),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/final.mp4', detail.final.mtime) }),
        )
      : null,
    detail.draft
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.draft')), h('span', { className: 'vw-hint' }, vwFormatBytes(detail.draft.bytes))),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/draft.mp4', detail.draft.mtime) }),
        )
      : null,
    detail.contactMtime
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.contact'))),
          h('img', {
            className: 'vw-image',
            src: vwFileUrl(dir, 'contact.jpg', detail.contactMtime),
            alt: T('output.contact'),
          }),
        )
      : null,
    timeline
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.timeline'))),
          h(
            'p',
            { className: 'vw-hint' },
            T('output.seconds', {
              seconds: timeline.seconds,
              fps: timeline.fps,
              width: timeline.width,
              height: timeline.height,
            }),
          ),
          h(
            'div',
            { className: 'vw-chips' },
            Object.entries(timeline.arrays || {}).map(([key, count]) => h(Badge, { key }, `${key} · ${count}`)),
          ),
          detail.snapCount ? h('p', { className: 'vw-hint' }, T('output.snapCount', { n: detail.snapCount })) : null,
        )
      : null,
    review
      ? h(
          'section',
          { className: 'vw-card' },
          h('div', { className: 'vw-card-head' }, h('h3', null, T('output.review')), h('span', { className: 'vw-hint' }, T('output.reviewSummary', { total: review.total, failed: review.failed }))),
          h(
            'ul',
            { className: 'vw-review' },
            review.items.map((item, index) =>
              h(
                'li',
                { key: `${item.id}:${index}`, className: 'vw-review-item' },
                h(
                  'span',
                  { className: 'vw-review-head' },
                  h('strong', null, item.id || '—'),
                  h(
                    Badge,
                    { tone: item.ok === true ? 'ok' : item.ok === false ? 'error' : 'warn' },
                    item.ok === true ? T('output.reviewOk') : item.ok === false ? T('output.reviewFail') : T('output.reviewError'),
                  ),
                  item.score !== null ? h('span', { className: 'vw-hint' }, T('output.score', { score: item.score })) : null,
                ),
                item.error ? h('p', { className: 'vw-alert' }, item.error) : null,
                (item.issues || []).map((issue, key) =>
                  h('p', { key, className: 'vw-issue' }, `[${issue.kind}] ${issue.detail}`),
                ),
              ),
            ),
          ),
        )
      : null,
    h(
      'section',
      { className: 'vw-card' },
      h('div', { className: 'vw-card-head' }, h('h3', null, T('output.files'))),
      h(
        'ul',
        { className: 'vw-files' },
        (detail.files || []).map((file) =>
          h(
            'li',
            { key: file.name },
            h('span', { className: 'vw-file-name' }, file.name),
            h('span', { className: 'vw-hint' }, `${vwFormatBytes(file.bytes)} · ${vwFormatTime(file.mtime)}`),
          ),
        ),
      ),
    ),
  )
}

function ProjectDetail({
  detail,
  state,
  tab,
  setTab,
  job,
  results,
  onRun,
  onCancel,
  onSave,
  onRefresh,
  onCopyLog,
  copied,
  skipSee,
  onSkipSee,
  onInstallDeps,
  onOpenSettings,
  hasSession,
  sessionBusy,
  onOpenSession,
  onKickoffSession,
  onFreshSession,
}) {
  const projectJob = job && job.projectDir === detail.dir ? job : null
  const modelAvailable = state?.engine?.model !== false
  const unit = T(VW_UNIT_KEY[detail.mode] || 'unit.beats')
  return h(
    'div',
    { className: 'vw-detail' },
    h(
      'div',
      { className: 'vw-head' },
      h(
        'div',
        { className: 'vw-head-main' },
        h('h2', { className: 'vw-title' }, detail.title || detail.name),
        h(
          'div',
          { className: 'vw-chips' },
          h(Badge, { tone: detail.mode }, T(VW_MODE_KEY[detail.mode] || detail.mode)),
          detail.aspect ? h(Badge, null, detail.aspect) : null,
          detail.count ? h(Badge, null, T('head.units', { n: detail.count, unit })) : null,
        ),
        h('div', { className: 'vw-path', title: detail.dir }, detail.dir),
      ),
      h(
        'div',
        { className: 'vw-head-actions' },
        hasSession
          ? h(Btn, { size: 'sm', onClick: onOpenSession, disabled: sessionBusy }, h(Icon, { name: 'terminal', size: 13 }), h('span', null, T('session.open')))
          : h(Btn, { size: 'sm', onClick: onKickoffSession, disabled: sessionBusy }, h(Icon, { name: 'terminal', size: 13 }), h('span', null, T('session.create'))),
        h(IconBtn, { icon: 'refresh', title: T('head.refresh'), onClick: onRefresh }),
      ),
    ),
    !state?.engine?.ok
      ? h(
          'div',
          { className: 'vw-banner' },
          h(Icon, { name: 'spark', size: 16 }),
          h('span', null, T('settings.noEngine')),
        )
      : state.engine.deps === false
        ? h(
            'div',
            { className: 'vw-banner' },
            h(Icon, { name: 'spark', size: 16 }),
            h('span', null, T('flow.depsBanner')),
          )
        : null,
    h(
      'div',
      { className: 'vw-tabs', role: 'tablist' },
      ['flow', 'script', 'output'].map((id) =>
        h(
          'button',
          {
            key: id,
            type: 'button',
            role: 'tab',
            'aria-selected': tab === id,
            className: 'vw-tab' + (tab === id ? ' is-active' : ''),
            onClick: () => setTab(id),
          },
          T('tabs.' + id),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-body' },
      tab === 'flow'
        ? h(FlowTab, {
            detail,
            job: projectJob,
            results,
            onRun,
            onCancel,
            onCopyLog,
            copied,
            onGoScript: () => setTab('script'),
            modelAvailable,
            skipSee,
            onSkipSee,
            onInstallDeps,
            onOpenSettings,
            sessionBusy,
            onKickoffSession,
            state,
          })
        : tab === 'script'
          ? h(ScriptTab, { detail, onSave })
          : h(OutputTab, { detail }),
    ),
  )
}
