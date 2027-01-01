'use client'
import type { ReactNode } from 'react'
import { t, type Lang } from '../copy'
import { useLink } from '../link'

/** The 大道大商 home page that lists every site. The logo in each app's header opens it. */
export const PORTAL_URL = 'https://gpgb.app'

/** Brand header: graphic logo, a hairline divider, then the app title, optional desktop nav, actions right.
 *  Two links: the logo opens gpgb.app in a new tab, the title goes to this app's own home (`href`). Always pass `title`;
 *  without one the logo itself links to `href` (only gpgb.app's own header does that). Copy `assets/logo/daoshang-horizontal-mark-dark.png`
 *  into the app's public/logo/ and pass '/logo/daoshang-horizontal-mark-dark.png'. The dark-slate mark flips to light via .brand-logo.
 *  Phones: pass `menuButton` (see MenuButton + NavDrawer) and hide `nav` below `md` (NavLinks className="hidden md:flex"). */
export function SiteHeader({ logoSrc, logoAlt = '大道大商', title, nav, actions, menuButton, href = '/', containerClassName = 'ds-container', homeLabel, lang }: {
  logoSrc: string; logoAlt?: string; title?: string; nav?: ReactNode; actions?: ReactNode; menuButton?: ReactNode
  /** This app's home: where the title goes. */
  href?: string
  /** Width/gutter of the header content. Default `ds-container` (the 72rem frame). Keep it equal to the page's frame: pass 'ds-container ds-container-wide' on wide pages. Don't narrow it; put narrow content in a column inside the frame. */
  containerClassName?: string
  /** aria-label for the link to this app's home (e.g. "众手成龙 首页"). Start it with the title, so the spoken name matches what is shown. */
  homeLabel?: string
  lang?: Lang
}) {
  const Link = useLink()
  // eslint-disable-next-line @next/next/no-img-element
  const logo = <img src={logoSrc} alt={logoAlt} className="brand-logo h-6 w-auto shrink-0" />
  return (
    <header className="ds-header">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 ds-btn ds-btn-primary">Skip to content</a>
      <div className={`${containerClassName} ds-header-row flex items-center justify-between gap-x-4 gap-y-2`}>
        <div className="flex min-w-0 items-center gap-3">
          {menuButton && <div className="md:hidden">{menuButton}</div>}
          {title ? (
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
              <a href={PORTAL_URL} target="_blank" rel="noopener" aria-label={`${logoAlt} · ${t(lang, 'portalNewTab')}`} className="ds-brand-link shrink-0">{logo}</a>
              <span className="ds-brand-divider" aria-hidden />
              <Link href={href} aria-label={homeLabel} className="ds-brand-link min-w-0"><span className="font-display truncate text-lg text-ink">{title}</span></Link>
            </div>
          ) : (
            <Link href={href} aria-label={homeLabel} className="ds-brand-link min-w-0">{logo}</Link>
          )}
        </div>
        {nav && <div className="hidden md:block">{nav}</div>}
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
