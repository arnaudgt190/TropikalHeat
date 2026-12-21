/* =========================================================
   TROPIKAL HEAT · LOGIQUE DU SITE
   Remplit les pages à partir de content.js, gère le menu,
   le choix des variantes et la précommande.
   ========================================================= */
(function () {
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const get = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), C);
  const page = document.body.dataset.page;

  /* ---------- Livraison : un seul message, qui suit le prix de lancement ----------
     {livraison} et {livraisonDetail} dans content.js sont remplacés ici, pour ne jamais se contredire */
  (() => {
    const E0 = C.edition || {}, L = E0.livraison || {}, LC = E0.lancement || {};
    const fin = LC.jusquau ? new Date(LC.jusquau + "T23:59:59-04:00") : null;
    const offerte = !!L.offerteLancement && !!LC.actif && (!fin || Date.now() <= fin.getTime());
    const date = (fin && LC.afficherDate !== false) ? fin.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "America/Guadeloupe" }) : "";
    const regle = `gratuite à moins de ${L.gratuitSousKm} km du Gosier (Pointe-à-Pitre, Les Abymes, Baie-Mahault, Sainte-Anne…), à partir de ${L.prixParTranche} € ailleurs en Guadeloupe`;
    const court = offerte ? `Livraison offerte partout en Guadeloupe${date ? " jusqu'au " + date : " pendant le lancement"}` : `Livraison gratuite à moins de ${L.gratuitSousKm} km du Gosier`;
    const detail = offerte ? `Livraison offerte partout en Guadeloupe${date ? " jusqu'au " + date : ""} (prix de lancement), puis ${regle}` : `Livraison ${regle}`;
    const remplace = (o) => {
      if (typeof o === "string") return o.replace(/\{livraison\}/g, court).replace(/\{livraisonDetail\}/g, detail);
      if (Array.isArray(o)) return o.map(remplace);
      if (o && typeof o === "object") { Object.keys(o).forEach((k) => { o[k] = remplace(o[k]); }); return o; }
      return o;
    };
    remplace(C);
  })();


  /* ---------- Envoi d'un formulaire vers le Google Apps Script (arrive dans ta boîte mail) ---------- */
  const OUVERTURE = Date.now();
  async function envoyer(f, extra, merci) {
    const msg = $(".form-msg", f), btn = $('button[type="submit"]', f);
    if (!f.checkValidity()) { msg.textContent = "Il manque une info : vérifie les champs."; f.reportValidity(); return false; }
    const d = new FormData(f);
    /* anti-robots : un humain met plus de 3 secondes à remplir un formulaire
       (l'ancien champ caché était parfois rempli par la saisie automatique de Chrome) */
    if (Date.now() - OUVERTURE < 3000) { msg.textContent = "Envoi en cours…"; return false; }
    Object.entries(extra).forEach(([k, v]) => d.append(k, v));
    d.append("page", location.pathname);
    btn.disabled = true;
    msg.textContent = "Envoi en cours…";
    try {
      const r = await fetch(C.marque.formulaire, { method: "POST", body: new URLSearchParams(d) });
      if (!r.ok) throw new Error();
      const rep = await r.json().catch(() => ({}));
      if (rep.ok === false) throw new Error();
      f.reset();
      f.classList.add("sent");
      msg.textContent = merci;
      return true;
    } catch (err) {
      btn.disabled = false;
      msg.innerHTML = `Oups, l'envoi n'est pas passé. Réessaie, ou écris-moi à <a href="mailto:${C.marque.email}">${C.marque.email}</a>.`;
      return false;
    }
  }

  /* ---------- Mot-symbole : T et H mis en avant ---------- */
  const wordmark = () =>
    '<span class="wm"><b>T</b>ropikal <b>H</b>eat</span>';

  /* ---------- En-tête et pied de page communs ---------- */
  const nav = [
    ["index.html", "Accueil", "accueil"],
    ["karukera.html", "Boutique", "edition"],
    ["univers.html", "Univers", "univers"],
    ["vote.html", "Vote", "vote"],
    ["contact.html", "Contact", "contact"]
  ];
  $("#header").innerHTML = `
    <a class="brand" href="index.html" aria-label="Tropikal Heat, accueil">
      <img src="assets/embleme.svg" alt="" width="44" height="37">${wordmark()}
    </a>
    <nav aria-label="Navigation principale"><ul>
      ${nav.map(([h, l, p]) => `<li><a href="${h}" ${p === page ? 'aria-current="page"' : ""}>${l}</a></li>`).join("")}
    </ul></nav>
    <div class="head-actions">
      <a class="cart-link" href="panier.html" ${page === "panier" ? 'aria-current="page"' : ""} aria-label="Mon panier">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.6-1.2L21 8H6.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="20" r="1.4" fill="currentColor"/><circle cx="17.5" cy="20" r="1.4" fill="currentColor"/></svg>
        <span class="cart-count" hidden>0</span>
      </a>
      <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span></button>
    </div>`;
  $(".burger").addEventListener("click", (e) => {
    const open = document.body.classList.toggle("menu-open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });

  /* ---------- WhatsApp : lien direct + bouton flottant ---------- */
  /* « Bonjour » ou « Bonsoir » selon l'heure de Guadeloupe ({salut} dans whatsappMessage), recalculé au moment du clic */
  function salut() {
    const h = Number(parseInt(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Guadeloupe" }).format(new Date()), 10));
    return h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
  }
  function lienWA() { return `https://wa.me/${C.marque.whatsapp}?text=${encodeURIComponent((C.marque.whatsappMessage || "").replace(/\{salut\}/g, salut()))}`; }
  /* l'heure peut changer pendant que la page reste ouverte : on remet le lien à jour juste avant le clic */
  document.addEventListener("pointerdown", (e) => { const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (a && C.marque.whatsapp) a.href = lienWA(); }, true);
  document.addEventListener("focusin", (e) => { const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]'); if (a && C.marque.whatsapp) a.href = lienWA(); });
  if (C.marque.whatsapp && page !== "payer") {
    const wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = lienWA();
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.setAttribute("aria-label", "M'écrire sur WhatsApp");
    wa.innerHTML = `<img src="assets/whatsapp-glyph-blanc.svg" width="24" height="24" alt=""><span>WhatsApp</span>`;
    document.body.appendChild(wa);
  }

  $("#footer").innerHTML = `
    <div class="foot-top">
      <img src="assets/monogramme.svg" alt="" width="72" height="72">
      <p class="foot-slogan">${C.marque.slogan}</p>
      <p class="foot-base">${C.marque.baseline}</p>
    </div>
    <div class="foot-row">
      <span>© ${new Date().getFullYear()} ${C.marque.nom} · ${C.marque.ville}</span>
      <span class="foot-links">
        <a href="${C.marque.instagram}" target="_blank" rel="noopener">Instagram</a>
        ${C.marque.tiktok ? `<a href="${C.marque.tiktok}" target="_blank" rel="noopener">TikTok</a>` : ""}
        ${C.marque.whatsapp ? `<a href="${lienWA()}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
        <a href="mailto:${C.marque.email}">${C.marque.email}</a>
      </span>
    </div>
    <div class="foot-legal">
      <a href="mentions-legales.html">Mentions légales</a>
      <a href="cgv.html">Conditions de vente</a>
      <a href="confidentialite.html">Confidentialité</a>
    </div>`;

  /* ---------- Textes simples : data-c="chemin.dans.content" ---------- */
  $$("[data-c]").forEach((el) => {
    const v = get(el.dataset.c);
    if (v !== undefined) el.textContent = v;
  });

  /* ---------- Première lettre en dégradé : data-initial ---------- */
  $$("[data-initial]").forEach((el) => {
    const t = el.textContent;
    if (!t) return;
    const b = document.createElement("b");
    b.className = "ini";
    b.textContent = t[0];
    el.textContent = t.slice(1);
    el.prepend(b);
  });

  /* ---------- Listes : data-list="chemin" + <template> ---------- */
  $$("[data-list]").forEach((el) => {
    const items = get(el.dataset.list) || [];
    const tpl = el.querySelector("template");
    items.forEach((item) => {
      const node = tpl.content.cloneNode(true);
      $$("[data-f]", node).forEach((f) => {
        const k = f.dataset.f;
        f.textContent = typeof item === "string" ? item : item[k];
      });
      el.appendChild(node);
    });
  });

  /* ---------- Outils prix ---------- */
  const E = C.edition;
  const euros = (n) => { n = Math.round(n * 100) / 100; return (Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")) + "\u00a0€"; };
  const num = (s) => parseFloat(String(s).replace(",", ".")) || 0;
  const pluriel = (n) => n > 1 ? "s" : "";

  /* ---------- Prix de lancement : pièces restantes (lues dans le Google Sheet) ---------- */
  const LCT = E.lancement || { actif: false, pieces: 0 };
  const finLct = LCT.jusquau ? new Date(LCT.jusquau + "T23:59:59-04:00") : null;
  let enLancement = !!LCT.actif && (!finLct || Date.now() <= finLct.getTime());
  const dateFinLct = finLct ? finLct.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "America/Guadeloupe" }) : "";
  /* afficherDate: false → on écrit « pour une durée limitée » au lieu de la date de fin */
  const quandLct = LCT.afficherDate === false ? "pour une durée limitée" : "jusqu'au " + dateFinLct;
  const packActif = () => !!(E.pack || {}).actif && !(enLancement && (E.pack || {}).horsLancement);
  /* Offre temporaire (ex. Merry cHrEAsTmas) : le 2e t-shirt de chaque paire (le moins cher) à −pct % */
  const OF = E.offre || {};
  const offreOn = !!(OF.actif && OF.pct && (!OF.jusquau || Date.now() <= new Date(OF.jusquau + "T23:59:59-04:00").getTime()));
  let restantes = null;
  const prixAffiche = (v) => (enLancement && v.prixLancement) ? v.prixLancement : v.prix;
  const prixDe = (v) => num(prixAffiche(v));
  const restantesLancement = (async () => {
    if (!LCT.actif || finLct || !C.marque.formulaire || !($(".marquee-track") || page === "edition" || page === "panier")) return null;
    try {
      const r = await fetch(C.marque.formulaire + "?action=stock");
      const j = await r.json();
      return typeof j.reservees === "number" ? Math.max(0, LCT.pieces - j.reservees) : null;
    } catch (err) { return null; }
  })();
  restantesLancement.then((n) => {
    if (n === null) return;
    restantes = n;
    if (n <= 0) enLancement = false;
    document.dispatchEvent(new CustomEvent("lancement:maj"));
  });
  const livOfferte = () => enLancement && (E.livraison || {}).offerteLancement;
  const texteLancement = (apres) => finLct ? `<b>Prix de lancement</b> · ${quandLct}${apres ? ", puis " + apres : ""}${livOfferte() ? " · livraison offerte partout en Guadeloupe 🎁" : ""}` : `<b>Prix de lancement</b> · ${restantes === null
    ? `réservé aux ${LCT.pieces} premières pièces payées`
    : `plus que ${restantes} pièce${pluriel(restantes)} à ce prix`}${apres ? ", puis " + apres : ""}`;

  /* ---------- Bandeau défilant ---------- */
  /* Vague de production (ex. Noël) : affichée jusqu'à vague.jusquau inclus, heure de Guadeloupe */
  const VG = C.accueil.vague || {};
  const vagueOn = !!(VG.actif && VG.texte && (!VG.jusquau || Date.now() <= new Date(VG.jusquau + "T23:59:59-04:00").getTime()));
  const marquee = $(".marquee-track");
  if (marquee) {
    const dessine = (extra) => {
      const base = page === "edition" ? E.bandeauBoutique : C.accueil.bandeau;
      const mots = [vagueOn ? VG.texte : "", offreOn ? `🎄 ${OF.nom} · le 2e t-shirt à −${OF.pct} %${OF.afficherDate === false ? " · offre limitée" : OF.jusquau ? " jusqu'au " + new Date(OF.jusquau + "T12:00:00-04:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : ""}` : "", extra].filter(Boolean).concat(base);
      marquee.innerHTML = mots.map((w) => `<span>${w}</span><i>✦</i>`).join("").repeat(6);
      marquee.style.animationDuration = mots.length * 12 + "s"; /* même vitesse quel que soit le nombre de messages */
    };
    dessine(!enLancement ? "" : finLct ? `Prix de lancement · ${quandLct}${livOfferte() ? " · livraison offerte" : ""}` : `Prix de lancement · ${LCT.pieces} premières pièces`);
    restantesLancement.then((n) => {
      if (n === null) return;
      dessine(n > 0 ? `Prix de lancement · plus que ${n} pièce${pluriel(n)}` : "");
    });
  }

  /* ---------- Compteur : les chiffres d'un prix tournent quand il change ---------- */
  const roll = (el, text) => {
    const chars = [...text];
    const same = el.dataset.roll && el.childElementCount === chars.length &&
      chars.every((c, i) => /\d/.test(c) === el.children[i].classList.contains("rd"));
    if (!same) {
      el.dataset.roll = "1";
      el.innerHTML = chars.map((c) => /\d/.test(c)
        ? `<span class="rd" aria-hidden="true"><span class="rd-col">${"0123456789".split("").map((n) => `<span>${n}</span>`).join("")}</span></span>`
        : `<span class="rc" aria-hidden="true">${c === " " ? "&nbsp;" : c}</span>`).join("");
      el.offsetWidth; /* force le rendu avant l'animation */
    }
    el.setAttribute("aria-label", text);
    chars.forEach((c, i) => {
      if (/\d/.test(c)) el.children[i].firstChild.style.transform = `translateY(-${c}0%)`;
    });
  };

  /* ---------- Panier (gardé dans le navigateur du visiteur) ---------- */
  const CLE = "th-panier";
  const lirePanier = () => {
    try {
      const p = JSON.parse(localStorage.getItem(CLE) || "[]");
      return Array.isArray(p) ? p.filter((l) => E.variantes.some((v) => v.id === l.id) && l.qte > 0) : [];
    } catch (err) { return []; }
  };
  let panier = lirePanier();
  const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);
  const majBadge = () => {
    const n = nbArticles();
    $$(".cart-count").forEach((el) => { el.textContent = n; el.hidden = n === 0; });
    $$(".cart-link").forEach((el) => el.setAttribute("aria-label", `Mon panier, ${n} article${pluriel(n)}`));
  };
  const sauverPanier = () => {
    try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (err) { /* navigation privée stricte : le panier vit le temps de la page */ }
    majBadge();
  };
  const ajouterAuPanier = (id, taille) => {
    const l = panier.find((x) => x.id === id && x.taille === taille);
    if (l) l.qte += 1; else panier.push({ id, taille, qte: 1 });
    sauverPanier();
  };
  majBadge();
  /* Code ami : un lien partagé (…?code=KEVIN-TH) garde le code pour le panier */
  const CLE_CODE = "th-code-ami";
  const PR = E.parrainage || {};
  try {
    const c = new URLSearchParams(location.search).get("code");
    if (PR.actif && c && /^[A-Za-z0-9-]{2,24}$/.test(c)) localStorage.setItem(CLE_CODE, c.toUpperCase());
  } catch (err) { /* navigation privée stricte */ }

  /* le panier se met à jour si un autre onglet du site le modifie */
  window.addEventListener("storage", (e) => { if (e.key === CLE) { panier = lirePanier(); majBadge(); document.dispatchEvent(new CustomEvent("panier:maj")); } });

  /* ---------- Livraison par commune ---------- */
  const L = E.livraison;
  const frais = (km) => ((enLancement && L.offerteLancement) || km < L.gratuitSousKm ? 0 : (Math.floor((km - L.gratuitSousKm) / L.trancheKm) + 1) * L.prixParTranche);
  const versCommune = (n) => n.startsWith("Les ") ? "aux " + n.slice(4) : n.startsWith("Le ") ? "au " + n.slice(3) : n.startsWith("La ") ? "à la " + n.slice(3) : "à " + n;
  const livraisons = L.communes.map((c) => {
    const gosier = c.nom === "Le Gosier";
    const prix = frais(c.km);
    return {
      nom: gosier ? "Livraison au Gosier" : `Livraison ${versCommune(c.nom)}`,
      label: gosier ? "Livraison au Gosier · gratuite" : `Livraison ${versCommune(c.nom)} · ${prix ? "+ " + euros(prix) : "gratuite"}`,
      detail: gosier ? "" : `${c.nom}, environ ${c.km} km du Gosier`,
      prix
    };
  });

  /* ---------- Contact : WhatsApp ---------- */
  if ($("#wa-contact") && C.marque.whatsapp) {
    $("#wa-contact").hidden = false;
    $("#wa-link").href = lienWA();
    $("#wa-num").textContent = C.marque.whatsappAffiche || "";
  }

  /* ---------- Accueil : carrousel avec tous les coloris (construit depuis content.js) ---------- */
  const homeTrack = $("#home-track");
  if (homeTrack) {
    const nb = E.variantes.length;
    homeTrack.innerHTML = E.variantes.map((v, i) => {
      const col = (E.coloris || []).find((c) => c.id === v.coloris);
      return `<figure class="car-slide" aria-roledescription="diapositive" aria-label="${i + 1} sur ${nb}">
          <img src="${v.mockup}" alt="T-shirt ${v.tshirt} KARUKERA coloris ${col ? col.nom : v.coloris} : monogramme TH devant et visuel du dos" width="1800" height="1005"${i ? ' loading="lazy"' : ""}>
          <figcaption>${v.nom}</figcaption>
        </figure>`;
    }).join("");
  }

  /* ---------- Accueil : grille des coloris avec les prix ---------- */
  const grille = $("#grille-coloris");
  if (grille) {
    const carte = (c) => {
      const v = E.variantes.find((x) => x.coloris === c.id && x.tshirt === "noir") || E.variantes.find((x) => x.coloris === c.id);
      if (!v) return "";
      const promo = enLancement && v.prixLancement && v.prixLancement !== v.prix;
      /* Pas de prix barré : le prix normal n'a encore jamais été pratiqué (règle du prix de référence). On l'annonce comme prix à venir. */
      return `<a class="gc-card" href="karukera.html?coloris=${c.id}" data-coloris="${c.id}">
        <span class="gc-photos" aria-label="Coloris ${c.nom} sur t-shirt noir et blanc : fais glisser">
          <img src="assets/vote/${c.id}-noir.webp?v=5" alt="Dos du t-shirt noir KARUKERA, coloris ${c.nom}" width="720" height="720" loading="lazy">
          <img src="assets/vote/${c.id}-blanc.webp?v=5" alt="Dos du t-shirt blanc KARUKERA, coloris ${c.nom}" width="720" height="720" loading="lazy">
        </span>
        <span class="gc-points" aria-hidden="true"><i class="on"></i><i></i></span>
        <span class="gc-nom">${c.nom}</span>
        <span class="gc-detail">${c.detail}</span>
        <span class="gc-prix"><b>${prixAffiche(v)}</b>${promo ? `<small>Prix de lancement · puis ${v.prix}</small>` : ""}</span>
      </a>`;
    };
    /* Ordinateur : au survol, on montre la version t-shirt blanc */
    if (matchMedia("(hover: hover)").matches) {
      grille.addEventListener("mouseover", (e) => { const ph = e.target.closest(".gc-card") && e.target.closest(".gc-card").querySelector(".gc-photos"); if (ph) ph.scrollTo({ left: ph.clientWidth, behavior: "smooth" }); });
      grille.addEventListener("mouseout", (e) => { const card = e.target.closest(".gc-card"); if (card && !card.contains(e.relatedTarget)) card.querySelector(".gc-photos").scrollTo({ left: 0, behavior: "smooth" }); });
    }
    /* Photos noir / blanc : on suit le défilement pour les points et le lien (karukera.html?coloris=…&tshirt=blanc) */
    grille.addEventListener("scroll", (e) => {
      const ph = e.target.closest && e.target.closest(".gc-photos");
      if (!ph) return;
      const blanc = ph.scrollLeft > ph.clientWidth / 2;
      const card = ph.closest(".gc-card");
      card.querySelectorAll(".gc-points i").forEach((p, k) => p.classList.toggle("on", k === (blanc ? 1 : 0)));
      card.href = `karukera.html?coloris=${card.dataset.coloris}${blanc ? "&tshirt=blanc" : ""}`;
    }, true);
    const dessineGrille = () => { grille.innerHTML = E.coloris.map(carte).join(""); };
    dessineGrille();
    document.addEventListener("lancement:maj", dessineGrille);
  }

  /* ---------- Questions fréquentes ---------- */
  const faq = $("#faq");
  if (faq && C.faq) {
    faq.innerHTML = C.faq.map((x) => `<details class="faq-item"><summary>${x.q}</summary><p>${x.r}</p></details>`).join("");
  }

  /* ---------- Moyens de paiement acceptés ---------- */
  $$("[data-paiements]").forEach((el) => {
    el.innerHTML = ["Carte bancaire", "Visa", "Mastercard", "Apple Pay", "Google Pay"].map((m) => `<span>${m}</span>`).join("") + `<em>🔒 Paiement sécurisé par Stripe</em>`;
  });

  /* ---------- Page Boutique : variantes, tailles, ajout au panier ---------- */
  if (page === "edition") {
    const pn = $("#pack-note"), PK = E.pack || {};
    if (pn && offreOn) {
      pn.hidden = false;
      pn.innerHTML = `<b>${OF.nom}</b> · ${OF.accroche || `le 2e t-shirt à −${OF.pct} %`}, appliqué dans le panier`;
    } else if (pn && packActif()) {
      pn.hidden = false;
      pn.innerHTML = `<b>Pack</b> · −${PK.remiseParPiece} € par pièce dès la 2e${PK.max ? ` (jusqu'à −${PK.max} €)` : ""}, appliqué dans le panier`;
    }
    const car = $("#product-car");
    /* Slides du carrousel construites depuis content.js */
    $(".car-track", car).innerHTML = E.variantes.map((v, i) => `
      <figure class="car-slide" data-id="${v.id}" aria-roledescription="diapositive"${v.coloris === E.variantes[0].coloris ? "" : " hidden"}>
        <img src="${v.mockup}" alt="T-shirt KARUKERA ${v.nom}, devant et dos" width="1800" height="1005"${i ? ' loading="lazy"' : ""}>
        <figcaption>${v.nom}</figcaption>
      </figure>`).join("");
    const cWrap = $("#coloris"), tWrap = $("#tshirts");
    const sWrap = $("#sizes");
    let variant = E.variantes[0];
    let size = E.tailles.indexOf("M") >= 0 ? "M" : (E.tailles[1] || E.tailles[0]);
    const trouve = (coloris, tshirt) => E.variantes.find((v) => v.coloris === coloris && v.tshirt === tshirt);

    const majLancement = () => {
      const el = $("#launch");
      el.hidden = !enLancement;
      if (enLancement) el.innerHTML = texteLancement(variant.prix);
    };
    /* Mini-aperçu collé sous l'en-tête : on voit toujours le t-shirt choisi pendant qu'on choisit coloris, t-shirt et taille */
    const mini = document.createElement("button");
    mini.type = "button";
    mini.id = "mini-apercu";
    mini.setAttribute("aria-label", "Revoir la photo du t-shirt choisi");
    mini.innerHTML = `<span class="ma-img"><img alt="" width="240" height="240"></span><span class="ma-txt"><b></b><small></small></span><span class="ma-prix"></span>`;
    document.body.appendChild(mini);
    mini.addEventListener("click", () => car.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }));
    /* les 10 petites images (≈ 8 Ko chacune) sont préchargées : l'image change en même temps que le texte */
    const dosDe = (v) => v.mockup.replace("mockups/", "mockups/dos/");
    const dosPrets = {};
    E.variantes.forEach((v) => { const im = new Image(); im.src = dosDe(v); dosPrets[v.id] = im.decode ? im.decode().catch(() => {}) : Promise.resolve(); });
    let jetonMini = 0;
    const majMini = (anime) => {
      if (!variant) return;
      const v = variant, t = size, j = ++jetonMini;
      const appliquer = () => {
        if (j !== jetonMini) return; /* un autre choix est arrivé entre-temps */
        $("img", mini).src = dosDe(v);
        $("b", mini).textContent = v.nom;
        $("small", mini).textContent = "Taille " + t;
        $(".ma-prix", mini).textContent = prixAffiche(v);
        if (anime) { mini.classList.remove("ma-pop"); mini.offsetWidth; mini.classList.add("ma-pop"); }
      };
      Promise.race([dosPrets[v.id] || Promise.resolve(), new Promise((r) => setTimeout(r, 600))]).then(appliquer);
    };
    if ("IntersectionObserver" in window) {
      let photoVue = true, achatVu = false;
      const maj = () => {
        const on = !photoVue && achatVu;
        if (on) { const r = $(".ed-buy").getBoundingClientRect(); mini.style.left = innerWidth >= 900 ? Math.round(r.left + r.width / 2) + "px" : ""; }
        mini.classList.toggle("on", on);
      };
      new IntersectionObserver(([e]) => { photoVue = e.isIntersecting; maj(); }, { rootMargin: "-80px 0px 0px 0px" }).observe(car);
      new IntersectionObserver(([e]) => { achatVu = e.isIntersecting; maj(); }).observe($(".ed-buy"));
    }
    const pick = (v, fromCar) => {
      variant = v;
      roll($("#price"), prixAffiche(v));
      majLancement();
      $$("button", cWrap).forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === v.coloris));
      $$("button", tWrap).forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === v.tshirt));
      const col = E.coloris.find((c) => c.id === v.coloris);
      $("#coloris-detail").textContent = col ? "· " + col.detail : "";
      /* carrousel : seulement les photos du coloris choisi (t-shirt noir et blanc) */
      const slidesCar = $$(".car-slide", car);
      const change = slidesCar.some((sl) => sl.hidden !== (variante(sl.dataset.id).coloris !== v.coloris));
      slidesCar.forEach((sl) => { sl.hidden = variante(sl.dataset.id).coloris !== v.coloris; });
      const pos = slidesCar.filter((sl) => !sl.hidden).findIndex((sl) => sl.dataset.id === v.id);
      if (change && car.refresh) car.refresh(pos);
      else if (!fromCar && car.goTo) car.goTo(pos);
      majMini(!fromCar);
    };
    const variante = (id) => E.variantes.find((x) => x.id === id);
    /* les photos des autres coloris se chargent en arrière-plan : plus de saut au premier clic */
    const precharger = () => $$(".car-slide img", car).forEach((im) => { im.loading = "eager"; });
    if (document.readyState === "complete") setTimeout(precharger, 800); else window.addEventListener("load", () => setTimeout(precharger, 800));
    car.addEventListener("car:change", (e) => {
      const sl = $$(".car-slide", car).filter((x) => !x.hidden)[e.detail];
      if (sl && sl.dataset.id !== variant.id) pick(variante(sl.dataset.id), true);
    });
    /* boutons Coloris (Sunrise, Ocean, Classic) */
    const dn = $("#demande-note");
    if (dn && E.production) { dn.textContent = E.production; dn.hidden = false; }
    E.coloris.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.id = c.id;
      b.className = "swatch";
      b.innerHTML = `<span style="background:${c.pastille}"></span><span>${c.nom} · <em></em></span>` +
        (c.vedette ? `<small class="sw-badge sw-phare">Pièce phare</small>` : "");
      b.addEventListener("click", () => pick(trouve(c.id, variant.tshirt)));
      cWrap.appendChild(b);
    });
    if (C.marque.formulaire) fetch(C.marque.formulaire + "?action=votes").then((r) => r.json()).then((j) => {
      if (!j.ok || !j.coloris) return;
      const compte = {};
      Object.entries(j.coloris).forEach(([cle, n]) => String(cle).split(",").forEach((id) => {
        id = id.trim(); if (id) compte[id] = (compte[id] || 0) + n;
      }));
      const top = Object.keys(compte).sort((a, b) => compte[b] - compte[a])[0];
      const btn = top && $(`button[data-id="${top}"]`, cWrap);
      if (btn && !$(".sw-phare", btn)) btn.insertAdjacentHTML("beforeend", `<small class="sw-badge sw-fav" title="Coloris préféré de la communauté">⭐ Favori</small>`);
    }).catch(() => {});
    const prixColoris = () => $$("button", cWrap).forEach((b) => { $("em", b).textContent = prixAffiche(trouve(b.dataset.id, variant.tshirt)); });
    prixColoris();
    /* boutons T-shirt (noir, blanc) */
    [["noir", "Noir", "#0b0b0b"], ["blanc", "Blanc", "#f4f1ec"]].forEach(([id, nom, fond]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.id = id;
      b.className = "swatch";
      b.innerHTML = `<span style="background:${fond}"></span><span>${nom}</span>`;
      b.addEventListener("click", () => pick(trouve(variant.coloris, id)));
      tWrap.appendChild(b);
    });
    E.tailles.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.setAttribute("aria-pressed", t === size);
      b.addEventListener("click", () => {
        size = t;
        $$("button", sWrap).forEach((x) => x.setAttribute("aria-pressed", x === b));
        majMini(true);
      });
      sWrap.appendChild(b);
    });
    /* karukera.html?coloris=ocean : arrive directement sur le bon coloris (grille de l'accueil) */
    const colParam = new URLSearchParams(location.search).get("coloris");
    const tsParam = new URLSearchParams(location.search).get("tshirt") === "blanc" ? "blanc" : "noir";
    if (colParam && trouve(colParam, tsParam)) variant = trouve(colParam, tsParam);
    pick(variant, true);
    const stockL = $("#stock-launch");
    if (stockL) stockL.hidden = !enLancement;
    document.addEventListener("lancement:maj", () => {
      if (stockL) stockL.hidden = !enLancement;
      prixColoris();
      pick(variant, true);
    });

    const addBtn = $("#add-to-cart"), added = $("#added");
    addBtn.addEventListener("click", () => {
      ajouterAuPanier(variant.id, size);
      added.hidden = false;
      $("#added-text").textContent = `${variant.nom} · taille ${size} ajouté au panier`;
      addBtn.classList.remove("pop"); addBtn.offsetWidth; addBtn.classList.add("pop");
      $$(".cart-link").forEach((c) => { c.classList.remove("pop"); c.offsetWidth; c.classList.add("pop"); });
    });
  }

  /* ---------- Page Panier ---------- */
  if (page === "panier") {
    const liste = $("#cart-list"), vide = $("#cart-empty"), plein = $("#cart-full");
    const sel = $("#shipping");
    livraisons.forEach((o, i) => sel.add(new Option(o.label, i)));
    let ship = livraisons[0];
    const variante = (id) => E.variantes.find((v) => v.id === id);
    const sousTotal = () => panier.reduce((s, l) => s + prixDe(variante(l.id)) * l.qte, 0);
    const PACK = E.pack || {};
    /* Offre : prix unitaires du plus cher au moins cher, un sur deux (2e, 4e…) à −pct %. Même calcul que le script Google. */
    const remiseOffre = () => {
      if (!offreOn) return 0;
      const u = [];
      panier.forEach((l) => { const v = variante(l.id); for (let k = 0; k < l.qte; k++) u.push(prixDe(v)); });
      u.sort((a, b) => b - a);
      const base = u.reduce((s, p, i) => s + (i % 2 ? p : 0), 0);
      return Math.round(base * OF.pct) / 100;
    };
    const remisePackSeul = (n) => packActif() && n >= 2 ? Math.min(PACK.remiseParPiece * (n - 1), PACK.max || Infinity) : 0;
    const remisePack = (n) => offreOn ? (n === nbArticles() ? remiseOffre() : 0) : remisePackSeul(n);
    let ami = null;   /* { code, prenom } une fois le code vérifié par le script */
    /* Code ami : seulement sur les coloris qui ne sont pas dans parrainage.exclus (ex. Classic).
       La remise pack éventuelle est répartie au prorata, exactement comme dans le script Google. */
    const exclus = PR.exclus || [];
    const eligible = (v) => v && exclus.indexOf(v.coloris) < 0;
    const sousTotalAmi = () => panier.reduce((s, l) => s + (eligible(variante(l.id)) ? prixDe(variante(l.id)) * l.qte : 0), 0);
    const remiseAmi = () => {
      if (!ami) return 0;
      const st = sousTotal(), base = sousTotalAmi();
      if (!st || !base) return 0;
      const pack = remisePack(nbArticles()) * base / st;
      return Math.round((base - pack) * (PR.remise || 0)) / 100;
    };
    const remiseAmiSeule = () => {
      if (!ami) return 0;
      return Math.round(sousTotalAmi() * (PR.remise || 0)) / 100;
    };
    /* Non cumulable : avec l'offre, on garde la meilleure des deux remises (offre OU code ami) */
    const offreGagne = () => !(offreOn && ami && remiseAmiSeule() > remiseOffre());
    const remiseGroupe = () => offreOn ? (offreGagne() ? remiseOffre() : 0) : remisePack(nbArticles());
    const remiseAmiFinale = () => offreOn ? (offreGagne() ? 0 : remiseAmiSeule()) : remiseAmi();
    const totalFinal = () => sousTotal() - remiseGroupe() - remiseAmiFinale() + ship.prix;

    const dessiner = () => {
      const n = nbArticles();
      vide.hidden = n > 0;
      plein.hidden = n === 0;
      if (!n) {
        $("#cart-count-title").textContent = "";
        liste.innerHTML = "";
        liste.dataset.sig = "";
        return;
      }
      /* la liste n'est reconstruite que si un article est ajouté ou supprimé,
         sinon les chiffres (quantité, prix) tournent en place */
      const sig = panier.map((l) => l.id + "|" + l.taille).join(",");
      if (liste.dataset.sig !== sig) {
        liste.dataset.sig = sig;
        liste.innerHTML = panier.map((l, i) => {
          const v = variante(l.id);
          return `<li class="cart-item">
            <img src="${v.mockup}" alt="" width="1800" height="1005" loading="lazy">
            <div class="ci-info">
              <p class="ci-name">${E.nom} · ${v.nom}</p>
              <p class="ci-meta">Taille ${l.taille} · <span class="ci-unit"></span> l'unité</p>
              <div class="ci-actions">
                <div class="qty" role="group" aria-label="Quantité">
                  <button type="button" data-moins="${i}" aria-label="Retirer un exemplaire"${panier[i].qte < 2 ? " disabled" : ""}>−</button>
                  <span class="ci-qty" aria-live="polite"></span>
                  <button type="button" data-plus="${i}" aria-label="Ajouter un exemplaire">+</button>
                </div>
                <button type="button" class="ci-remove" data-suppr="${i}" aria-label="Supprimer l'article : maintiens appuyé"><span>Maintiens pour supprimer</span></button>
              </div>
            </div>
            <p class="ci-price"></p>
          </li>`;
        }).join("");
      }
      $$(".cart-item", liste).forEach((li, i) => {
        const l = panier[i], v = variante(l.id);
        $(".ci-unit", li).textContent = prixAffiche(v);
        roll($(".ci-qty", li), String(l.qte));
        $("[data-moins]", li).disabled = l.qte < 2;
        roll($(".ci-price", li), euros(prixDe(v) * l.qte));
      });
      roll($("#subtotal"), euros(sousTotal()));
      const remise = remiseGroupe(), pl = $("#pack-line"), ph = $("#pack-hint");
      pl.hidden = !remise;
      if (remise) { $("#pack-label").textContent = offreOn ? `🎄 ${OF.nom} · −${OF.pct} %` : `🔥 Remise pack · ${n} pièces`; roll($("#pack-amount"), "−" + euros(remise)); }
      if (offreOn) {
        ph.hidden = n % 2 === 0;
        ph.textContent = `Ajoute un ${n === 1 ? "2e" : "autre"} t-shirt : −${OF.pct} % sur le moins cher 🎁`;
      } else {
        const enPlus = remisePackSeul(n + 1) - remise;
        ph.hidden = !packActif() || !enPlus;
        if (enPlus) ph.textContent = n === 1 ? `Ajoute une 2e pièce et économise ${euros(enPlus)} 🔥` : `Encore 1 pièce et tu économises ${euros(enPlus)} de plus`;
      }
      const cl = $("#code-line");
      cl.hidden = !ami || !remiseAmiFinale();
      if (ami) { $("#code-label").textContent = `🎟️ Code ami · ${ami.prenom} · −${PR.remise} %`; roll($("#code-amount"), "−" + euros(remiseAmiFinale())); }
      if (ami && exclus.length) {
        const mc = $("#code-msg");
        mc.className = "promo-msg " + (sousTotalAmi() ? "ok" : "ko");
        mc.textContent = offreOn && sousTotalAmi() && offreGagne() && remiseOffre() ? `Non cumulable avec ${OF.nom} : on t'applique la meilleure remise 😉` : sousTotalAmi() ? `✅ Code de ${ami.prenom} : −${PR.remise} % sur les coloris dégradés` : `Le code de ${ami.prenom} s'applique aux coloris dégradés (Sunrise, Ocean, Mangrove, Sable) 😉`;
      }
      $("#cart-count-title").textContent = `${n} article${pluriel(n)}`;
      $("#ship-note").textContent = ship.detail ? `${ship.detail} · ${ship.prix ? "frais " + euros(ship.prix) : "livraison offerte"}` : "";
      roll($("#total"), euros(totalFinal()));
      const lc = $("#cart-launch");
      lc.hidden = !enLancement && !vagueOn;
      lc.innerHTML = [enLancement ? texteLancement("") : "", vagueOn ? `<b>${VG.texte}</b>` : ""].filter(Boolean).join("<br>");
    };
    /* Supprimer = maintenir appuyé 0,8 s (évite les suppressions par erreur) */
    let tenue = null;
    const aide = (b, type) => {
      const sp = $("span", b);
      if (!sp.dataset.txt) sp.dataset.txt = sp.textContent;
      sp.textContent = type === "touch" ? "Garde le doigt appuyé 👆" : type === "clavier" ? "Garde la touche appuyée 👆" : "Garde le clic appuyé 👆";
      b.classList.remove("is-nudge"); b.offsetWidth; b.classList.add("is-nudge");
      clearTimeout(b._aide);
      b._aide = setTimeout(() => { sp.textContent = sp.dataset.txt; b.classList.remove("is-nudge"); }, 2000);
    };
    const lacher = (court) => {
      if (!tenue) return;
      clearTimeout(tenue.t);
      tenue.b.classList.remove("is-holding");
      if (court) aide(tenue.b, tenue.type);
      tenue = null;
    };
    const tenir = (b, type) => {
      lacher();
      b.classList.add("is-holding");
      tenue = { b, type, t: setTimeout(() => {
        const idx = +b.dataset.suppr;
        tenue = null;
        if (navigator.vibrate) navigator.vibrate(30);
        const li = b.closest(".cart-item");
        li.classList.add("is-leaving");
        setTimeout(() => { panier.splice(idx, 1); sauverPanier(); dessiner(); liste.dispatchEvent(new Event("click")); }, 260);
      }, 800) };
    };
    liste.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".ci-remove");
      if (!b || (e.pointerType === "mouse" && e.button !== 0)) return;
      tenir(b, e.pointerType);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => liste.addEventListener(ev, (e) => {
      if (tenue && (ev !== "pointerleave" || e.target === tenue.b)) lacher(ev === "pointerup");
    }, true));
    liste.addEventListener("contextmenu", (e) => { if (e.target.closest(".ci-remove")) e.preventDefault(); });
    liste.addEventListener("keydown", (e) => {
      const b = e.target.closest(".ci-remove");
      if (b && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) tenir(b, "clavier"); }
    });
    liste.addEventListener("keyup", (e) => { if (e.target.closest(".ci-remove")) lacher(true); });
    liste.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.plus) panier[+b.dataset.plus].qte += 1;
      if (b.dataset.suppr) return; /* la suppression se fait en maintenant le bouton appuyé */
      if (b.dataset.moins) { const l = panier[+b.dataset.moins]; if (l.qte > 1) l.qte -= 1; }
      sauverPanier();
      dessiner();
    });
    sel.addEventListener("change", () => { ship = livraisons[+sel.value]; dessiner(); });
    document.addEventListener("lancement:maj", dessiner);
    document.addEventListener("panier:maj", dessiner);
    dessiner();

    /* ----- Code ami : vérifié par le script Google (le navigateur ne décide jamais de la remise) ----- */
    const champ = $("#code-ami"), btnCode = $("#code-ok"), msgCode = $("#code-msg");
    const majCode = () => {
      btnCode.textContent = ami ? "Retirer" : "Appliquer";
      champ.readOnly = !!ami;
      dessiner();
      document.dispatchEvent(new CustomEvent("code:maj"));
    };
    const verifierCode = async (code, discret) => {
      code = String(code || "").trim().toUpperCase().replace(/\s+/g, "");
      if (!code) { msgCode.textContent = "Entre le code qu'un ami t'a donné."; return; }
      btnCode.disabled = true;
      msgCode.className = "promo-msg";
      msgCode.textContent = "Vérification…";
      try {
        const r = await fetch(`${C.marque.formulaire}?action=code&code=${encodeURIComponent(code)}`);
        const j = await r.json();
        if (j.valide) {
          ami = { code: j.code, prenom: j.prenom };
          champ.value = j.code;
          msgCode.className = "promo-msg ok";
          msgCode.textContent = `✅ Code de ${j.prenom} : −${PR.remise} % ${(PR.exclus || []).length ? "sur les coloris dégradés" : "sur ta commande"}`;
          try { localStorage.setItem(CLE_CODE, j.code); } catch (err) { /* rien */ }
        } else {
          ami = null;
          msgCode.className = "promo-msg ko";
          msgCode.textContent = discret ? "" : "Ce code n'existe pas ou n'est plus actif. Vérifie l'orthographe 😉";
          try { localStorage.removeItem(CLE_CODE); } catch (err) { /* rien */ }
        }
      } catch (err) {
        msgCode.className = "promo-msg ko";
        msgCode.textContent = discret ? "" : "Impossible de vérifier le code pour l'instant, réessaie dans un instant.";
      }
      btnCode.disabled = false;
      majCode();
    };
    if (PR.actif && C.marque.formulaire) {
      $("#promo").hidden = false;
      btnCode.addEventListener("click", () => {
        if (ami) { ami = null; champ.value = ""; msgCode.textContent = ""; try { localStorage.removeItem(CLE_CODE); } catch (err) { /* rien */ } majCode(); return; }
        verifierCode(champ.value);
      });
      champ.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (!ami) verifierCode(champ.value); } });
      let garde = "";
      try { garde = localStorage.getItem(CLE_CODE) || ""; } catch (err) { /* rien */ }
      if (garde && nbArticles()) { champ.value = garde; verifierCode(garde, true); }
    }

    const po = $("#po-form");
    const PAY = !!C.marque.paiementEnLigne && !!C.marque.formulaire;
    const btnPay = $("#btn-payer"), btnPre = $("#btn-precommande");
    let mode = "pre";
    btnPre.addEventListener("click", () => { mode = "pre"; });
    btnPay.addEventListener("click", () => { mode = "pay"; });
    if (PAY) {
      btnPay.hidden = false;
      btnPre.classList.add("ghost");
      btnPre.textContent = "Précommander, je paierai plus tard";
      $("#po-titre").textContent = "Je commande";
      $("#po-intro").textContent = "Paie maintenant par carte en toute sécurité, ou précommande et règle plus tard : ton t-shirt part à l'impression dès réception du paiement.";
      $("#pay-note").hidden = false;
      const majPay = () => { btnPay.textContent = `Payer ${euros(totalFinal())} par carte`; };
      majPay();
      ["panier:maj", "lancement:maj", "code:maj"].forEach((ev) => document.addEventListener(ev, majPay));
      liste.addEventListener("click", () => setTimeout(majPay));
      sel.addEventListener("change", majPay);
      if (new URLSearchParams(location.search).get("annule")) $("#pay-cancel").hidden = false;
    }
    const payer = async () => {
      const msg = $(".form-msg", po);
      if (!po.checkValidity()) { msg.textContent = "Il manque une info : vérifie les champs."; po.reportValidity(); return; }
      if (Date.now() - OUVERTURE < 3000) return;
      btnPay.disabled = btnPre.disabled = true;
      btnPay.classList.add("is-loading");
      btnPay.textContent = "Préparation du paiement…";
      msg.textContent = "Préparation de ton paiement sécurisé, merci de patienter quelques secondes sans fermer la page.";
      const d = new URLSearchParams(new FormData(po));
      d.append("type", "Paiement");
      d.append("panier", JSON.stringify(panier.map((l) => ({ id: l.id, taille: l.taille, qte: l.qte }))));
      d.append("commune", sel.value);
      d.append("code", ami ? ami.code : "");
      try {
        const r = await fetch(C.marque.formulaire, { method: "POST", body: d });
        const j = await r.json();
        if (j.ok && j.url) { location.href = j.url; return; }
        throw new Error(j.erreur || "erreur");
      } catch (err) {
        btnPay.disabled = btnPre.disabled = false;
        btnPay.classList.remove("is-loading");
        btnPay.textContent = `Payer ${euros(totalFinal())} par carte`;
        msg.textContent = "Le paiement en ligne n'a pas pu s'ouvrir. Réessaie dans un instant, ou choisis « Précommander » : je te recontacte pour le paiement.";
      }
    };
    po.addEventListener("submit", async (e) => {
      e.preventDefault();
      const n = nbArticles();
      if (!n) return;
      if (PAY && mode === "pay") return payer();
      const lignes = panier.map((l) => { const v = variante(l.id); return `${l.qte} × ${v.nom} · taille ${l.taille} · ${euros(prixDe(v) * l.qte)}`; });
      const ok = await envoyer(po, {
        _subject: `Précommande ${E.nom} · ${n} pièce${pluriel(n)} · ${ship.nom}`,
        type: "Précommande",
        edition: `${E.nom} (${E.numero})`,
        modele: lignes.join("\n"),
        taille: panier.map((l) => `${l.qte}×${l.taille}`).join(", "),
        pieces: n,
        prix: euros(sousTotal()) + (enLancement ? " (prix de lancement)" : "") + (remiseGroupe() ? ` · ${offreOn ? OF.nom : "remise pack"} −${euros(remiseGroupe())}` : "") +
          (ami && remiseAmiFinale() ? ` · code ami ${ami.code} −${euros(remiseAmiFinale())}` : ""),
        code: ami ? ami.code : "",
        panier: JSON.stringify(panier.map((l) => ({ id: l.id, taille: l.taille, qte: l.qte }))),
        commune: sel.value,
        livraison: `${ship.nom} : ${ship.prix ? euros(ship.prix) : "gratuite"}`,
        total: euros(totalFinal())
      }, E.precommande.merci);
      if (ok) {
        panier = [];
        sauverPanier();
        $("#cart-box").hidden = true;
        $(".cart-head p").textContent = "";
      }
    });
  }

  /* ---------- Page Merci (retour après le paiement Stripe) ---------- */
  if (page === "merci") {
    const id = new URLSearchParams(location.search).get("session_id") || "";
    const titre = $("#merci-titre"), texte = $("#merci-texte");
    const attente = "Ton paiement est en cours de vérification : tu vas recevoir un mail de confirmation dans quelques minutes. Une question ? Écris-moi.";
    const verifier = async (essai) => {
      try {
        const r = await fetch(C.marque.formulaire + "?action=verifier&session_id=" + encodeURIComponent(id));
        const j = await r.json();
        if (j.ok && j.paye) {
          titre.textContent = `Merci${j.prenom ? " " + j.prenom : ""} !`;
          texte.innerHTML = `Ton paiement de <b>${j.total}</b> est bien reçu 🔥 Ta commande est confirmée : je te recontacte très vite pour la livraison en main propre. Un mail de confirmation t'attend dans ta boîte.`;
          panier = []; sauverPanier();
          return;
        }
      } catch (err) { /* nouvel essai ci-dessous */ }
      if (essai < 4) setTimeout(() => verifier(essai + 1), 2500);
      else texte.textContent = attente;
    };
    if (id) verifier(0); else texte.textContent = attente;
  }

  /* ---------- Page Payer ma commande (lien reçu par mail après une précommande) ---------- */
  if (page === "payer") {
    const q = new URLSearchParams(location.search), l = q.get("l") || "", t = q.get("t") || "";
    const titre = $("#payer-titre"), texte = $("#payer-texte"), boite = $("#payer-box"), btn = $("#payer-btn"), msg = $("#payer-msg");
    const ligne = (k, v, cls) => `<p class="cart-line${cls ? " " + cls : ""}"><span>${k}</span><span>${v}</span></p>`;
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const charger = async () => {
      if (!/^[0-9]+$/.test(l) || !t) { titre.textContent = "Lien incomplet"; texte.textContent = "Ouvre le bouton « Payer ma commande » directement depuis ton mail de précommande. Un souci ? Écris-moi."; return; }
      try {
        const r = await fetch(`${C.marque.formulaire}?action=commande&l=${encodeURIComponent(l)}&t=${encodeURIComponent(t)}`);
        const j = await r.json();
        if (!j.ok) { titre.textContent = "Lien invalide"; texte.textContent = "Ce lien de paiement ne fonctionne pas. Utilise le bouton de ton mail de précommande, ou écris-moi et je te renvoie le bon lien."; return; }
        if (j.paye) { titre.textContent = `C'est déjà réglé${j.prenom ? ", " + j.prenom : ""} 🔥`; texte.textContent = "Ta commande est payée : je te recontacte pour la livraison en main propre. Merci !"; return; }
        if (j.annulee) { titre.textContent = "Commande annulée"; texte.textContent = "Cette précommande a été annulée. Tu peux repasser commande sur la boutique quand tu veux."; return; }
        titre.textContent = `Ta commande${j.prenom ? ", " + j.prenom : ""}`;
        texte.textContent = "Ton prix est réservé. Règle-la par carte en toute sécurité : ton t-shirt part à l'impression dès réception du paiement.";
        $("#payer-lignes").innerHTML =
          j.lignes.map((x) => ligne(`${x.qte} × ${esc(x.nom)}`, esc(x.montant))).join("") +
          (j.remise ? ligne(esc(j.remiseNom || "🔥 Remise pack"), esc(j.remise), "cart-pack") : "") +
          (j.remiseAmi ? ligne(`🎟️ Code ami ${esc(j.code)} · −${esc(j.pct)} %`, esc(j.remiseAmi), "cart-pack") : "") +
          ligne(esc(j.livraison.split(" : ")[0]), esc(j.livraison.split(" : ")[1] || ""));
        $("#payer-total").textContent = j.total;
        if (j.enLancement) $("#payer-lct").hidden = false;
        btn.textContent = `Payer ${j.total} par carte`;
        boite.hidden = false;
      } catch (err) {
        titre.textContent = "Petit souci de connexion";
        texte.textContent = "Impossible d'afficher ta commande pour l'instant. Réessaie dans un instant.";
      }
    };
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.classList.add("is-loading");
      btn.textContent = "Préparation du paiement…";
      msg.textContent = "Préparation de ton paiement sécurisé, merci de patienter quelques secondes sans fermer la page.";
      try {
        const r = await fetch(C.marque.formulaire, { method: "POST", body: new URLSearchParams({ type: "PayerPrecommande", l, t }) });
        const j = await r.json();
        if (j.ok && j.url) { location.href = j.url; return; }
        if (j.erreur === "deja_paye") { location.reload(); return; }
        throw new Error(j.erreur || "erreur");
      } catch (err) {
        btn.disabled = false;
        btn.classList.remove("is-loading");
        btn.textContent = `Payer ${$("#payer-total").textContent} par carte`;
        msg.textContent = "Le paiement n'a pas pu s'ouvrir. Réessaie dans un instant, ou écris-moi.";
      }
    });
    charger();
  }

  /* ---------- Page Sondage des coloris ---------- */
  if (page === "vote") {
    const V = C.vote, form = $("#vote-form"), grid = $("#vote-grid");
    let fond = "noir", choix = [];
    const MAX_CHOIX = 3;
    const CLE_VOTE = "th-vote-karukera";
    grid.innerHTML = V.coloris.map((c) => `
      <button type="button" class="vote-card" role="checkbox" aria-checked="false" data-id="${c.id}">
        <span class="vc-rang" aria-hidden="true"></span>
        <img src="assets/vote/${c.id}-noir.webp?v=5" alt="Dos du t-shirt KARUKERA, coloris ${c.nom}" width="720" height="720" loading="lazy">
        <span class="vc-nom">${c.nom}</span>
        <span class="vc-detail">${c.detail}</span>
      </button>`).join("");
    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".vote-card");
      if (!b) return;
      const id = b.dataset.id, msg = $(".form-msg", form);
      msg.textContent = "";
      if (choix.includes(id)) choix = choix.filter((x) => x !== id);
      else if (choix.length < MAX_CHOIX) choix.push(id);
      else { msg.textContent = `${MAX_CHOIX} coloris maximum : retire-en un pour en choisir un autre 😉`; return; }
      $$(".vote-card", grid).forEach((x) => {
        const rang = choix.indexOf(x.dataset.id);
        x.setAttribute("aria-checked", rang >= 0);
        $(".vc-rang", x).textContent = rang >= 0 ? (rang === 0 ? "1er choix" : `${rang + 1}e choix`) : "";
      });
    });
    $$(".vote-toggle button").forEach((b) => b.addEventListener("click", () => {
      fond = b.dataset.fond;
      $$(".vote-toggle button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      $$(".vote-card", grid).forEach((x) => { $("img", x).src = `assets/vote/${x.dataset.id}-${fond}.webp?v=5`; });
    }));

    const afficherResultats = async (intro) => {
      form.hidden = true;
      const box = $("#vote-results");
      box.hidden = false;
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      $("#vote-results-intro").textContent = intro;
      try {
        const r = await fetch(C.marque.formulaire + "?action=votes");
        const j = await r.json();
        if (!j.ok || !j.coloris) throw new Error();
        /* un vote peut contenir jusqu'à 3 coloris (« sunrise,ocean ») : on compte chaque coloris,
           et le pourcentage est calculé sur le nombre de votants */
        const compte = {};
        Object.entries(j.coloris).forEach(([cle, n]) => String(cle).split(",").forEach((id) => {
          id = id.trim(); if (id) compte[id] = (compte[id] || 0) + n;
        }));
        j.coloris = compte;
        const total = j.total || 1;
        $("#vote-bars").innerHTML = V.coloris
          .map((c) => ({ c, n: j.coloris[c.id] || 0 }))
          .sort((a, b) => b.n - a.n)
          .map(({ c, n }) => `<li><span class="vb-nom">${c.nom}</span><span class="vb-bar"><span class="vb-fill vb-${c.id}" style="--p:${Math.round(n / total * 100)}%"></span></span><span class="vb-pct">${Math.round(n / total * 100)} %</span></li>`)
          .join("");
        $("#vote-total").textContent = `${j.total} votant${pluriel(j.total)} pour l'instant · chacun peut choisir jusqu'à ${MAX_CHOIX} coloris`;
      } catch (err) {
        $("#vote-bars").innerHTML = "";
        $("#vote-total").textContent = "Les résultats s'afficheront bientôt.";
      }
    };
    let dejaVote = false;
    try { dejaVote = !!localStorage.getItem(CLE_VOTE); } catch (err) { /* navigation privée */ }
    if (dejaVote) afficherResultats(V.dejaVote);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $(".form-msg", form);
      if (!choix.length) { msg.textContent = "Choisis d'abord 1 à 3 coloris 👆"; grid.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
      if (!form.tshirt.value) { msg.textContent = "Dis-moi aussi la couleur de t-shirt que tu préfères."; return; }
      const noms = choix.map((id) => V.coloris.find((c) => c.id === id).nom).join(" + ");
      const ok = await envoyer(form, { _subject: `Vote · ${noms} · t-shirt ${form.tshirt.value}`, type: "Vote", coloris: choix.join(",") }, "");
      if (ok) {
        try { localStorage.setItem(CLE_VOTE, choix.join(",")); } catch (err) { /* rien */ }
        afficherResultats(V.merci);
      }
    });
  }

  /* ---------- Lien direct vers les messages Instagram ---------- */
  const dm = $("#ig-dm");
  if (dm) dm.href = C.marque.instagramDM || C.marque.instagram;

  /* ---------- Formulaire de contact ---------- */
  const form = $("#contact-form");
  if (form) {
    const sel = $("#sujet");
    C.contact.sujets.forEach((s) => sel.add(new Option(s, s)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      envoyer(form, { _subject: `Contact · ${d.get("sujet")} · ${d.get("nom")}`, type: "Message" },
        "Merci, ton message est bien parti ! Je te réponds très vite 🙌");
    });
  }

  /* ---------- Inscription à la newsletter ---------- */
  const signup = $("#signup");
  if (signup) {
    signup.addEventListener("submit", (e) => {
      e.preventDefault();
      envoyer(signup, { type: "Inscription" }, C.inscription.merci);
    });
  }

  /* ---------- Carrousel (accueil) ---------- */
  $$("[data-carousel]").forEach((car) => {
    const track = $(".car-track", car);
    const dotsWrap = $(".car-dots", car);
    let index = 0, slides = [], dots = [];
    const construire = () => {
      slides = $$(".car-slide", car).filter((s) => !s.hidden);
      dotsWrap.innerHTML = "";
      dots = slides.map((s, i) => {
        s.setAttribute("aria-label", `${i + 1} sur ${slides.length}`);
        const d = document.createElement("button");
        d.type = "button";
        d.setAttribute("aria-label", `Voir ${s.querySelector("figcaption").textContent.toLowerCase()}`);
        d.addEventListener("click", () => go(i));
        dotsWrap.appendChild(d);
        return d;
      });
      dotsWrap.hidden = slides.length < 2;
    };
    construire();
    const mark = () => {
      dots.forEach((d, i) => d.setAttribute("aria-current", i === index));
      car.dispatchEvent(new CustomEvent("car:change", { detail: index }));
    };
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      track.scrollTo({ left: index * track.clientWidth });
      mark();
    };
    car.goTo = (i) => { if (i !== index) { stop(); go(i); } };
    car.refresh = (i) => {
      construire();
      index = Math.max(0, i || 0);
      track.style.scrollBehavior = "auto";
      track.scrollLeft = index * track.clientWidth;
      track.style.scrollBehavior = "";
      dots.forEach((d, k) => d.setAttribute("aria-current", k === index));
    };
    $(".prev", car).addEventListener("click", () => { go(index - 1); stop(); });
    $(".next", car).addEventListener("click", () => { go(index + 1); stop(); });
    track.addEventListener("scroll", () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { index = i; mark(); }
    }, { passive: true });
    mark();
    // Défilement automatique toutes les 5 s, en pause au survol et arrêté dès qu'on clique
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches || car.dataset.autoplay === "false";
    let timer = calme ? null : setInterval(() => go(index + 1), 5000);
    const stop = () => { clearInterval(timer); timer = null; };
    car.addEventListener("mouseenter", () => { if (timer) { clearInterval(timer); timer = "pause"; } });
    car.addEventListener("mouseleave", () => { if (timer === "pause") timer = setInterval(() => go(index + 1), 5000); });
    car.addEventListener("focusin", stop);
    track.addEventListener("touchstart", stop, { passive: true });
  });

  /* ---------- Hibiscus lumineux qui flottent en fond (décoratifs) ----------
     Position en % de la hauteur de la page, côté gauche/droite, taille, rotation. */
  const FLEURS = {
    accueil:  [[30, "r", 1, -12], [62, "l", 0.8, 18]],
    edition:  [[8, "l", 0.7, 14], [80, "r", 0.8, -10]],
    univers:  [[6, "l", 0.9, -14], [40, "r", 1, 12], [78, "l", 0.75, 20]],
    contact:  [[12, "r", 0.9, 16], [58, "l", 0.8, -12]],
    panier:   [[8, "r", 0.8, -16], [60, "l", 0.9, 10]],
    vote:     [[6, "r", 0.85, -12], [55, "l", 0.8, 14]],
    "404":    [[10, "l", 1, -10], [40, "r", 0.85, 16]],
    "merci":  [[10, "l", 1, -10], [40, "r", 0.85, 16]]
  };
  const main = $("main");
  if (main && FLEURS[page]) {
    const flora = document.createElement("div");
    flora.className = "flora";
    flora.setAttribute("aria-hidden", "true");
    flora.innerHTML = FLEURS[page].map(([top, cote, taille, rot], i) =>
      `<img class="hib hib-${cote}" src="assets/hibiscus-glow.webp" alt="" style="top:${top}%;--s:${taille};--r:${rot}deg;--d:${9 + i * 2.5}s;--delay:${-i * 3}s">`).join("");
    main.prepend(flora);
  }

  /* ---------- Apparition douce au défilement ---------- */

  /* ---------- Effets : clic, curseur, ajout au panier ---------- */
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calme) {
    // onde de chaleur au clic sur les boutons
    document.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".btn, .swatch, button");
      if (!b || b.disabled) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
      const o = document.createElement("span");
      o.className = "fx-ripple";
      o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      if (getComputedStyle(b).position === "static") b.style.position = "relative";
      b.classList.add("fx-host");
      b.appendChild(o);
      o.addEventListener("animationend", () => o.remove());
    });
    // halo qui suit la souris (ordinateur seulement)
    if (window.matchMedia("(pointer: fine)").matches) {
      const g = document.createElement("div");
      g.className = "fx-glow"; g.setAttribute("aria-hidden", "true");
      document.body.appendChild(g);
      let x = -500, y = -500, gx = x, gy = y, raf = 0;
      const boucle = () => {
        gx += (x - gx) * 0.18; gy += (y - gy) * 0.18;
        g.style.transform = `translate(${gx}px, ${gy}px)`;
        raf = Math.abs(x - gx) + Math.abs(y - gy) > 0.5 ? requestAnimationFrame(boucle) : 0;
      };
      document.addEventListener("pointermove", (e) => {
        x = e.clientX; y = e.clientY; g.classList.add("on");
        g.classList.toggle("big", !!e.target.closest("a, button, .swatch, [role=button]"));
        if (!raf) raf = requestAnimationFrame(boucle);
      }, { passive: true });
      document.addEventListener("pointerleave", () => g.classList.remove("on"));
    }
    // étincelles à l'ajout au panier
    const add = document.getElementById("add-to-cart");
    if (add) add.addEventListener("click", (e) => {
      const r = add.getBoundingClientRect();
      const cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2;
      const cols = ["#FF9A1F", "#F2484A", "#E5175F", "#FFD27A"];
      for (let i = 0; i < 14; i++) {
        const s = document.createElement("span");
        s.className = "fx-spark";
        const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4, dist = 50 + Math.random() * 60;
        s.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % 4]};--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist - 20}px`;
        document.body.appendChild(s);
        s.addEventListener("animationend", () => s.remove());
      }
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) { /* rien */ } }
    });
  }
  /* ---------- Appli installable (PWA) ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const enregistrer = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") enregistrer(); else window.addEventListener("load", enregistrer);
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.05, rootMargin: "0px 0px -40px 0px" })
    : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
})();
