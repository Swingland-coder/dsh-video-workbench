/* 工程列表：扫描根目录 + 工程行。 */

function ProjectRow({ project, active, roots, onSelect }) {
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-project' + (active ? ' is-active' : ''),
      onClick: () => onSelect(project.dir),
      title: project.dir,
    },
    h(
      'div',
      { className: 'vw-project-top' },
      h('span', { className: 'vw-project-name' }, project.title || project.name),
      h(Badge, { tone: project.mode }, T(VW_MODE_LABEL[project.mode] || project.mode)),
    ),
    h(
      'div',
      { className: 'vw-project-sub' },
      h('span', { className: 'vw-project-path' }, vwShortPath(roots, project.dir)),
      project.count
        ? h('span', { className: 'vw-project-count' }, `${project.count} ${T(VW_UNIT_LABEL[project.mode] || '')}`)
        : null,
      h(
        'span',
        { className: 'vw-dots' },
        h('i', { className: 'vw-dot' + (project.timelineMtime ? ' is-ok' : ''), title: T('artifacts.timeline') }),
        h('i', { className: 'vw-dot' + (project.contactMtime ? ' is-ok' : ''), title: T('artifacts.contact') }),
        h('i', { className: 'vw-dot' + (project.final ? ' is-ok' : ''), title: T('artifacts.final') }),
        project.scriptError ? h('i', { className: 'vw-dot is-error', title: project.scriptError }) : null,
      ),
    ),
  )
}

function ProjectList({ state, selectedDir, onSelect }) {
  const projects = state?.projects ?? []
  const roots = state?.roots ?? []
  return h(
    'div',
    { className: 'vw-list' },
    h(
      'div',
      { className: 'vw-list-head' },
      h('span', { className: 'vw-list-title' }, T('list.title')),
      h('span', { className: 'vw-list-count' }, T('list.count', { n: projects.length })),
    ),
    h(
      'div',
      { className: 'vw-roots' },
      roots.length
        ? roots.map((root) => h('div', { key: root, className: 'vw-root', title: root }, root))
        : h('div', { className: 'vw-hint' }, T('list.noRoots')),
    ),
    projects.length
      ? h(
          'div',
          { className: 'vw-projects' },
          projects.map((project) =>
            h(ProjectRow, {
              key: project.dir,
              project,
              active: project.dir === selectedDir,
              roots,
              onSelect,
            }),
          ),
        )
      : h(
          'div',
          { className: 'vw-empty' },
          h('p', null, T('list.empty')),
          h('p', { className: 'vw-hint' }, T('list.emptyHint')),
        ),
  )
}
