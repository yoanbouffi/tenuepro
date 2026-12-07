import LegalPage from '../components/LegalPage'

const sections = [
  {
    title: 'Éditeur du site',
    content: `Le site tenuepro.re est édité par TenuePro, marque commerciale de Nexova, entreprise individuelle de Yoan Bouffi.

Adresse : 2 rue Émile Ritou, 97431 La Plaine-des-Palmistes, La Réunion
SIRET : 993 288 018 00019
TVA non applicable, article 293 B du CGI
Téléphone : 0692 10 52 17
E-mail : contact@tenuepro.re

Directeur de la publication : Yoan Bouffi.`,
  },
  {
    title: 'Hébergement',
    content: `Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).`,
  },
  {
    title: 'Propriété intellectuelle',
    content: `L'ensemble des contenus du site (textes, visuels, logos, mise en page) est la propriété de TenuePro, sauf mention contraire. Toute reproduction, totale ou partielle, sans autorisation écrite préalable est interdite.

Les logos des clients présentés sur les maquettes restent la propriété de leurs titulaires respectifs.`,
  },
  {
    title: 'Données personnelles',
    content: `Données collectées : lorsque vous demandez un devis (formulaire du site ou WhatsApp) ou nous écrivez, nous recueillons les informations que vous nous transmettez : nom, entreprise, e-mail, téléphone, détails du projet et fichier de logo.

Finalité : ces données servent uniquement à établir votre devis, à vous le transmettre, à en assurer le suivi (y compris des relances par e-mail ou téléphone) et à exécuter votre commande. Elles ne sont ni vendues ni cédées à des tiers.

Base légale : les mesures précontractuelles prises à votre demande (devis) et l'exécution du contrat (commande).

Destinataires : TenuePro et ses prestataires techniques, qui les traitent pour son compte : hébergement du site (Vercel), hébergement des données et de la messagerie (Hostinger), messagerie WhatsApp (Meta) et outils d'assistance automatisée utilisés pour répondre aux demandes.

Durée de conservation : 3 ans à compter de notre dernier échange pour les demandes de devis sans suite ; pour les commandes, la durée imposée par les obligations comptables et fiscales (10 ans pour les factures).

Vos droits : vous pouvez accéder à vos données, les rectifier, les faire effacer, vous opposer à leur traitement ou en demander la limitation, en écrivant à contact@tenuepro.re. Vous pouvez aussi introduire une réclamation auprès de la CNIL (cnil.fr).`,
  },
  {
    title: 'Cookies et mesure d’audience',
    content: `Le site ne dépose aucun cookie publicitaire ni de suivi. La mesure d'audience (Vercel Analytics) fonctionne sans cookie et sans identifier les visiteurs.

Les polices de caractères sont chargées depuis les serveurs de Google Fonts : votre adresse IP est alors transmise à Google pour l'affichage du site.`,
  },
]

export default function MentionsLegales() {
  return (
    <LegalPage
      title="Mentions légales et confidentialité"
      subtitle="TenuePro — Tenues professionnelles personnalisées à La Réunion"
      updated="Mise à jour le 7 décembre 2026"
      sections={sections}
    />
  )
}
