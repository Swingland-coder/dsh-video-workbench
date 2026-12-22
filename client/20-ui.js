/* 基础 UI 片段：按钮、图标、徽标、输入框、弹层、侧栏图标。 */

/** 线性图标（stroke currentColor）。 */
const VW_ICON_PATHS = {
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zm-2 5.5 5 5',
  flow: 'M3 4h6v5H3zM15 15h6v5h-6zM6 9v6q0 2.5 2.5 2.5H15M9 6.5h9m-3-3 3 3-3 3',
  script: 'M5 3h9l5 5v13H5zM14 3v6h5M9 12h6m-6 4h5',
  output: 'M5 3h14M3 7h18v14H3zM10 11l5 3-5 3z',
  chat: 'M7 18H5q-2 0-2-2V6q0-2 2-2h14q2 0 2 2v10q0 2-2 2h-7l-5 3v-3zM8 9h8m-8 4h5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 7v5l3 2',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
  collapse: 'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  aspect: 'M3 5h18v14H3z',
  warn: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 7v6m0 3v.3',
  right: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  save: 'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
  down: 'M6 9l6 6 6-6',
  lines: 'M4 6h16M4 12h16M4 18h12',
  tune: 'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
  folderOpen: 'M3 18V5h6l2 2h9v3M3 19l3-8h16l-3 8Z',
  refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M9 6l6 6-6 6',
  play: 'M8 5l11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.3.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.5 2.5a7 7 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.3-.9a7 7 0 0 0 2.1 1.2L10 21h4l.5-2.5a7 7 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  folder: 'M3 7h6l2 2h10v10H3z',
  terminal: 'M5 8l4 4-4 4M12 16h7',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
}

function Icon({ name, size }) {
  const px = size || 16
  const d = VW_ICON_PATHS[name]
  if (!d) return null
  const filled = name === 'play' || name === 'stop'
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: filled ? 'currentColor' : 'none',
      stroke: filled ? 'none' : 'currentColor',
      strokeWidth: 1.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      style: { display: 'block', flex: 'none' },
    },
    h('path', { d }),
  )
}

function Btn({ children, onClick, variant, disabled, title, size }) {
  const classes = ['vw-btn']
  if (variant) classes.push('is-' + variant)
  if (size === 'sm') classes.push('is-sm')
  return h('button', { type: 'button', className: classes.join(' '), onClick, disabled, title }, children)
}

function IconBtn({ icon, title, onClick, disabled, active }) {
  return h(
    'button',
    {
      type: 'button',
      className: 'vw-iconbtn' + (active ? ' is-active' : ''),
      title,
      'aria-label': title,
      onClick,
      disabled,
    },
    h(Icon, { name: icon, size: 16 }),
  )
}

function Badge({ children, tone }) {
  return h('span', { className: 'vw-badge' + (tone ? ' is-' + tone : '') }, children)
}

function Spinner() {
  return h('i', { className: 'vw-spinner', 'aria-hidden': true })
}

function Input({ value, onChange, placeholder, type, onEnter, disabled, label }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder, disabled,
    'aria-label': label,
    autoComplete: type === 'password' ? 'new-password' : 'off',
    onChange: (event) => onChange(event.target.value),
    onKeyDown: (event) => {
      if (event.key === 'Enter' && onEnter) onEnter()
    },
  })
}

function Field({ label, hint, children }) {
  return h(
    'label',
    { className: 'vw-field' },
    h('span', { className: 'vw-field-label' }, label),
    children,
    hint ? h('span', { className: 'vw-field-hint' }, hint) : null,
  )
}

function Modal({ title, children, onClose, width }) {
  const ref = useRef(null)
  useEffect(() => {
    const prev = document.activeElement
    const modal = ref.current
    const field = [...modal.querySelectorAll('input:enabled')].find(el => el.getClientRects().length)
    ;(field || modal.querySelector('button'))?.focus({preventScroll:true})
    return () => prev?.focus?.({preventScroll:true})
  }, [])
  const keys = e => {
    if(e.key === 'Escape') { e.stopPropagation(); onClose() }
    if(e.key !== 'Tab') return
    const els = [...ref.current.querySelectorAll('button:enabled, input:enabled, [tabindex="0"]')].filter(el => el.getClientRects().length)
    const first = els[0], last = els.at(-1)
    if(e.shiftKey && e.target === first) { e.preventDefault(); last?.focus() }
    if(!e.shiftKey && e.target === last) { e.preventDefault(); first?.focus() }
  }
  return h(
    'div',
    {
      className: 'vw-overlay',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose()
      },
    },
    h(
      'div',
      { className: 'vw-modal', style: width ? { width } : undefined, role: 'dialog', 'aria-label': title, 'aria-modal': true, ref, onKeyDown: keys },
      h(
        'div',
        { className: 'vw-modal-head' },
        h('h2', { className: 'vw-modal-title' }, title),
        h(IconBtn, { icon: 'close', title: T('misc.close'), onClick: onClose }),
      ),
      h('div', { className: 'vw-modal-body' }, children),
    ),
  )
}

/** 侧栏图标：黑白简笔画，跟宿主其它侧栏图标同一套线条（currentColor + 圆头描边）。 */
function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 3.2, y: 5.2, width: 17.6, height: 13.6, rx: 2.4 }),
    h('path', { d: 'M10.2 9.2l4.8 2.8-4.8 2.8z' }),
  )
}

/** 品牌山月标：工作台左上角与空状态共用。 */
function BrandMark({ size = 38 }) {
  return h('svg', { width:size, height:size, viewBox:'0 0 44 44', fill:'currentColor', 'aria-hidden':true },
    h('circle',{cx:22,cy:22,r:20,fill:'none',stroke:'currentColor',strokeWidth:1.5}),
    h('circle',{cx:27.5,cy:13,r:5,fill:'var(--vw-sun, #da794e)'}),
    h('path',{d:'M3 25 15 10 25 23 31 16 41 26 31 23 24 27 15 16 10 24 15 20 22 28 13 25 5 29Z'}),
    h('path',{d:'M5 30Q14 26 23 29T39 29M9 34Q15 31 23 33T35 33M15 37Q19 35 26 37',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round'}))
}
