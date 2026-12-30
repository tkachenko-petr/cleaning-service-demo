import { legalLinks } from 'virtual:legal-links'
import { homeHref, homeSectionHref, siteNavigation, type PublicPage } from '../lib/siteNavigation'
import { ButtonLink } from './Button'

const linkStyle = 'flex min-h-11 items-center rounded-md px-2 py-1 text-heading underline decoration-muted/60 underline-offset-4 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading'

export function Footer({ page, pathname, onSettings }: { page: PublicPage; pathname?: string; onSettings: () => void }) {
  const active = page === 'legal' ? legalLinks.find(({ publicPath }) =>
    pathname === publicPath || pathname === publicPath + '/' || pathname === publicPath + '/index.html') : undefined

  return (
    <footer data-public-footer="" className="border-t border-card-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 pt-9 wrap-anywhere sm:px-8 lg:px-12 lg:pt-12">
        <div className="grid gap-x-8 gap-y-7 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)_minmax(0,1.35fr)]">
          <section aria-labelledby="footer-company">
            <h2 id="footer-company" className="text-xl font-bold">Чисто и Ясно</h2>
            <p className="mt-2 font-semibold text-heading">Профессиональный клининг в Казани</p>
            <p className="mt-2 max-w-[32ch]">Воспользуйтесь формой заявки, чтобы выбрать услугу и оставить контакты.</p>
            <ButtonLink href={homeSectionHref(page, 'contacts')} variant="secondary" className="mt-4">Оставить заявку</ButtonLink>
          </section>
          <nav aria-labelledby="footer-navigation">
            <h2 id="footer-navigation" className="mb-2 text-lg">Навигация</h2>
            <ul>
              <li><a className={linkStyle} href={homeHref(page)}>Главная</a></li>
              {siteNavigation.map(({ id, title }) => (
                <li key={id}><a className={linkStyle} href={homeSectionHref(page, id)}>{title}</a></li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-legal">
            <h2 id="footer-legal" className="mb-2 text-lg">Юридические документы</h2>
            <ul>
              {legalLinks.map(link => (
                <li key={link.publicPath}>
                  <a href={import.meta.env.BASE_URL + link.publicPath.slice(1) + '/'} aria-current={link === active ? 'page' : undefined}
                    className={linkStyle + (link === active ? ' bg-accent-soft font-semibold decoration-2' : '')}>{link.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-card-border py-4 text-sm">
          <p>© 2026 Чисто и Ясно</p>
          <button type="button" id="cookie-settings" className={linkStyle} onClick={onSettings}>Настройки cookie</button>
          <p className="rounded-md bg-accent-soft px-3 py-1 font-semibold text-heading">Демонстрационный проект</p>
        </div>
      </div>
    </footer>
  )
}
