/* 基础 UI 片段：按钮、徽标、输入框、侧栏图标。 */

function Btn({ children, onClick, variant, disabled, title, size }) {
  const classes = ['vw-btn']
  if (variant) classes.push('is-' + variant)
  if (size === 'sm') classes.push('is-sm')
  return h('button', { type: 'button', className: classes.join(' '), onClick, disabled, title }, children)
}

function Badge({ children, tone }) {
  return h('span', { className: 'vw-badge' + (tone ? ' is-' + tone : '') }, children)
}

function Spinner() {
  return h('i', { className: 'vw-spinner' })
}

function Input({ value, onChange, placeholder, type }) {
  return h('input', {
    className: 'vw-input',
    type: type || 'text',
    value,
    placeholder,
    onChange: (event) => onChange(event.target.value),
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

/** 侧栏图标：胶片框 + 播放三角。 */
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
    h('rect', { x: 4.5, y: 7.5, width: 27, height: 21, rx: 5, fill: '#2F6F7E' }),
    h('path', { d: 'M15.4 13.2 L24.2 18 L15.4 22.8 Z', fill: '#F3EBDD' }),
    h('rect', { x: 7.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 16, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 24.5, y: 4.5, width: 4, height: 4.5, rx: 1, fill: '#F2B24B' }),
  )
}
