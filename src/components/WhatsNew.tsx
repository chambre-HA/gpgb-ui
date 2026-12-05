'use client'
import { useEffect, useState, type CSSProperties } from 'react'
import { Modal } from './Modal'
import { cn } from '../cn'
import { t, type Lang } from '../copy'

export interface WhatsNewNote {
  title: string
  body: string
  /** URL of a one-colour line illustration (see "Illustrations" in DESIGN_SYSTEM.md), tinted with `accent-text` */
  illustration?: string
}

/** A one-off "new feature" note, shown on open until `until` (ms) and only until closed with 不再显示 ticked (the default).
 *  Give each announcement a new `id`; the choice is kept in `localStorage` as `gpgb.news.<id>`. Two or three notes at most. */
export function WhatsNew({ id, until, notes, title, lang, storageKey }: {
  id: string; until: number; notes: WhatsNewNote[]; title?: string; lang?: Lang; storageKey?: string
}) {
  const key = storageKey ?? `gpgb.news.${id}`
  const [open, setOpen] = useState(false)
  const [hide, setHide] = useState(true)

  useEffect(() => {
    let seen = false
    try { seen = !!localStorage.getItem(key) } catch { /* private mode: show it */ }
    if (!seen && Date.now() < until) setOpen(true)
  }, [key, until])

  const close = () => {
    if (hide) try { localStorage.setItem(key, String(Date.now())) } catch { /* shows again next time */ }
    setOpen(false)
  }

  return (
    <Modal open={open} onClose={close} title={title ?? t(lang, 'whatsNew')} lang={lang}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" className="ds-check" checked={hide} onChange={e => setHide(e.target.checked)} />
            {t(lang, 'dontShowAgain')}
          </label>
          <button type="button" className="ds-btn ds-btn-primary" onClick={close}>{t(lang, 'gotIt')}</button>
        </div>
      }>
      <div className="flex flex-col gap-5">
        {notes.map(n => (
          <div key={n.title} className="flex items-start gap-4">
            {n.illustration && <Illustration src={n.illustration} />}
            <div>
              <p className="font-medium text-ink">{n.title}</p>
              <p className="mt-1">{n.body}</p>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}

/** A one-colour line illustration, tinted with `accent-text` (or `currentColor` with `tone="ink"`) through a CSS mask. Decorative. */
export function Illustration({ src, size, tone, className }: { src: string; size?: 'sm' | 'lg'; tone?: 'ink'; className?: string }) {
  return (
    <span aria-hidden className={cn('ds-illus', size && `ds-illus-${size}`, tone && `ds-illus-${tone}`, className)}
      style={{ '--illus': `url("${src}")` } as CSSProperties} />
  )
}
