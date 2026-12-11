/* 工程详情：台本编辑、流水线运行与日志、产物预览。 */

function ScriptTab({ detail, onSave, onRun }) {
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
      h('span', { className: 'vw-file' }, detail.scriptFile),
      problem ? h('span', { className: 'vw-alert' }, problem) : dirty ? h('span', { className: 'vw-hint' }, T('script.dirty')) : null,
      h(Btn, { size: 'sm', onClick: () => onRun('check', ['.']), disabled: dirty }, T('step.check')),
      h(
        Btn,
        { size: 'sm', variant: 'primary', onClick: save, disabled: !dirty || !!problem || saving },
        saving ? '…' : T('script.save'),
      ),
    ),
    h('textarea', {
      className: 'vw-editor',
      value: text,
      spellCheck: false,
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

function jobLabel(job) {
  if (job.status === 'running') return T('pipeline.running')
  if (job.status === 'done') return T('pipeline.done')
  if (job.status === 'cancelled') return T('pipeline.cancelled')
  return T('pipeline.failed', { code: job.code ?? '?' })
}

function PipelineTab({ detail, job, onRun, onCancel }) {
  const steps = VW_STEPS[detail.mode] || []
  const running = job?.status === 'running'
  const logRef = useRef(null)

  useEffect(() => {
    const node = logRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [job?.log])

  return h(
    'div',
    { className: 'vw-pipeline' },
    h('p', { className: 'vw-hint' }, T('pipeline.hint')),
    h(
      'div',
      { className: 'vw-steps' },
      steps.map((step, index) =>
        h(
          Btn,
          { key: step.cmd + ':' + index, onClick: () => onRun(step.cmd, step.args), disabled: running },
          T(step.label),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-job' },
      h(
        'div',
        { className: 'vw-job-head' },
        job
          ? h('span', { className: 'vw-job-title' }, job.title)
          : h('span', { className: 'vw-hint' }, T('pipeline.empty')),
        job ? h(Badge, { tone: jobTone(job) }, jobLabel(job)) : null,
        running ? h(Btn, { size: 'sm', variant: 'danger', onClick: onCancel }, T('action.cancel')) : null,
      ),
      h('pre', { className: 'vw-log', ref: logRef }, job?.log || ''),
      job?.truncated ? h('p', { className: 'vw-hint' }, T('pipeline.truncated')) : null,
    ),
  )
}

function ArtifactsTab({ detail }) {
  const dir = detail.dir
  const timeline = detail.timeline
  const review = detail.review
  const hasMedia = detail.final || detail.draft || detail.contactMtime || timeline || review

  return h(
    'div',
    { className: 'vw-artifacts' },
    hasMedia ? null : h('p', { className: 'vw-hint' }, T('artifacts.none')),
    detail.final
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, `${T('artifacts.final')} · ${vwFormatBytes(detail.final.bytes)}`),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/final.mp4') }),
        )
      : null,
    detail.draft
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.draft')),
          h('video', { className: 'vw-video', controls: true, preload: 'metadata', src: vwFileUrl(dir, 'out/draft.mp4') }),
        )
      : null,
    detail.contactMtime
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.contact')),
          h('img', {
            className: 'vw-image',
            src: `${vwFileUrl(dir, 'contact.jpg')}&t=${detail.contactMtime}`,
            alt: T('artifacts.contact'),
          }),
        )
      : null,
    timeline
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.timeline')),
          h(
            'p',
            { className: 'vw-hint' },
            T('artifacts.seconds', {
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
          detail.snapCount ? h('p', { className: 'vw-hint' }, T('artifacts.snapCount', { n: detail.snapCount })) : null,
        )
      : null,
    review
      ? h(
          'section',
          { className: 'vw-card' },
          h('h3', null, T('artifacts.review')),
          h('p', { className: 'vw-hint' }, T('review.items', { total: review.total, failed: review.failed })),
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
                    item.ok === true ? T('review.ok') : item.ok === false ? T('review.fail') : T('review.error'),
                  ),
                  item.score !== null ? h('span', { className: 'vw-hint' }, T('review.score', { score: item.score })) : null,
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
      h('h3', null, T('artifacts.files')),
      h(
        'ul',
        { className: 'vw-files' },
        (detail.files || []).map((file) =>
          h(
            'li',
            { key: file.name },
            h('span', null, file.name),
            h('span', { className: 'vw-hint' }, `${vwFormatBytes(file.bytes)} · ${vwFormatTime(file.mtime)}`),
          ),
        ),
      ),
    ),
  )
}

function ProjectDetail({ detail, tab, setTab, job, onRun, onCancel, onSave, onRefresh }) {
  return h(
    'div',
    { className: 'vw-detail' },
    h(
      'div',
      { className: 'vw-detail-head' },
      h(
        'div',
        { className: 'vw-detail-title' },
        h('h2', null, detail.title || detail.name),
        h(Badge, { tone: detail.mode }, T(VW_MODE_LABEL[detail.mode] || detail.mode)),
        detail.count
          ? h('span', { className: 'vw-hint' }, `${detail.count} ${T(VW_UNIT_LABEL[detail.mode] || '')}`)
          : null,
        detail.aspect ? h(Badge, null, detail.aspect) : null,
      ),
      h(
        'div',
        { className: 'vw-detail-sub' },
        h('span', { className: 'vw-path', title: detail.dir }, detail.dir),
        h(Btn, { size: 'sm', onClick: onRefresh }, T('action.refresh')),
      ),
    ),
    h(
      'div',
      { className: 'vw-tabs', role: 'tablist' },
      ['script', 'pipeline', 'artifacts'].map((id) =>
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
          T('tab.' + id),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-detail-body' },
      tab === 'script'
        ? h(ScriptTab, { detail, onSave, onRun })
        : tab === 'pipeline'
          ? h(PipelineTab, { detail, job, onRun, onCancel })
          : h(ArtifactsTab, { detail }),
    ),
  )
}
