import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { submitDevisForm, uploadLogoToCloudinary } from '../lib/webhook'
import { buildAllMockupUrls } from '../lib/mockups'
import { PIECES, EMPLACEMENTS, SECTEURS, DELAIS, DELAI_MINIMUM, euro, emplacementsPour, taillesPour } from '../data/offre'
import { useOffre } from '../content/OffreContext'

const TECHS = [
  { id: 'broderie', label: 'Broderie' },
  { id: 'flocage', label: 'Flocage' },
  { id: 'dtf', label: 'DTF' },
  { id: 'conseil', label: 'À conseiller' },
]
const techLabel = (id) => TECHS.find((t) => t.id === id)?.label || id
const techTexte = (id) => (id === 'conseil' ? 'technique à conseiller' : id === 'dtf' ? 'impression DTF' : techLabel(id).toLowerCase())
const emplLabel = (id) => EMPLACEMENTS.find((e) => e.id === id)?.label || id
const emplAide = (id) => EMPLACEMENTS.find((e) => e.id === id)?.aide || ''
const pieceLabel = (id) => PIECES.find((p) => p.id === id)?.label || id

/** Marquages d'un pack ; accepte aussi l'ancien format (technique + emplacements communs). */
function marquagesDuPack(devis) {
  if (devis.marquages) return JSON.parse(JSON.stringify(devis.marquages))
  const tech = { broderie: 'broderie', flocage: 'flocage', dtf: 'dtf' }[devis.technique] || 'conseil'
  return Object.fromEntries(Object.keys(devis.quantities || {}).map((id) => [id, Object.fromEntries((devis.emplacements || []).map((e) => [e, tech]))]))
}

const HAUTS = ['polos', 'tshirts', 'chemises', 'vestes', 'vestescuisine', 'blouses', 'hautevis', 'maillots', 'survetements']

/** Petit schéma devant / dos qui montre où se trouve chaque emplacement */
function Schema({ selection }) {
  const forme = 'M30 8 L42 4 Q50 12 58 4 L70 8 L92 22 L84 38 L74 32 L74 94 L26 94 L26 32 L16 38 L8 22 Z'
  const points = { coeur: [62, 34, 0], droite: [38, 34, 0], manche: [84, 27, 0], nuque: [50, 15, 1], prenom: [50, 30, 1], numero: [50, 44, 1], dos: [50, 58, 1] }
  return (
    <svg viewBox="0 0 220 112" className="h-28 w-auto shrink-0" role="img" aria-label="Schéma des emplacements, devant et dos">
      {[0, 1].map((cote) => (
        <g key={cote} transform={`translate(${cote * 118} 0)`}>
          <path d={forme} fill="#F4F2FA" stroke="#241675" strokeWidth="1.5" strokeLinejoin="round" />
          {cote === 1 && <path d="M42 4 Q50 9 58 4" fill="none" stroke="#241675" strokeWidth="1.5" />}
          <text x="50" y="108" textAnchor="middle" fontSize="9" fontWeight="600" fill="#5E5A78" fontFamily="Inter, sans-serif">{cote ? 'Dos' : 'Devant'}</text>
          {Object.entries(points).filter(([, [, , c]]) => c === cote).map(([id, [x, y]]) => {
            const on = !!selection[id]
            return id === 'dos' || id === 'prenom'
              ? <rect key={id} x={x - (id === 'dos' ? 14 : 12)} y={y - (id === 'dos' ? 12 : 4)} width={id === 'dos' ? 28 : 24} height={id === 'dos' ? 24 : 8} rx="2" fill={on ? '#E8A33D' : 'none'} stroke={on ? '#241675' : '#C9C3E0'} strokeWidth="1.2" strokeDasharray={on ? '' : '2 2'} />
              : <circle key={id} cx={x} cy={y} r={on ? 5 : 3.5} fill={on ? '#E8A33D' : 'none'} stroke={on ? '#241675' : '#C9C3E0'} strokeWidth="1.2" strokeDasharray={on ? '' : '2 2'} />
          })}
        </g>
      ))}
    </svg>
  )
}

/** Résumé pour n8n : une technique, plusieurs, ou à conseiller. */
function techniqueGlobale(marquages) {
  const t = [...new Set(Object.values(marquages).flatMap((m) => Object.values(m)).filter((x) => x !== 'conseil'))]
  return t.length === 0 ? 'ne_sait_pas' : t.length === 1 ? t[0] : 'les_deux'
}

