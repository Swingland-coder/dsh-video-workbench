/* 左侧栏：品牌 + 引擎状态 + 工程列表 + 底部操作。 */

function ProjectRow({ project, active, onSelect }) {
  const unit = T(VW_UNIT_KEY[project.mode] || 'unit.beats')
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-proj' + (active ? ' is-active' : ''),
      onClick: () => onSelect(project.dir),
      title: project.dir,
    },
    h(
      'span',
      { className: 'vw-thumb' },
      project.contactMtime
        ? h('img', { src: vwFileUrl(project.dir, 'contact.jpg', project.contactMtime), alt: '' })
        : h(Icon, { name: 'film', size: 16 }),
    ),
    h(
      'span',
      { className: 'vw-proj-main' },
      h(
        'span',
        { className: 'vw-proj-title' },
        project.title || project.name,
      ),
      h(
        'span',
        { className: 'vw-proj-meta' },
        h('span', { className: 'vw-proj-mode' }, T(VW_MODE_KEY[project.mode] || project.mode)),
        h('span', { className: 'vw-proj-sep' }, '·'),
        h(
          'span',
          null,
          project.pending ? T('rail.pending') : T('head.units', { n: project.count, unit }),
        ),
        project.final ? h('span', { className: 'vw-proj-final', title: T('output.final') }, h(Icon, { name: 'check', size: 11 })) : null,
        project.scriptError ? h('span', { className: 'vw-proj-err', title: project.scriptError }, '!') : null,
      ),
    ),
  )
}

function ProjectList({ state, selectedDir, onSelect, onNew, onSettings }) {
  const projects = state?.projects ?? []
  const engine = state?.engine
  return h(
    'aside',
    { className: 'vw-rail' },
    h(
      'div',
      { className: 'vw-rail-head' },
      h(
        'div',
        { className: 'vw-brand' },
        h('span', { className: 'vw-brand-mark' }, h(BrandMark, { size: 28 })),
        h(
          'div',
          { className: 'vw-brand-text' },
          h('h1', { className: 'vw-brand-title' }, T('app.title')),
          h('p', { className: 'vw-brand-sub' }, T('app.subtitle')),
        ),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'vw-engine' + (engine?.ok ? (engine.deps ? '' : ' is-warn') : ' is-error'),
          onClick: onSettings,
          title: engine?.ok ? engine.dir : (engine?.tried || []).map((item) => item.path).join('\n'),
        },
        h('i', { className: 'vw-dot' }),
        h(
          'span',
          { className: 'vw-engine-text' },
          engine?.ok
            ? `${T('rail.engine.ok', { version: engine.version || '?' })}${engine.deps ? '' : ' · ' + T('rail.engine.deps')}`
            : T('rail.engine.missing'),
        ),
      ),
    ),
    h(
      'div',
      { className: 'vw-rail-section' },
      h('span', { className: 'vw-rail-label' }, T('rail.projects')),
      h('span', { className: 'vw-rail-count' }, T('rail.count', { n: projects.length })),
    ),
    h(
      'div',
      { className: 'vw-proj-list' },
      projects.length
        ? projects.map((project) =>
            h(ProjectRow, {
              key: project.dir,
              project,
              active: project.dir === selectedDir,
              onSelect,
            }),
          )
        : h(
            'div',
            { className: 'vw-rail-empty' },
            h(Icon, { name: 'film', size: 22 }),
            h('p', { className: 'vw-rail-empty-title' }, T('rail.empty.title')),
            h('p', { className: 'vw-rail-empty-hint' }, T('rail.empty.hint')),
          ),
    ),
    h(
      'div',
      { className: 'vw-rail-foot' },
      h(
        Btn,
        { variant: 'primary', onClick: onNew, title: T('rail.new') },
        h(Icon, { name: 'plus', size: 14 }),
        h('span', null, T('rail.new')),
      ),
      h(IconBtn, { icon: 'settings', title: T('rail.settings'), onClick: onSettings }),
    ),
  )
}
