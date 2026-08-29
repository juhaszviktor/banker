import { useEffect, useRef, useState, type JSX } from 'react'
import { useLang, useT } from '../i18n/LanguageProvider'
import type { Lang } from '../i18n/dictionaries'

// Inline SVG flags render reliably on every platform (Windows does not draw
// regional-indicator flag emoji), so we avoid emoji here.

function FlagHU() {
  return (
    <svg viewBox="0 0 3 2" aria-hidden="true" focusable="false">
      <rect width="3" height="2" fill="#fff" />
      <rect width="3" height="0.667" fill="#cd2a3e" />
      <rect width="3" height="0.667" y="1.333" fill="#436f4d" />
    </svg>
  )
}

function FlagGB() {
  return (
    <svg viewBox="0 0 60 30" aria-hidden="true" focusable="false">
      <clipPath id="gb-s">
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id="gb-t">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath="url(#gb-s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#gb-t)" stroke="#c8102e" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
      </g>
    </svg>
  )
}

const OPTIONS: { code: Lang; labelKey: 'english' | 'hungarian'; Flag: () => JSX.Element }[] = [
  { code: 'en', labelKey: 'english', Flag: FlagGB },
  { code: 'hu', labelKey: 'hungarian', Flag: FlagHU },
]

export function LanguageSwitcher() {
  const t = useT()
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return
    function onDocMouseDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const current = OPTIONS.find((o) => o.code === lang) ?? OPTIONS[0]
  const CurrentFlag = current.Flag

  function choose(code: Lang) {
    setLang(code)
    setOpen(false)
  }

  return (
    <div className="lang-select" ref={ref}>
      <button
        type="button"
        className="lang-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language')}
        title={t('language')}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="lang-select__flag">
          <CurrentFlag />
        </span>
        <span className="lang-select__caret" aria-hidden="true" />
      </button>

      {open && (
        <div className="lang-select__list" role="listbox" aria-label={t('language')}>
          {OPTIONS.map(({ code, labelKey, Flag }) => {
            const active = code === lang
            return (
              <button
                key={code}
                type="button"
                role="option"
                aria-selected={active}
                aria-label={t(labelKey)}
                title={t(labelKey)}
                className={`lang-select__option${active ? ' lang-select__option--active' : ''}`}
                onClick={() => choose(code)}
              >
                <span className="lang-select__flag">
                  <Flag />
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
