// Win98 window and Figma-like selection frame

export function Win({ title, icon, children, className = '', menu, inactive, onClose, bodyClass = '' }) {
  return (
    <div className={`win ${className}`}>
      <div className={`win__bar ${inactive ? 'win__bar--off' : ''}`}>
        {icon && <span aria-hidden="true">{icon}</span>}
        <span className="win__title">{title}</span>
        <span className="win__btns" aria-hidden={!onClose}>
          <span className="win__btn">_</span>
          <span className="win__btn">□</span>
          {onClose ? (
            <button type="button" className="win__btn" onClick={onClose} aria-label="Close">×</button>
          ) : (
            <span className="win__btn">×</span>
          )}
        </span>
      </div>
      {menu && (
        <div className="win__menu" aria-hidden="true">
          {menu.map((m) => <span key={m}>{m}</span>)}
        </div>
      )}
      <div className={`win__body ${bodyClass}`}>{children}</div>
    </div>
  )
}

export function Sel({ tag, children, className = '', hover = false, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={`sel ${hover ? 'sel--hover' : ''} ${className}`} {...rest}>
      {Array.from({ length: 8 }, (_, i) => <i key={i} className="sel__h" aria-hidden="true" />)}
      {tag && <span className="sel__tag">{tag}</span>}
      {children}
    </Tag>
  )
}

export function Barcode({ seed = 7, bars = 46, className = '' }) {
  // deterministic pseudo-random barcode
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  let x = 0
  const rects = []
  for (let i = 0; i < bars; i++) {
    const w = 1 + Math.floor(rnd() * 3)
    if (i % 2 === 0) rects.push(<rect key={i} x={x} y="0" width={w} height="40" />)
    x += w
  }
  return (
    <svg className={className} viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true" fill="currentColor">
      {rects}
    </svg>
  )
}
