/* =========================================================
   TROPIKAL HEAT · CONTENU DU SITE
   Modifie les textes, prix et liens ici : pas besoin de toucher
   au HTML ni au CSS. Les [CROCHETS] sont à compléter.
   ========================================================= */
window.CONTENT = {
  marque: {
    nom: "Tropikal Heat",
    slogan: "Feel the heat",
    baseline: "Archipel // Culture // Vibration",
    email: "contact@tropikalheat.com",
    /* Adresse du script Google (Apps Script) qui reçoit précommandes, messages et inscriptions */
    formulaire: "https://script.google.com/macros/s/AKfycbwQsh4y664ixW-r9-txINHaNzYIUaTvSaLtTL0_vy2gVPen3EPbfHqrFqtJbVyLvuro/exec",
    instagram: "https://instagram.com/tropikalheat.fwi",
    tiktok: "",   // pas encore de compte : mets le lien ici quand il existe, le lien réapparaîtra dans le pied de page
    instagramDM: "https://ig.me/m/tropikalheat.fwi",
    /* true = bouton « Payer par carte » (Stripe) dans le panier.
       Ne l'active qu'une fois la clé STRIPE_KEY collée dans les propriétés du script Google. */
    paiementEnLigne: true,
    ville: "Le Gosier, Guadeloupe",
    /* Numéro WhatsApp au format international, sans + ni espaces (vide = pas de bouton WhatsApp) */
    whatsapp: "590690612582",
    whatsappAffiche: "+590 690 61 25 82",
    whatsappMessage: "{salut}, j'ai une question : "   /* {salut} = Bonjour ou Bonsoir selon l'heure (Bonsoir à partir de 18 h) */
  },

    accueil: {
    surtitre: "Streetwear né en Guadeloupe",
    titre: "Le soleil de l'archipel, à porter tous les jours.",
    texte: "Tropikal Heat, c'est la chaleur des îles cousue dans un streetwear propre, pensé pour la vie de tous les jours. Des pièces imprimées en Guadeloupe.",
    bouton: "Découvrir l'édition KARUKERA",
    /* {livraison} est remplacé automatiquement : « offerte partout » pendant le prix de lancement, sinon la règle des 20 km */
    reassurance: ["{livraison}", "Tailles XS à 3XL", "Impression DTF réalisée en Guadeloupe"],
    /* Bandeau défilant : garde 3 ou 4 messages (le prix de lancement s'ajoute devant tout seul) */
    bandeau: ["Échantillons validés ✅", "Commandes ouvertes", "Imprimé en Guadeloupe", "Livraison sous 3 semaines max"],
    /* Vague de production : message en tête des bandeaux et du panier jusqu'à la date (incluse), puis disparaît tout seul.
       actif: false pour le cacher. */
    vague: { actif: false, jusquau: "2026-12-19", texte: "🎄 Commande avant le 19 décembre, reçois-le pour Noël" },
    /* Grille des coloris avec les prix, sous le bloc KARUKERA */
    grilleTitre: "Choisis ton coloris"
  },

  edition: {
    nom: "KARUKERA",
    numero: "Édition 01",
    accroche: "L'île aux belles eaux.",
    texte: "Karukera, c'est le nom que les Kalinagos donnaient à la Guadeloupe. Pour ma première édition, je lui rends hommage : le soleil qui se lève sur le corail, la vague, les hibiscus. Un dos illustré façon gravure, le monogramme TH au cœur.",
    stock: 50,
    /* Une ligne par t-shirt : nom, photo du carrousel et prix.
       Change le prix des versions dégradées ici si besoin. */
    /* Prix de lancement : valable jusqu'à la date « jusquau » incluse (heure de Guadeloupe).
       actif: false pour l'arrêter. Sans date, il vaut pour les N premières pièces (pieces). */
    lancement: { actif: true, jusquau: "2027-01-31", afficherDate: false, pieces: 0 },  /* afficherDate: false → « pour une durée limitée » ; la date reste la fin automatique */
    /* Pack : remise automatique dans le panier dès 2 pièces.
       remiseParPiece € de moins pour chaque pièce à partir de la 2e, plafonnée à max € par commande.
       Mets actif: false pour la désactiver. */
    pack: { actif: true, remiseParPiece: 5, max: 10, horsLancement: true },  /* horsLancement : pas de pack pendant le prix de lancement */
    /* Offre temporaire (remplace le pack tant qu'elle est en cours) : dans chaque paire de t-shirts, le moins cher à −pct %.
       Non cumulable avec le code ami : la meilleure des deux remises est appliquée. S'arrête toute seule après jusquau. afficherDate: false → « offre limitée » sans date à l'écran. */
    offre: { actif: true, nom: "Merry cHrEAsTmas", pct: 30, jusquau: "2026-12-31", afficherDate: false, accroche: "Le 2e t-shirt à −30 % : un pour toi, un à offrir 🎁" },
    /* Code ami (parrainage) : chaque proche a son code (ex. KEVIN-TH), créé dans l'onglet « Parrainage » du Google Sheet.
       remise : % de réduction pour celui qui utilise le code, cumulable avec le prix de lancement.
       cadeauToutes : 1 t-shirt offert au parrain toutes les N commandes payées avec son code.
       Lien à partager : https://tropikalheat.com/karukera.html?code=KEVIN-TH (le code se met tout seul dans le panier). */
    parrainage: { actif: true, remise: 10, cadeauToutes: 5, exclus: ["classic"] },  /* exclus : coloris sans code ami (le Classic) */
    /* Coloris : le design (encre). Chaque coloris existe sur t-shirt noir et blanc. */
    coloris: [
      { id: "sunrise",  nom: "Sunrise",  detail: "dégradé rose → orange", vedette: true, pastille: "linear-gradient(135deg, #e5175f, #f2484a 50%, #ff9a1f)" },
      { id: "ocean",    nom: "Ocean",    detail: "dégradé bleu lagon", pastille: "linear-gradient(135deg, #1f4fe0, #2f8ef0 50%, #4fd6f5)" },
      { id: "mangrove", nom: "Mangrove", detail: "vert émeraude → vert d'eau", pastille: "linear-gradient(135deg, #12704f, #1a8662 50%, #70cab2)" },
      { id: "sable",    nom: "Sable",    detail: "or profond → sable chaud", pastille: "linear-gradient(135deg, #876b35, #b8904a 50%, #e4ba6f)" },
      { id: "classic",  nom: "Classic",  detail: "une seule couleur", pastille: "linear-gradient(135deg, #0b0b0b 50%, #f4f1ec 50%)" }
    ],
    /* Production : tout est imprimé à la demande (texte affiché sous les coloris) */
    production: "🔥 Chaque t-shirt est imprimé à la demande en Guadeloupe : zéro gaspillage, une pièce faite pour toi. Livraison en main propre sous 3 semaines maximum.",
    variantes: [
      { id: "noir-degrade",  coloris: "sunrise",  tshirt: "noir",  nom: "Sunrise · t-shirt noir",   mockup: "assets/mockups/sunrise-noir.webp",  prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "blanc-degrade", coloris: "sunrise",  tshirt: "blanc", nom: "Sunrise · t-shirt blanc",  mockup: "assets/mockups/sunrise-blanc.webp", prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "noir-ocean",    coloris: "ocean",    tshirt: "noir",  nom: "Ocean · t-shirt noir",     mockup: "assets/mockups/ocean-noir.webp",       prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "blanc-ocean",   coloris: "ocean",    tshirt: "blanc", nom: "Ocean · t-shirt blanc",    mockup: "assets/mockups/ocean-blanc.webp",      prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "noir-mangrove", coloris: "mangrove", tshirt: "noir",  nom: "Mangrove · t-shirt noir",  mockup: "assets/mockups/mangrove-noir.webp",    prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "blanc-mangrove",coloris: "mangrove", tshirt: "blanc", nom: "Mangrove · t-shirt blanc", mockup: "assets/mockups/mangrove-blanc.webp",   prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "noir-sable",    coloris: "sable",    tshirt: "noir",  nom: "Sable · t-shirt noir",     mockup: "assets/mockups/sable-noir.webp",       prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "blanc-sable",   coloris: "sable",    tshirt: "blanc", nom: "Sable · t-shirt blanc",    mockup: "assets/mockups/sable-blanc.webp",      prix: "39,99 €", prixLancement: "34,99 €" },
      { id: "noir",          coloris: "classic",  tshirt: "noir",  nom: "Classic · t-shirt noir",   mockup: "assets/mockups/classic-noir.webp",     prix: "34,99 €", prixLancement: "29,99 €" },
      { id: "blanc",         coloris: "classic",  tshirt: "blanc", nom: "Classic · t-shirt blanc",  mockup: "assets/mockups/classic-blanc.webp",    prix: "34,99 €", prixLancement: "29,99 €" }
    ],
    /* Bandeau de la Boutique (le message du prix de lancement s'ajoute devant) */
    bandeauBoutique: ["Feel the heat", "Commandes ouvertes"],
    prix: "À partir de 40 €",
    tailles: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
    /* Livraison (uniquement en Guadeloupe, pas d'envoi par la poste).
       Règle : moins de 20 km depuis Le Gosier = gratuit, puis 3 € par tranche de 10 km au-delà
       (20 à 29 km : 3 €, 30 à 39 km : 6 €, 40 à 49 km : 9 €…).
       Les distances (km) sont des estimations par la route : corrige-les si besoin. */
    livraison: {
      gratuitSousKm: 20,
      offerteLancement: true,   /* livraison offerte partout pendant le prix de lancement */
      prixParTranche: 3,
      trancheKm: 10,
      communes: [
        { nom: "Le Gosier", km: 3 },
        { nom: "Pointe-à-Pitre", km: 8 },
        { nom: "Les Abymes", km: 9 },
        { nom: "Sainte-Anne", km: 15 },
        { nom: "Baie-Mahault", km: 17 },
        { nom: "Petit-Bourg", km: 22 },
        { nom: "Morne-à-l'Eau", km: 23 },
        { nom: "Lamentin", km: 26 },
        { nom: "Saint-François", km: 27 },
        { nom: "Le Moule", km: 28 },
        { nom: "Goyave", km: 30 },
        { nom: "Petit-Canal", km: 30 },
        { nom: "Port-Louis", km: 37 },
        { nom: "Sainte-Rose", km: 38 },
        { nom: "Capesterre-Belle-Eau", km: 40 },
        { nom: "Anse-Bertrand", km: 42 },
        { nom: "Deshaies", km: 55 },
        { nom: "Trois-Rivières", km: 55 },
        { nom: "Basse-Terre", km: 58 },
        { nom: "Gourbeyre", km: 58 },
        { nom: "Saint-Claude", km: 60 },
        { nom: "Baillif", km: 62 },
        { nom: "Vieux-Fort", km: 62 },
        { nom: "Pointe-Noire", km: 68 },
        { nom: "Vieux-Habitants", km: 70 },
        { nom: "Bouillante", km: 72 }
      ]
    },
    details: [
      "100 % coton ringspun semi-peigné · 190 g/m², tissu épais et doux · coupe unisexe",
      "Monogramme TH au cœur 6 cm · dos 27 × 36 cm",
      "Impression DTF à la demande, réalisée en Guadeloupe dès réception du paiement",
      "{livraisonDetail}",
      "Livraison en Guadeloupe uniquement pour l'instant (pas encore d'envoi en Martinique, en Guyane ni en métropole)"
    ],
    precommande: {
      titre: "Commandes ouvertes",
      texte: "Les échantillons sont validés ✅ Commande ta pièce, livrée en main propre sous 3 semaines maximum. {livraison}.",
      /* Colle ici ton lien de paiement Stripe ou SumUp quand il est prêt.
         Tant qu'il est vide, le bouton ouvre le petit formulaire de précommande. */
      lienPaiement: "",
      merci: "Merci ! Ta précommande est bien reçue 🔥 Tu vas recevoir un mail avec un bouton « Payer ma commande » : règle-la par carte quand tu es prêt(e), ton prix est réservé. Ta pièce part à l'impression dès réception du paiement."
    }
  },

  /* Questions fréquentes (page Boutique). {livraisonDetail} est remplacé automatiquement. */
  faq: [
    { q: "Quand vais-je recevoir mon t-shirt ?", r: "Chaque t-shirt est imprimé à la demande en Guadeloupe. Les échantillons sont validés et la production est lancée : tu es livré(e) sous 3 semaines maximum après ton paiement. Je te contacte pour convenir du jour et du lieu de remise en main propre." },
    { q: "Comment se passe la livraison ?", r: "La remise se fait en main propre, en Guadeloupe uniquement pour l'instant. {livraisonDetail}." },
    { q: "Quelle taille choisir ?", r: "La coupe est unisexe, du XS au 3XL. Prends ta taille habituelle pour un tombé classique, ou une taille au-dessus pour un look plus ample. Les mesures exactes sont dans le guide des tailles, juste au-dessus. Un doute ? Écris-moi, je te conseille." },
    { q: "Je peux changer d'avis ?", r: "Oui : tu as 14 jours après réception pour exercer ton droit de rétractation (détails dans les conditions de vente). Pour toute question sur une taille ou un échange, écris-moi." },
    { q: "Comment entretenir mon t-shirt ?", r: "Lave-le à l'envers (c'est aussi le conseil de mon imprimeur), à 30 °C maximum. Pas de sèche-linge : laisse-le sécher à l'air libre. Ne repasse jamais sur le design : si besoin, repasse le t-shirt à l'envers. Évite l'eau de Javel et les adoucissants agressifs. C'est comme ça que le visuel reste beau longtemps." },
    { q: "Le paiement est-il sécurisé ?", r: "Oui, le paiement par carte passe par Stripe (carte bancaire, Apple Pay, Google Pay). Je ne vois jamais tes données bancaires. Tu peux aussi précommander et régler plus tard avec le lien reçu par mail." },
    { q: "C'est quoi un code ami ?", r: "Si un proche de la marque t'a donné son code (par exemple PRENOM-TH), entre-le dans le panier : tu as −10 % sur les coloris dégradés (Sunrise, Ocean, Mangrove, Sable), en plus du prix de lancement. Le Classic n'est pas concerné." }
  ],

  univers: {
    titre: "Un univers, pas juste un vêtement.",
    intro: "Tropikal Heat est né d'une idée simple : porter ce qu'on aime de nos îles, sans cliché. Le soleil qui tape, la mer qui gronde, les fleurs qui débordent des jardins. On en fait des vêtements qu'on a envie de porter tous les jours.",
    piliers: [
      { titre: "Archipel", texte: "Chaque édition raconte un lieu, une histoire, un nom de chez nous." },
      { titre: "Culture",  texte: "Des visuels travaillés comme des gravures, entre héritage et street." },
      { titre: "Vibration",texte: "Le rythme, la chaleur et l'énergie de la Guadeloupe." }
    ],
    signature: "Arnaud, fondateur de Tropikal Heat",
    fondateur: {
      prenom: "Arnaud",
      texte: "J'ai lancé Tropikal Heat avec mes propres moyens, ici en Guadeloupe, avec une envie simple : porter la chaleur de nos îles avec style. Du logo au site web, chaque détail est pensé et fait ici.",
      appel: "Je veux que cette marque aille loin, et ça commence avec vous."
    }
  },

  inscription: {
    titre: "Rejoins la famille",
    texte: "Nouvelles éditions, coulisses et bons plans réservés aux abonnés : laisse ton prénom et ton email, et tu seras le premier au courant.",
    bouton: "Je m'inscris",
    merci: "Bienvenue dans la famille ! Un mail de bienvenue t'attend dans ta boîte 📬",
    mentions: "En t'inscrivant, tu acceptes de recevoir les emails de Tropikal Heat. Tu peux te désinscrire à tout moment."
  },

  /* Sondage des coloris (page vote.html) */
  vote: {
    label: "Coloris préféré · Édition 01",
    titre: "Ton coloris préféré",
    texte: "Les 5 coloris sont tous dispo en boutique 🔥 Vote pour tes 3 préférés et découvre le coloris favori de la communauté Tropikal Heat.",
    coloris: [
      { id: "sunrise",  nom: "Sunrise",  detail: "rose hibiscus → orange mangue" },
      { id: "ocean",    nom: "Ocean",    detail: "bleu roi → lagon" },
      { id: "mangrove", nom: "Mangrove", detail: "vert émeraude → vert d'eau" },
      { id: "sable",    nom: "Sable",    detail: "or profond → sable chaud" },
      { id: "classic",  nom: "Classic",  detail: "une seule couleur, noir ou blanc" }
    ],
    merci: "Merci pour ton vote 🔥 Voici le classement de la communauté :",
    dejaVote: "Tu as déjà voté, merci 🔥 Voici le classement de la communauté :"
  },

  contact: {
    titre: "Je t'écoute",
    texte: "Une question sur une taille, une précommande, une collab ? Écris-moi, je te réponds sous 24 à 48 h.",
    sujets: ["Précommande", "Question sur une taille", "Collaboration", "Autre"]
  }
};
