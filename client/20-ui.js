/* 基础 UI 片段：按钮、图标、徽标、输入框、弹层、侧栏图标。 */

/** 线性图标（stroke currentColor）。 */
const VW_ICON_PATHS = {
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
      strokeWidth: 1.7,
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
  return h('i', { className: 'vw-spinner' })
}

function Input({ value, onChange, placeholder, type, onEnter }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder,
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
      { className: 'vw-modal', style: width ? { width } : undefined, role: 'dialog', 'aria-label': title },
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

/** 侧栏图标：胶片框 + 播放三角（沿用掬月纸风的蓝与暖黄）。 */
function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 36 36',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 4.5, y: 7.5, width: 27, height: 21, rx: 5, fill: '#176EA5' }),
    h('path', { d: 'M15.4 13.2 L24.2 18 L15.4 22.8 Z', fill: '#F5F3E9' }),
    h('rect', { x: 7.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
    h('rect', { x: 16, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
    h('rect', { x: 24.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#2A93DE' }),
  )
}

/** 品牌山月标：工作台左上角与空状态共用。 */
function BrandMark({ size }) {
  const px = size || 28
  return h(
    'svg',
    { width: px, height: px, viewBox: '0 0 32 32', 'aria-hidden': true, style: { display: 'block' } },
    h('circle', { cx: 22, cy: 10, r: 6, fill: '#E3EFF4' }),
    h('path', { d: 'M3 27 L12 13 L18 21 L22 16 L29 27 Z', fill: '#176EA5' }),
    h('path', { d: 'M3 27 H29', stroke: '#D6DCD6', strokeWidth: 1.2 }),
  )
}
