// Textes des pages d'aide et de l'entreprise, en français. Même structure que en.ts.
import type { PagesContent } from "./en";

export const fr: PagesContent = {
  about: {
    title: "À propos de {store}",
    description: "{store} vend des téléphones, ordinateurs et appareils électroniques d'origine au Rwanda, avec garantie et livraison rapide.",
    lead: "Nous sommes une boutique d'électronique à Kigali avec une idée simple : des appareils d'origine à prix juste, livrés vite, et une équipe joignable quand vous avez besoin d'aide.",
    sections: [
      {
        title: "Pourquoi nous avons commencé",
        paragraphs: [
          "Acheter un téléphone ou un ordinateur ne devrait pas être un pari. Trop de personnes au Rwanda se retrouvent avec des copies, des appareils reconditionnés vendus comme neufs, ou des garanties que personne n'honore.",
          "{store} ne vend que des produits d'origine venant de distributeurs de confiance. Chaque appareil est vérifié avant de quitter la boutique, et chaque prix est affiché clairement en francs rwandais.",
        ],
      },
      {
        title: "Notre engagement",
        list: [
          "Des appareils 100 % d'origine, neufs et scellés sauf mention claire « reconditionné » ou « occasion »",
          "Une garantie écrite sur chaque appareil",
          "Livraison le jour même ou le lendemain à Kigali, et en 1 à 3 jours dans les autres provinces",
          "Payez comme vous voulez : MTN MoMo, Airtel Money ou espèces à la livraison",
          "Retour sous 7 jours si l'appareil est défectueux",
          "De vraies personnes sur WhatsApp et au téléphone, du lundi au samedi",
        ],
      },
      {
        title: "Notre façon de travailler",
        paragraphs: [
          "Nous achetons auprès de distributeurs officiels et d'importateurs agréés, et nous gardons le numéro de série de chaque appareil (l'IMEI pour les téléphones). Si vous devez prouver l'origine de votre appareil, nous pouvons vous aider.",
          "Quand vous commandez, nous vous appelons pour confirmer les détails, nous préparons votre commande et notre livreur l'apporte chez vous. Vous pouvez vérifier l'appareil devant le livreur avant de payer en espèces.",
        ],
      },
      {
        title: "Où nous trouver",
        paragraphs: ["Notre boutique se trouve à {address}. Vous pouvez aussi y retirer votre commande gratuitement. Appelez-nous au {phone} ou écrivez à {email}."],
      },
    ],
  },
  delivery: {
    title: "Livraison et paiement",
    description: "Frais, délais de livraison et moyens de paiement pour les commandes {store} au Rwanda.",
    lead: "Nous livrons partout au Rwanda. Voici ce que ça coûte, combien de temps ça prend et comment payer.",
    sections: [
      {
        title: "Frais de livraison",
        list: [
          "Kigali : {kigaliFee}",
          "Autres provinces : {provincesFee}",
          "Livraison gratuite dès {freeFrom} d'achat",
          "Retrait en boutique : toujours gratuit",
        ],
      },
      {
        title: "Délais de livraison",
        list: [
          "Kigali : le jour même pour les commandes confirmées avant 15 h, sinon le lendemain",
          "Autres provinces : 1 à 3 jours ouvrables, par notre livreur ou un transporteur de confiance",
          "Nous livrons du lundi au samedi. Nous vous appelons avant le départ du livreur.",
        ],
      },
      {
        title: "Moyens de paiement",
        list: [
          "MTN MoMo : payez en ligne lors de la commande, ou composez *182*8*1*{momoCode}# après avoir commandé",
          "Airtel Money : payez en ligne lors de la commande, ou envoyez le montant à notre numéro Airtel indiqué sur la page de votre commande",
          "Espèces à la livraison : payez le livreur à la réception (le paiement MoMo à la livraison fonctionne aussi)",
        ],
      },
      {
        title: "Après votre commande",
        list: [
          "Vous recevez un numéro de commande, et un SMS si vous avez donné votre numéro",
          "Nous vous appelons pour confirmer la commande et l'adresse de livraison",
          "Votre commande est emballée, vérifiée et expédiée",
          "Vous pouvez suivre son statut sur la page de votre commande ou via Suivre ma commande",
        ],
      },
    ],
  },
  returns: {
    title: "Retours et garantie",
    description: "Garantie {store} et politique de retour sous 7 jours pour les appareils défectueux.",
    lead: "Chaque appareil que nous vendons est garanti. Si quelque chose ne va pas, nous arrangeons ça.",
    sections: [
      {
        title: "Retour sous 7 jours des appareils défectueux",
        paragraphs: [
          "Si votre appareil présente un défaut dans les 7 jours suivant la livraison, rapportez-le ou demandez-nous de venir le chercher. Après vérification, nous l'échangeons ou nous vous remboursons intégralement, par le moyen utilisé pour payer.",
          "Gardez la boîte, les accessoires et le reçu, et ne retirez aucune étiquette de sécurité.",
        ],
      },
      {
        title: "Garantie",
        paragraphs: [
          "La durée de garantie figure sur chaque fiche produit (généralement de 6 à 24 mois). Elle couvre les défauts de fabrication : l'appareil ne fonctionne plus, ne charge plus, ou une pièce lâche en utilisation normale.",
          "Pendant la garantie, nous faisons réparer l'appareil par le centre de service de la marque ou nos techniciens, ou nous le remplaçons s'il n'est pas réparable.",
        ],
      },
      {
        title: "Comment faire une réclamation",
        list: [
          "Écrivez-nous sur WhatsApp ou appelez le {phone} avec votre numéro de commande",
          "Décrivez le problème ; une courte vidéo aide beaucoup",
          "Apportez l'appareil en boutique ou nous organisons un enlèvement à Kigali",
          "Nous vous disons sous 2 jours ouvrables s'il est réparé, remplacé ou remboursé",
        ],
      },
      {
        title: "Ce qui n'est pas couvert",
        list: [
          "Les dommages dus aux chutes, à l'eau ou aux liquides, sauf si l'appareil est vendu comme étanche et utilisé comme le fabricant le permet",
          "Les écrans cassés et les dommages survenus après la livraison",
          "Les appareils ouverts ou réparés par un tiers",
          "L'usure normale, comme les rayures ou le vieillissement de la batterie après les premiers mois",
          "Le changement d'avis sur des appareils ouverts et activés",
        ],
      },
    ],
  },
  privacy: {
    title: "Politique de confidentialité",
    description: "Comment {store} collecte, utilise et protège vos données personnelles.",
    lead: "Nous ne collectons que ce dont nous avons besoin pour livrer votre commande et vous accompagner, et nous ne vendons jamais vos données.",
    updated: "18 décembre 2026",
    sections: [
      {
        title: "Ce que nous collectons",
        list: [
          "Votre nom, votre numéro de téléphone et, si vous le donnez, votre e-mail",
          "Votre adresse de livraison et vos indications pour le livreur",
          "Ce que vous avez commandé, comment vous avez payé et la référence du paiement",
          "Les messages que vous nous envoyez par WhatsApp, SMS ou e-mail",
        ],
      },
      {
        title: "Pourquoi nous les utilisons",
        list: [
          "Pour confirmer, livrer et suivre votre commande, y compris les demandes de garantie",
          "Pour vous envoyer des nouvelles de votre commande par SMS, WhatsApp ou e-mail",
          "Pour tenir les registres exigés par la loi pour les ventes et les impôts",
          "Pour prévenir la fraude et sécuriser la boutique",
        ],
      },
      {
        title: "Avec qui nous les partageons",
        paragraphs: [
          "Uniquement avec les personnes et services nécessaires pour vous servir : nos livreurs et transporteurs, notre prestataire de paiement (pour les paiements MoMo et Airtel Money en ligne) et les services qui envoient nos SMS, messages WhatsApp et e-mails. Ils ne peuvent utiliser vos données que dans ce but.",
          "Nous ne vendons ni ne louons vos données personnelles, et nous ne les partageons pas à des fins publicitaires.",
        ],
      },
      {
        title: "Sur votre téléphone",
        paragraphs: [
          "Votre panier, vos favoris et votre liste de comparaison sont enregistrés sur votre propre appareil, pas sur nos serveurs. Un petit cookie mémorise votre langue, et l'application de la boutique garde une copie des pages visitées pour qu'elles fonctionnent hors ligne.",
        ],
      },
      {
        title: "Durée de conservation",
        paragraphs: ["Nous conservons les données de commande aussi longtemps que la loi l'exige pour la comptabilité et les impôts, et supprimons ou anonymisons les autres données quand nous n'en avons plus besoin."],
      },
      {
        title: "Vos droits",
        paragraphs: [
          "Conformément à la loi rwandaise sur la protection des données personnelles et de la vie privée, vous pouvez demander à consulter les données que nous détenons sur vous, à les corriger ou à les faire supprimer quand nous n'avons plus à les conserver. Écrivez à {email} ou appelez le {phone} ; nous répondons sous 30 jours.",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions de vente",
    description: "Les conditions qui s'appliquent quand vous achetez chez {store}.",
    lead: "Ces conditions s'appliquent à toute commande passée sur notre site. Merci de les lire avant de commander.",
    updated: "18 décembre 2026",
    sections: [
      {
        title: "Prix",
        paragraphs: [
          "Les prix sont en francs rwandais (RWF) et incluent la TVA quand elle s'applique. Les frais de livraison sont affichés avant la validation de la commande. Les prix et le stock définitifs sont confirmés au moment de la commande.",
        ],
      },
      {
        title: "Commandes",
        paragraphs: [
          "Votre commande est une demande d'achat. Elle devient ferme lorsque nous la confirmons par téléphone ou par message. Si un produit est indisponible ou mal affiché, nous vous prévenons et vous pouvez modifier ou annuler la commande sans frais.",
        ],
      },
      {
        title: "Paiement",
        paragraphs: [
          "Vous pouvez payer par MTN MoMo, Airtel Money ou en espèces à la livraison. Les paiements en ligne sont traités par notre prestataire de paiement ; nous ne voyons ni ne conservons jamais votre code PIN.",
        ],
      },
      {
        title: "Livraison",
        paragraphs: [
          "Nous livrons à l'adresse indiquée lors de la commande. Vérifiez l'appareil et ses accessoires à la réception et signalez immédiatement au livreur tout élément manquant ou abîmé. Voir Livraison et paiement pour les frais et délais.",
        ],
      },
      {
        title: "Retours et garantie",
        paragraphs: ["Les appareils défectueux peuvent être retournés sous 7 jours, et chaque appareil est garanti. Les détails figurent sur la page Retours et garantie."],
      },
      {
        title: "Responsabilité",
        paragraphs: [
          "Nous sommes responsables de la livraison des produits commandés dans l'état décrit. Nous ne sommes pas responsables des pertes dues à une utilisation non autorisée par le fabricant, ni des retards indépendants de notre volonté.",
        ],
      },
      {
        title: "Droit applicable",
        paragraphs: ["Ces conditions sont régies par le droit rwandais. Si nous ne parvenons pas à résoudre un litige ensemble, il peut être porté devant les tribunaux compétents de Kigali."],
      },
    ],
  },
  faq: {
    title: "Questions fréquentes",
    description: "Réponses sur les commandes, la livraison, le paiement et la garantie chez {store}.",
    lead: "Des réponses rapides aux questions que l'on nous pose le plus. Vous ne trouvez pas la vôtre ? Écrivez-nous sur WhatsApp.",
    groups: [
      {
        title: "Commandes et livraison",
        items: [
          { q: "Combien de temps prend la livraison ?", a: "À Kigali, le jour même pour les commandes confirmées avant 15 h, sinon le lendemain. Dans les autres provinces, 1 à 3 jours ouvrables." },
          { q: "Combien coûte la livraison ?", a: "{kigaliFee} à Kigali et {provincesFee} dans les autres provinces. La livraison est gratuite dès {freeFrom} d'achat, et le retrait en boutique est toujours gratuit." },
          { q: "Comment suivre ma commande ?", a: "Ouvrez le lien de votre SMS de confirmation, ou allez sur Suivre ma commande et saisissez votre numéro de commande et votre numéro de téléphone." },
          { q: "Puis-je modifier ou annuler ma commande ?", a: "Oui, tant qu'elle n'a pas quitté la boutique. Appelez-nous ou écrivez-nous sur WhatsApp avec votre numéro de commande." },
        ],
      },
      {
        title: "Paiement",
        items: [
          { q: "Quels moyens de paiement acceptez-vous ?", a: "MTN MoMo, Airtel Money et les espèces à la livraison. Vous pouvez aussi payer par MoMo à l'arrivée du livreur." },
          { q: "Le paiement en ligne est-il sûr ?", a: "Oui. Les paiements en ligne passent par un prestataire agréé, et vous confirmez avec votre propre code PIN sur votre téléphone. Nous ne vous demanderons jamais votre PIN." },
          { q: "Est-ce que je reçois un reçu ?", a: "Oui. La page de votre commande sert de reçu, et nous pouvons envoyer une facture à votre nom ou à celui de votre entreprise sur demande." },
        ],
      },
      {
        title: "Produits et garantie",
        items: [
          { q: "Vos produits sont-ils d'origine ?", a: "Oui. Nous ne vendons que des produits d'origine venant de distributeurs officiels et d'importateurs agréés. Les appareils sont neufs et scellés sauf mention « reconditionné » ou « occasion »." },
          { q: "Que couvre la garantie ?", a: "Les défauts de fabrication pendant la durée indiquée sur la fiche produit. Les dommages dus aux chutes ou aux liquides ne sont pas couverts." },
          { q: "Et si mon appareil est défectueux ?", a: "Prévenez-nous dans les 7 jours suivant la livraison et nous l'échangeons ou vous remboursons. Ensuite, la garantie s'applique." },
          { q: "Pouvez-vous m'aider à choisir ?", a: "Bien sûr. Envoyez-nous votre budget et vos besoins sur WhatsApp et nous vous proposerons les meilleures options. Vous pouvez aussi comparer jusqu'à 3 appareils sur le site." },
        ],
      },
    ],
  },
  contact: {
    title: "Nous contacter",
    description: "Appelez, écrivez sur WhatsApp, envoyez un e-mail ou passez chez {store} à Kigali.",
    lead: "Une question sur un produit, une commande ou une garantie ? Nous sommes là pour vous aider.",
    whatsappText: "Bonjour {store}, j'ai une question.",
    responseTime: "Nous répondons généralement en moins d'une heure pendant les heures d'ouverture.",
  },
};
