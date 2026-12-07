import LegalPage from '../components/LegalPage'

const sections = [
  {
    title: '1. Objet',
    content: `Les présentes Conditions Générales de Vente (CGV) régissent l'ensemble des relations commerciales entre TenuePro, prestataire spécialisé en marquage textile (broderie, flocage et impression DTF), basé à La Réunion, ci-après dénommé « le Prestataire », et tout client professionnel ou toute entité passant commande, ci-après dénommé « le Client ».

Toute commande implique l'acceptation pleine et entière des présentes CGV, qui prévalent sur tout autre document du Client.`,
  },
  {
    title: '2. Devis et commandes',
    content: `2.1. Tout devis établi par TenuePro est gratuit et valable 30 jours à compter de sa date d'émission.

2.2. La commande devient ferme et définitive après :
- Validation écrite du devis et de la maquette par le Client (par email ou bon pour accord signé),
- Versement de l'acompte de 40 % du montant total.

2.3. TenuePro se réserve le droit de refuser toute commande incompatible avec ses capacités de production ou contraire aux lois en vigueur.`,
  },
  {
    title: '3. Fourniture des éléments graphiques',
    content: `3.1. Le Client s'engage à fournir ses fichiers logo dans un format exploitable (vectoriel SVG, AI, EPS ou PDF haute résolution). Un fichier de mauvaise qualité peut entraîner un résultat dégradé dont TenuePro ne saurait être tenu responsable.

3.2. Une maquette numérique (bon à tirer, BAT) est fournie gratuitement avant tout lancement en production. Elle précise le logo, son emplacement et ses dimensions, et doit être validée expressément par le Client.

3.3. Le Client garantit être titulaire ou disposer de tous les droits nécessaires sur les éléments graphiques transmis. TenuePro ne pourra être tenu responsable de toute violation de droits de tiers.`,
  },
  {
    title: '4. Prix et modalités de paiement',
    content: `4.1. Les prix sont exprimés en euros nets, TVA non applicable (article 293 B du CGI). Ils sont valables pour les quantités et produits définis dans le devis accepté.

4.2. Modalités de règlement :
- Acompte de 40 % à la commande, par virement bancaire ou paiement en ligne sécurisé,
- Solde de 60 % à la livraison ou avant expédition.

Pour les acheteurs publics, les modalités de paiement suivent les règles applicables à leur marché (facturation via Chorus Pro).

4.3. Tout retard de paiement entraîne de plein droit l'application de pénalités de retard au taux légal en vigueur, ainsi qu'une indemnité forfaitaire de recouvrement de 40 € conformément à l'article L. 441-10 du Code de commerce.`,
  },
  {
    title: '5. Délais de production et de livraison',
    content: `5.1. Le délai de livraison standard est de 10 à 12 semaines à compter de la validation de la maquette et du règlement de l'acompte. Une option express peut être proposée ; elle entraîne des frais supplémentaires, à la charge du Client et précisés sur le devis. Le délai exact figure sur le devis.

5.2. La livraison s'effectue à l'adresse indiquée par le Client sur toute l'île de La Réunion. Elle est offerte pour toute commande d'au moins 250 pièces ; en dessous, elle est facturée 15 € par commande, sauf mention contraire sur le devis.

5.3. Les délais sont donnés à titre indicatif. Tout retard ne peut donner lieu à des pénalités ni à l'annulation de la commande, sauf accord contractuel écrit préalable.`,
  },
  {
    title: '6. Contrôle qualité et réclamations',
    content: `6.1. TenuePro s'engage à livrer des produits conformes à la maquette validée par le Client, en termes de colorimétrie, positionnement et technique de marquage.

6.2. Toute réclamation doit être formulée par écrit (email) dans un délai de 5 jours ouvrés suivant la réception de la commande, accompagnée de photos illustrant le défaut constaté.

6.3. En cas de défaut avéré imputable à TenuePro, celui-ci s'engage à reprendre les pièces concernées ou à accorder un avoir, selon les modalités convenues. Aucun retour ne sera accepté sans accord préalable.`,
  },
  {
    title: '7. Propriété intellectuelle',
    content: `7.1. Les fichiers, maquettes et visuels créés par TenuePro pour le compte du Client restent la propriété de TenuePro jusqu'au complet paiement de la commande.

7.2. TenuePro se réserve le droit d'utiliser les réalisations effectuées à des fins de communication commerciale (portfolio, réseaux sociaux, site web), sauf opposition écrite du Client formulée avant la commande.`,
  },
  {
    title: '8. Responsabilité',
    content: `8.1. TenuePro ne saurait être tenu responsable des dommages indirects subis par le Client (perte d'exploitation, préjudice commercial, etc.) résultant d'un retard ou d'un défaut de livraison.

8.2. La responsabilité de TenuePro est en tout état de cause limitée au montant de la commande concernée.`,
  },
  {
    title: '9. Annulation',
    content: `9.1. Toute annulation après validation de la maquette et versement de l'acompte entraîne la perte définitive de l'acompte, qui couvre les frais de préparation et de numérisation engagés.

9.2. Si la production a déjà débuté, TenuePro pourra facturer jusqu'à 100 % du montant de la commande.`,
  },
  {
    title: '10. Loi applicable et litiges',
    content: `Les présentes CGV sont soumises au droit français. En cas de litige, les parties s'engagent à rechercher une solution amiable avant tout recours judiciaire.

À défaut d'accord amiable, tout litige relatif à l'exécution ou à l'interprétation des présentes CGV sera soumis à la compétence exclusive des tribunaux de Saint-Denis de La Réunion.`,
  },
]

export default function CGV() {
  return (
    <LegalPage
      title="Conditions générales de vente"
      subtitle="TenuePro — Marquage textile professionnel à La Réunion"
      updated="Version en vigueur au 1er janvier 2026"
      sections={sections}
    />
  )
}