const PLACEMENTS = [
  { id: 'coeur', label: 'Côté cœur' },
  { id: 'dos', label: 'Au dos' },
  { id: 'coeur_dos', label: 'Cœur + dos' },
  { id: 'conseil', label: 'Conseillez-moi' },
]
const QTES = [50, 100, 250, 500]
const DELAIS_COURTS = [
  { v: 0, label: 'Standard (10 à 12 semaines)' },
  { v: 1, label: 'Express (5 à 6 semaines)' },
  { v: 3, label: 'Date précise' },
  { v: 4, label: 'Pas de contrainte' },
]
const WHATSAPP = 'https://wa.me/262692105217?text=' + encodeURIComponent('Bonjour, je souhaite un devis pour des tenues personnalisées')

/** Emplacements déduits du choix simple « où mettre le logo » */
function marquagesAuto(produits, placement) {
  return Object.fromEntries(produits.map((id) => {
    const em = emplacementsPour(id)
    const devant = em.includes('coeur') ? 'coeur' : em[0]
    const dos = em.includes('dos') ? 'dos' : em.includes('verso') ? 'verso' : null
    const m = {}
    if (placement !== 'dos' || !dos) m[devant] = 'conseil'
    if ((placement === 'dos' || placement === 'coeur_dos') && dos) m[dos] = 'conseil'
    return [id, m]
  }))
}

const initial = {
  produits: [], quantities: {}, placement: 'coeur', logo: null,
  secteur: '', delai: DELAIS[0], couleurs: '', description: '',
  nom: '', entreprise: '', email: '', telephone: '',
}

