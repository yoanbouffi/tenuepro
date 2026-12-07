import { Link } from 'react-router-dom'
import { useOffre } from '../content/OffreContext'

// Mise en page commune des pages juridiques (CGV, mentions légales)
export default function LegalPage({ title, subtitle, updated, sections }) {
  const { CONTACT } = useOffre()
  return (
    <div className="bg-indigo-mist pb-20 pt-28">
      <div className="wrap max-w-3xl">
        <Link to="/" className="text-sm text-ink-muted hover:text-indigo">← Retour à l'accueil</Link>
        <h1 className="mt-6 font-display text-3xl font-extrabold text-ink sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-muted">{subtitle}</p>}
        {updated && <p className="mt-1 text-sm text-ink-muted">{updated}</p>}

        <div className="mt-10 divide-y divide-ink-line rounded-2xl border border-ink-line bg-white">
          {sections.map((s) => (
            <section key={s.title} className="px-6 py-7 sm:px-8">
              <h2 className="font-display text-lg font-bold text-ink">{s.title}</h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{s.content}</div>
            </section>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-ink-line bg-white px-6 py-6 sm:px-8">
          <h2 className="font-display text-base font-bold text-ink">Une question ?</h2>
          <p className="mt-1 text-sm text-ink-muted">Écrivez-nous ou appelez-nous, nous vous répondons sous 24 h ouvrées.</p>
          <div className="mt-3 flex flex-wrap gap-5 text-sm font-semibold">
            <a href={`mailto:${CONTACT.email}`} className="text-indigo hover:underline">{CONTACT.email}</a>
            <a href={CONTACT.telHref} className="text-indigo hover:underline">{CONTACT.tel}</a>
          </div>
        </div>
      </div>
    </div>
  )
}
