import { useEffect } from 'react'
import { siApple, siGoogle } from 'simple-icons'

export const PROVIDERS = { Apple: siApple, Google: siGoogle }
export const Brand = ({ name }) => <svg className="brand" aria-hidden="true" viewBox="0 0 24 24"><path d={PROVIDERS[name].path} /></svg>

export function Sheet({ title, close, children }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && close()
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [close])
  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><h2 id="sheet-title">{title}</h2>{children}</div>
    </div>
  )
}