export default function Devis() {
  const { PACKS, MINIMUM_PIECES, CONTACT } = useOffre()
  const [params] = useSearchParams()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const pack = (mounted && PACKS.find((p) => p.id === params.get('pack'))) || null

  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sendMsg, setSendMsg] = useState('')
  const [sendError, setSendError] = useState(false)
  const [mailto, setMailto] = useState('')
  const [done, setDone] = useState(false)
  const topRef = useRef(null)
  const logoPreview = useMemo(() => (form.logo?.type?.startsWith('image/') ? URL.createObjectURL(form.logo) : null), [form.logo])
  useEffect(() => () => logoPreview && URL.revokeObjectURL(logoPreview), [logoPreview])

  // Pré-remplissage depuis un pack ou une pièce
  useEffect(() => {
    setForm((f) => ({
      ...f,
      ...(pack ? { produits: Object.keys(pack.devis.quantities || {}), quantities: { ...pack.devis.quantities }, placement: 'pack' } : {}),
      ...(!pack && mounted && PIECES.some((pc) => pc.id === params.get('piece')) ? {
        produits: [params.get('piece')],
        quantities: { [params.get('piece')]: String(parseInt(params.get('qte'), 10) || MINIMUM_PIECES) },
      } : {}),
      secteur: params.get('secteur') || f.secteur,
    }))
  }, [pack?.id, mounted]) // eslint-disable-line react-hooks/exhaustive-deps

  const packIntact = !!pack && form.placement === 'pack' &&
    Object.keys(pack.devis.quantities || {}).length === form.produits.length &&
    form.produits.every((id) => id in (pack.devis.quantities || {}))
  const qtePack = packIntact ? Math.min(...form.produits.map((id) => parseInt(form.quantities[id], 10) || 0)) : 0

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }))
  }
  const setQte = (id, v) => { setForm((f) => ({ ...f, quantities: { ...f.quantities, [id]: String(v) } })); setErrors((e) => ({ ...e, produits: '' })) }
  const total = form.produits.reduce((s, id) => s + (parseInt(form.quantities[id], 10) || 0), 0)

  const togglePiece = (id) => {
    setForm((f) => {
      const on = f.produits.includes(id)
      const quantities = { ...f.quantities }
      if (on) delete quantities[id]
      else quantities[id] = quantities[id] || String(MINIMUM_PIECES)
      return { ...f, produits: on ? f.produits.filter((x) => x !== id) : [...f.produits, id], quantities }
    })
    setErrors((e) => ({ ...e, produits: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.produits.length) e.produits = 'Choisissez au moins une pièce.'
    else {
      const bas = form.produits.filter((id) => !(parseInt(form.quantities[id], 10) >= MINIMUM_PIECES))
      if (bas.length) e.produits = `${MINIMUM_PIECES} pièces minimum par modèle. À compléter : ${bas.map(pieceLabel).join(', ')}.`
    }
    if (!form.nom.trim()) e.nom = 'Indiquez votre nom.'
    if (!form.entreprise.trim()) e.entreprise = 'Indiquez votre entreprise ou structure.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Adresse e-mail invalide.'
    if (form.telephone.replace(/\D/g, '').length < 9) e.telephone = 'Numéro de téléphone invalide.'
    setErrors(e)
    if (Object.keys(e).length) {
      const first = document.querySelector(`[data-err="${Object.keys(e)[0]}"]`)
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    return !Object.keys(e).length
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSending(true); setSendError(false)
    const marquages = packIntact ? marquagesDuPack(pack.devis) : marquagesAuto(form.produits, form.placement)

    let logoUrl = null, logoPublicId = null, mockupUrls = []
    if (form.logo) {
      setSendMsg('Envoi du logo…')
      try {
        const up = await Promise.race([uploadLogoToCloudinary(form.logo), new Promise((_, rej) => setTimeout(() => rej(new Error('délai dépassé')), 30000))])
        if (up) { logoUrl = up.url; logoPublicId = up.public_id; mockupUrls = buildAllMockupUrls(logoPublicId, form.produits) }
      } catch (err) { console.error('Upload logo', err) }
    }

    const placementTexte = packIntact ? `marquage du pack ${pack.nom}` : PLACEMENTS.find((x) => x.id === form.placement)?.label
    const description = [
      pack ? `Pack : ${pack.nom}${packIntact ? '' : ' (modifié par le client)'}` : null,
      `Couleur : ${form.couleurs.trim() || 'à définir'}`,
      `Logo : ${placementTexte} (technique à conseiller)`,
      ...form.produits.map((id) => `- ${pieceLabel(id)} (${form.quantities[id]}) : ${Object.keys(marquages[id] || {}).map(emplLabel).join(', ')}`),
      'Tailles : à préciser avant production',
      form.description.trim() ? `\n${form.description.trim()}` : null,
    ].filter(Boolean).join('\n')

    setSendMsg('Envoi de votre demande…')
    const result = await submitDevisForm({
      contact_name: form.nom.trim(),
      contact_email: form.email.trim(),
      contact_phone: form.telephone.trim(),
      company_name: form.entreprise.trim(),
      siret: '',
      sector: form.secteur || 'Autre',
      products: form.produits,
      quantity: JSON.stringify(Object.fromEntries(form.produits.map((id) => [id, parseInt(form.quantities[id], 10)]))),
      description,
      deadline: form.delai,
      marquage: techniqueGlobale(marquages),
      emplacements: [...new Set(Object.values(marquages).flatMap((m) => Object.keys(m)))],
      marquages,
      tailles: {},
      pack: packIntact ? pack.id : null,
      logo_url: logoUrl,
      logo_public_id: logoPublicId,
      mockup_urls: mockupUrls,
    })
    setSending(false); setSendMsg('')
    if (result.success) { setDone(true); window.scrollTo({ top: 0 }) }
    else {
      const corps = [
        'Bonjour,', '', 'Voici ma demande de devis (le formulaire du site n\'a pas pu l\'envoyer) :', '',
        `${form.nom} — ${form.entreprise}`, `Tél. : ${form.telephone} · E-mail : ${form.email}`,
        `Pièces : ${form.produits.map((id) => `${pieceLabel(id)} × ${form.quantities[id]}`).join(', ')}`, '', description, '',
        `Délai souhaité : ${form.delai}`, form.logo ? '(Je joins mon logo à ce mail.)' : '',
      ].join('\n')
      setMailto(`mailto:${CONTACT.email}?subject=${encodeURIComponent('Demande de devis — ' + (form.entreprise || form.nom))}&body=${encodeURIComponent(corps.slice(0, 1800))}`)
      setSendError(true)
    }
  }

  if (done) {
    return (
      <section className="bg-paper pt-16">
        <div className="wrap flex min-h-[70vh] items-center justify-center py-16">
          <div className="w-full max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
            <h1 className="font-display text-3xl font-extrabold text-indigo">Merci, c’est bien reçu</h1>
            <p className="lead mt-4">
              Nous revenons vers vous avec un devis détaillé et une maquette, à l’adresse <strong className="text-ink">{form.email}</strong>.
            </p>
            <Link to="/" className="btn-primary mt-8">Retour à l’accueil</Link>
          </div>
        </div>
      </section>
    )
  }

  const err = (k) => errors[k] && <p className="mt-2 text-sm font-medium text-[#B42318]" role="alert">{errors[k]}</p>
  const chip = (on) => `rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors ${on ? 'border-indigo bg-indigo text-white' : 'border-ink-line bg-white text-ink hover:border-indigo/50'}`
  const bloc = 'rounded-2xl border border-ink-line bg-white p-6 md:p-8'
  const titre = (n, t, sub) => (
    <div className="flex items-baseline gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo text-sm font-bold text-white">{n}</span>
      <div>
        <h2 className="font-display text-xl font-bold text-indigo">{t}</h2>
        {sub && <p className="mt-0.5 text-sm text-ink-muted">{sub}</p>}
      </div>
    </div>
  )

  return (
    <section className="bg-paper pt-16" ref={topRef}>
      <div className="wrap max-w-4xl py-10 md:py-14">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-indigo sm:text-4xl">Votre devis en deux minutes</h1>
        <p className="mt-2 text-ink-muted">Trois questions, sans création de compte. Réponse par e-mail avec une maquette.</p>
        <p className="mt-3 text-sm text-ink-muted">Vous préférez discuter&nbsp;? <a href={WHATSAPP} target="_blank" rel="noopener" className="font-semibold text-indigo underline underline-offset-4">Écrivez-nous sur WhatsApp</a></p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          {pack && (
            <div className="rounded-lg bg-indigo-mist px-4 py-3 text-sm text-indigo">
              {packIntact
                ? <>Pack <strong>{pack.nom}</strong> pré-rempli. Vous pouvez tout ajuster.</>
                : <>Vous avez modifié le pack <strong>{pack.nom}</strong> : le prix sera calculé sur votre devis.</>}
            </div>
          )}

          {/* 1. Pièces */}
          <fieldset className={bloc} data-err="produits">
            <legend className="sr-only">Vos pièces</legend>
            {titre(1, 'Quelles pièces ?', `${MINIMUM_PIECES} pièces minimum par modèle.`)}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
              {PIECES.map((p) => {
                const on = form.produits.includes(p.id)
                return (
                  <button key={p.id} type="button" onClick={() => togglePiece(p.id)} aria-pressed={on}
                    className={`overflow-hidden rounded-xl border-2 text-left transition-colors ${on ? 'border-indigo' : 'border-ink-line hover:border-indigo/40'}`}>
                    <img src={p.img} alt="" className="aspect-square w-full object-cover" />
                    <span className={`block px-2 py-1.5 text-xs font-semibold leading-tight ${on ? 'bg-indigo text-white' : 'text-ink'}`}>{p.label}</span>
                  </button>
                )
              })}
            </div>
            {form.produits.length > 0 && (
              <ul className="mt-5 divide-y divide-ink-line border-t border-ink-line">
                {form.produits.map((id) => {
                  const q = parseInt(form.quantities[id], 10) || 0
                  return (
                    <li key={id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="font-semibold text-ink">{pieceLabel(id)}</span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {QTES.map((n) => (
                          <button key={n} type="button" onClick={() => setQte(id, n)} className={chip(q === n)}>{n}</button>
                        ))}
                        <input type="number" min={MINIMUM_PIECES} inputMode="numeric" value={form.quantities[id] ?? ''} onChange={(e) => setQte(id, e.target.value)}
                          className="field w-24 py-2 text-center tabular-nums" aria-label={`Quantité de ${pieceLabel(id)}`} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
            {err('produits')}
          </fieldset>

          {/* 2. Logo */}
          <fieldset className={bloc}>
            <legend className="sr-only">Votre logo</legend>
            {titre(2, 'Où mettre votre logo ?', 'Broderie, flocage ou impression : nous vous conseillons la bonne technique sur le devis.')}
            <div className="mt-5 flex flex-wrap gap-2">
              {pack && <button type="button" onClick={() => set('placement', 'pack')} className={chip(form.placement === 'pack')}>Comme le pack {pack.nom}</button>}
              {PLACEMENTS.map((x) => (
                <button key={x.id} type="button" onClick={() => set('placement', x.id)} className={chip(form.placement === x.id)}>{x.label}</button>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="couleurs" className="label">Couleur des pièces</label>
                <input id="couleurs" className="field" placeholder="Ex. noir, blanc, bleu marine" value={form.couleurs} onChange={(e) => set('couleurs', e.target.value)} />
              </div>
              <div>
                <span className="label">Votre logo <span className="font-normal text-ink-muted">(facultatif)</span></span>
                <label className="field flex cursor-pointer items-center gap-3">
                  <input type="file" accept="image/*,.pdf,.ai,.eps,.svg" className="sr-only" onChange={(e) => set('logo', e.target.files?.[0] || null)} />
                  {logoPreview && <img src={logoPreview} alt="" className="h-8 w-8 rounded object-contain" />}
                  <span className={form.logo ? 'font-semibold text-indigo' : 'text-ink-muted'}>{form.logo ? form.logo.name : 'Choisir un fichier'}</span>
                </label>
              </div>
            </div>
          </fieldset>

          {/* 3. Vous */}
          <fieldset className={bloc}>
            <legend className="sr-only">Vos coordonnées</legend>
            {titre(3, 'Vos coordonnées', 'Pour vous envoyer le devis et la maquette.')}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ['nom', 'Nom et prénom', 'name', 'text'],
                ['entreprise', 'Entreprise ou structure', 'organization', 'text'],
                ['email', 'E-mail', 'email', 'email'],
                ['telephone', 'Téléphone', 'tel', 'tel'],
              ].map(([k, l, ac, type]) => (
                <div key={k} data-err={k}>
                  <label htmlFor={k} className="label">{l}</label>
                  <input id={k} className="field" autoComplete={ac} type={type} value={form[k]} onChange={(e) => set(k, e.target.value)} />
                  {err(k)}
                </div>
              ))}
            </div>
            <p className="label mt-6">Pour quand&nbsp;?</p>
            <div className="flex flex-wrap gap-2">
              {DELAIS_COURTS.map((d) => (
                <button key={d.v} type="button" onClick={() => set('delai', DELAIS[d.v])} className={chip(form.delai === DELAIS[d.v])}>{d.label}</button>
              ))}
            </div>
            <details className="mt-6">
              <summary className="cursor-pointer text-sm font-semibold text-indigo">Ajouter des précisions <span className="font-normal text-ink-muted">(facultatif)</span></summary>
              <div className="mt-3 grid gap-4">
                <select className="field" value={form.secteur} onChange={(e) => set('secteur', e.target.value)} aria-label="Secteur d’activité">
                  <option value="">Secteur d’activité…</option>
                  {SECTEURS.map((x) => <option key={x}>{x}</option>)}
                </select>
                <textarea rows={4} className="field" placeholder="Coupe homme ou femme, texte à ajouter, prénoms, date impérative…" value={form.description} onChange={(e) => set('description', e.target.value)} />
              </div>
            </details>
          </fieldset>

          {sendError && (
            <p className="rounded-lg bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]" role="alert">
              L’envoi n’a pas abouti. Réessayez, ou envoyez-nous votre demande par e-mail en un clic : elle est déjà rédigée.
              {mailto && <a href={mailto} className="btn-primary mt-3 flex w-full sm:w-auto">Envoyer ma demande par e-mail</a>}
            </p>
          )}

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-ink-muted">
              {total > 0 && (
                <p className="text-base text-ink">Votre demande : <strong>{total} pièces au total</strong>
                  {packIntact && <> · à partir de {euro((pack.paliers.filter(([q]) => qtePack >= q).pop() || pack.paliers[0])[1])} / {pack.unite || 'pièce'}</>}
                </p>
              )}
              <p className="mt-1">Devis gratuit, sans engagement.</p>
              <p className="mt-1 text-xs">Vos informations servent uniquement à établir et suivre votre devis. <Link to="/mentions-legales" className="underline hover:text-indigo">Confidentialité</Link></p>
            </div>
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={sending}>
              {sending ? sendMsg || 'Envoi…' : 'Recevoir mon devis'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
