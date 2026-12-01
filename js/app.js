(() => {
"use strict";
const DAY = 864e5, HOUR = 36e5;
const WEB = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="#a89cb3" stroke-width="1.1"><path d="M0 0L100 70M0 0L70 100M0 0L30 100M0 0L100 30"/><path d="M0 22Q18 18 22 0M0 44Q30 38 44 0M0 66Q45 56 66 0M0 88Q60 74 88 0"/></svg>');
document.documentElement.style.setProperty("--web", `url("${WEB}")`);

const DIMORE = { castello: "La Rocca di Pietranotte", reggia: "Il Palazzo d'Argentaluna", hobbit: "La Tana di Colleverde", torre: "La Torre dell'Ametista", rifugio: "Il Rifugio di Vettagelo", albero: "Il Nido del Grande Faggio", faro: "Il Faro di Scogliasecca", abbazia: "L'Abbazia di Muschioscuro", nave: "Il Galeone delle Nuvole" };
/* Livello dell'eroe a cui si sblocca ogni dimora. Castello e Palazzo bianco sono disponibili da subito. */
const LV_DIMORA = { castello: 1, reggia: 1, hobbit: 4, torre: 6, rifugio: 8, albero: 10, faro: 12, abbazia: 14, nave: 16 };
const CLASSI = { strega: "Strega", ranger: "Ranger", alchimista: "Alchimista", cavaliere: "Cavaliere", elfo: "Elfo", druido: "Druido" };
const DESC_CLASSE = { strega: "Incantesimi e bastone nodoso", ranger: "Cappuccio, arco e passo silenzioso", alchimista: "Pozioni, occhiali e curiosità", cavaliere: "Armatura lucida e onore", elfo: "Eleganza e orecchie a punta", druido: "Corna, foresta e radici" };
/* Il kit di ogni classe: i pezzi che l'eroe ha di serie. Gli altri pezzi "speciali" si comprano con le monete. */
const KIT = {
  strega: { capelli: { id: "wavy", col: "blonde" }, busto: { id: "robe", col: "black" }, gambe: { id: "skirt", col: "black" }, scarpe: { id: "boots", col: "brown" }, cappello: { id: "wizard", col: "black" }, mantello: { id: "solid", col: "#d6338f" }, arma: { id: "gnarled", col: "medium" } },
  ranger: { capelli: { id: "mop", col: "sandy" }, busto: { id: "leather" }, gambe: { id: "pants", col: "black" }, scarpe: { id: "boots", col: "leather" }, cappello: { id: "hood", col: "#5c4a7a" }, mantello: { id: "solid", col: "#5c4a7a" }, arma: { id: "bow", col: "medium" } },
  alchimista: { capelli: { id: "bedhead", col: "brown" }, busto: { id: "longsleeve2", col: "lavender" }, gambe: { id: "pants", col: "brown" }, scarpe: { id: "boots", col: "leather" }, accessorio: { id: "glasses", col: "black" }, arma: { id: "crystal", col: "purple" } },
  cavaliere: { capelli: { id: "parted", col: "light_brown" }, busto: { id: "plate" }, gambe: { id: "pants", col: "gray" }, scarpe: { id: "boots", col: "gray" }, cappello: { id: "barbuta", col: "steel" }, arma: { id: "arming", col: "steel" }, scudo: { id: "heater_cross", col: "navy" } },
  elfo: { capelli: { id: "long", col: "platinum" }, orecchie: { id: "elven" }, busto: { id: "longsleeve2", col: "forest" }, gambe: { id: "pants", col: "brown" }, scarpe: { id: "boots_fold", col: "leather" }, mantello: { id: "solid", col: "forest" }, arma: { id: "greatbow", col: "light" } },
  druido: { capelli: { id: "braid", col: "ginger" }, corna: { id: "curled" }, busto: { id: "longsleeve", col: "forest" }, gambe: { id: "pants", col: "brown" }, scarpe: { id: "boots", col: "leather" }, cappello: { id: "hood", col: "forest" }, arma: { id: "gnarled", col: "medium" } }
};
const SOSTITUTI = { busto: ["longsleeve2", "longsleeve", "scoop", "vneck", "sleeveless"], gambe: ["pants", "pants2"], scarpe: ["boots", "shoes"] };
const PREZZO = { animale: 100, orecchie: 50, corna: 80, coda: 70, ali: 120, mantello: 70, cappello: 60, accessorio: 40, collo: 40, vita: 30, braccia: 40, schiena: 60, arma: 60, scudo: 60, barba: 30 };
const PELLI = ["light", "amber", "olive", "taupe", "bronze", "brown", "black"];
const STATI = ["Splendente", "In ordine", "Trascurata", "Abbandonata"];
/* Il livello dipende da quante faccende ricorrenti sono scadute: 0 = splendente (scintille), 1 = in ordine, 2-3 = polvere, 4 o più = polvere fitta e ragnatele. */
const livelloStanza = n => n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : 3;
const SCINTILLE = {"img/stanze/bagno.webp":[[34.2,41.0],[25.1,42.3],[36.9,43.5],[11.7,49.7],[39.0,52.1],[7.2,56.4],[38.1,59.3]],"img/stanze/balcone.webp":[[18.8,49.3],[15.6,52.4],[41.1,54.0],[30.7,67.6],[57.9,69.5],[36.4,80.2]],"img/stanze/camera.webp":[[26.7,40.8],[20.3,41.0],[73.2,44.1],[57.1,50.3],[28.1,66.7]],"img/stanze/cucina.webp":[[67.6,26.9],[65.4,28.3],[68.6,29.9],[36.8,35.9],[73.1,44.2],[48.5,54.3],[28.2,66.7]],"img/stanze/ingresso.webp":[[82.6,35.1],[57.1,37.3],[23.3,68.0],[76.1,68.2],[52.4,80.2]],"img/stanze/sgabuzzino.webp":[[58.6,34.9],[54.4,42.3],[16.9,46.9],[18.6,49.3],[46.2,51.6],[73.3,56.8],[29.0,62.1],[13.1,70.3],[36.2,80.2],[59.3,83.9]],"img/stanze/soggiorno.webp":[[58.6,34.8],[54.6,42.3],[72.6,44.1],[16.9,46.9],[18.6,49.3],[46.2,51.5],[20.3,71.3],[61.0,83.3]]};  /* dove stavano le scintille dipinte (% dell'immagine), tolte dalle illustrazioni da tools/stanze/scintille.py: si ridisegnano animate solo a livello 0 */
// Gemme accese sulla porta (0–5): seguono il livello, affinate dalla percentuale di scaduto
const gemmeAccese = x => { const n = Math.round((1 - x.pct) * 5); return [5, 4, Math.min(3, Math.max(2, n)), Math.min(1, n)][x.livello]; };
/* ---------- Pianta della casa e skin delle dimore ----------
   La PIANTA dice quali sono le stanze vere di casa (nome, tipo, posizione nella mappa stilizzata) e vive in config/casa.pianta.
   La DIMORA (skin) è solo l'aspetto: una cornice e un'immagine per ogni tipo di stanza standard. La vista d'insieme si compone
   dalla pianta (ogni stanza nella sua posizione), quindi cambiando dimora la casa resta la stessa e funziona qualsiasi disposizione. */
/* Tipi di stanza standard: ogni dimora ha (o avrà) la sua versione di ognuno. Quando una dimora non ha ancora l'immagine
   di un tipo, usa quella del tipo di ripiego (RIPIEGO), così qualsiasi casa funziona con qualsiasi dimora. */
const TIPI = { ingresso: "Ingresso", soggiorno: "Soggiorno", cucina: "Cucina", cucina_soggiorno: "Cucina-soggiorno (open space)", camera: "Camera da letto", bagno: "Bagno",
  corridoio: "Corridoio", ripostiglio: "Sgabuzzino", studio: "Studio", lavanderia: "Lavanderia", balcone: "Balcone", terrazzo: "Terrazzo", giardino: "Giardino", cantina: "Cantina o garage", altro: "Altro" };
const RIPIEGO = { cucina_soggiorno: "soggiorno", studio: "soggiorno", lavanderia: "ripostiglio", cantina: "ripostiglio", terrazzo: "balcone", giardino: "balcone", altro: "soggiorno" };
/* Ogni dimora: cornice (tetto, base, muro), "tessere" frontali per la vista d'insieme e interni isometrici 720×676 per tipo.
   La vista d'insieme è composta dalla pianta: le stanze vere, nelle loro posizioni, dentro la cornice della dimora. */
/* Posti tappabili sull'illustrazione in sezione (pixel dell'immagine 768×1376) e tratto di pavimento dove camminano gli eroi. */
const SEZ_CASTELLO = {
  bagno: { rect: [112, 283, 376, 530], piano: { x0: 165, x1: 335, y: 520 } }, camera: { rect: [392, 283, 656, 530], piano: { x0: 440, x1: 615, y: 515 } },
  ripostiglio: { rect: [112, 550, 312, 798], piano: { x0: 160, x1: 285, y: 790 } }, corridoio: { rect: [328, 550, 440, 898], stretta: true, piano: { x0: 372, x1: 398, y: 880 } },
  cucina: { rect: [456, 550, 656, 898], piano: { x0: 490, x1: 625, y: 885 } }, ingresso: { rect: [112, 918, 312, 1198], piano: { x0: 165, x1: 285, y: 1185 } },
  soggiorno: { rect: [328, 918, 656, 1198], piano: { x0: 385, x1: 600, y: 1165 } }, balcone: { rect: [678, 400, 756, 1062], stretta: true, piano: { x0: 717, x1: 717, y: 1080 } }
};
const SKIN = { castello: { modulare: true, img: "img/castello.webp", w: 768, h: 1376, sezione: SEZ_CASTELLO, stanze: "img/stanze/",
  cornice: { dir: "img/dimore/castello/", hd: true, tetto: [768, 144], base: [768, 260.5, 35], muro: [129, 208], dx: [128, 208], area: [129, 640], fondo: "#17121d", cielo: "#362131" },
  tessere: { dir: "img/dimore/castello/tessere/", dim: {"bagno":[648,576],"balcone":[360,576],"camera":[648,576],"cantina":[768,576],"corridoio":[336,576],"cucina":[528,576],"cucina_soggiorno":[1056,576],"giardino":[744,576],"ingresso":[528,576],"lavanderia":[768,576],"ripostiglio":[528,576],"soggiorno":[720,576],"studio":[720,576],"terrazzo":[744,576]}, tipi: ["bagno", "camera", "ripostiglio", "corridoio", "cucina", "ingresso", "soggiorno", "balcone", "cucina_soggiorno", "studio", "lavanderia", "terrazzo", "giardino", "cantina"] },
  file: { bagno: "bagno", camera: "camera", ripostiglio: "sgabuzzino", corridoio: "corridoio", cucina: "cucina", ingresso: "ingresso", soggiorno: "soggiorno", balcone: "balcone", cucina_soggiorno: "cucina_soggiorno", studio: "studio", lavanderia: "lavanderia", cantina: "cantina", giardino: "giardino" } },
  reggia: { modulare: true, img: "img/dimore/reggia/sezione.webp", w: 768, h: 1376, stanze: "img/dimore/reggia/stanze/",
  cornice: { dir: "img/dimore/reggia/", hd: true, tetto: [768, 234.5, 38], base: [768, 297, 43], muro: [121.5, 97.5], dx: [121.5, 97.5], area: [121.5, 646.5], fondo: "#d9d3e0", cielo: "#111b40" },
  tessere: { dir: "img/dimore/reggia/tessere/", dim: {"bagno":[648,576],"balcone":[360,576],"camera":[648,576],"cantina":[768,576],"corridoio":[336,576],"cucina":[528,576],"cucina_soggiorno":[1056,576],"giardino":[744,576],"ingresso":[528,576],"lavanderia":[768,576],"ripostiglio":[528,576],"soggiorno":[720,576],"studio":[720,576],"terrazzo":[744,576]}, tipi: ["bagno", "camera", "ripostiglio", "corridoio", "cucina", "ingresso", "soggiorno", "balcone", "cucina_soggiorno", "studio", "terrazzo", "giardino", "cantina"] },
  file: { bagno: "bagno", camera: "camera", ripostiglio: "sgabuzzino", corridoio: "corridoio", cucina: "cucina", ingresso: "ingresso", soggiorno: "soggiorno", balcone: "balcone", cucina_soggiorno: "cucina_soggiorno", studio: "studio", lavanderia: "lavanderia", cantina: "cantina", giardino: "giardino", terrazzo: "terrazzo" } } };
/* Lo stesso nelle viste delle singole stanze (immagini 720×676, 720×706 il corridoio): il pavimento è un rombo, i piedi stanno nella parte centrale. */
const PIANI_STANZA = {
  bagno: { x0: 250, x1: 470, y: 500 }, camera: { x0: 260, x1: 480, y: 505 }, ripostiglio: { x0: 410, x1: 560, y: 505 },
  corridoio: { x0: 250, x1: 470, y: 520 }, cucina: { x0: 430, x1: 570, y: 530 }, ingresso: { x0: 220, x1: 440, y: 510 },
  soggiorno: { x0: 250, x1: 470, y: 505 }, balcone: { x0: 250, x1: 470, y: 505 }, altro: { x0: 250, x1: 470, y: 505 }
};
const GRIGLIA = { w: 11, h: 11 };
const CORRIDOIO = { tipo: "corridoio", x: 4, y: 3, w: 2, h: 4 };
const PIANTA_BASE = {
  "Bagno": { tipo: "bagno", x: 0, y: 0, w: 5, h: 3 }, "Camera": { tipo: "camera", x: 5, y: 0, w: 5, h: 3 },
  "Sgabuzzino": { tipo: "ripostiglio", x: 0, y: 3, w: 4, h: 4 }, "Cucina": { tipo: "cucina", x: 6, y: 3, w: 4, h: 4 },
  "Ingresso": { tipo: "ingresso", x: 0, y: 7, w: 4, h: 4 }, "Salotto": { tipo: "soggiorno", x: 4, y: 7, w: 6, h: 4 },
  "Balcone": { tipo: "balcone", x: 10, y: 2, w: 1, h: 6 }
};
const COL_TIPO = { bagno: "#5f9fb0", camera: "#8a6bb5", cucina: "#c98a4b", soggiorno: "#6f9a5b", cucina_soggiorno: "#a8924f", ingresso: "#b0985f", corridoio: "#7d7a8c", ripostiglio: "#8a7260",
  studio: "#5f7ab0", lavanderia: "#6fa3a8", balcone: "#5f8f7a", terrazzo: "#7aa05f", giardino: "#4f8a4a", cantina: "#6b6058", altro: "#b05f5f" };
/* Il tipo con immagine nella dimora (per gli interni): il tipo stesso, o il suo ripiego, o il soggiorno. */
const tipoConImmagine = (sk, t) => sk.file[t] ? t : sk.file[RIPIEGO[t]] ? RIPIEGO[t] : "soggiorno";
function tipoDa(n) {
  const t = String(n || "").toLowerCase();
  return /open|zona giorno|cucina.?(e.?)?(sogg|salott|living)|(sogg|salott).?(e.?)?cucin/.test(t) ? "cucina_soggiorno" : /bagn|wc|toilet/.test(t) ? "bagno" : /camer|letto/.test(t) ? "camera"
    : /cucin/.test(t) ? "cucina" : /sogg|salotto|living|sala/.test(t) ? "soggiorno" : /ingress|entrata/.test(t) ? "ingresso" : /studi|ufficio/.test(t) ? "studio"
    : /lavander/.test(t) ? "lavanderia" : /cantin|garage|box/.test(t) ? "cantina" : /sgab|ripost/.test(t) ? "ripostiglio" : /giardin|orto/.test(t) ? "giardino"
    : /terraz/.test(t) ? "terrazzo" : /balcon|veranda/.test(t) ? "balcone" : /corridoi/.test(t) ? "corridoio" : "altro";
}
/* La pianta effettiva: i valori salvati, altrimenti quelli di base ricavati dal nome. "Tutta la casa" è sempre il corridoio. */
function pianta() {
  const salvata = (S.config && S.config.pianta) || {}, out = {}, senza = [];
  for (const r of stanze()) {
    const b = PIANTA_BASE[r], s = salvata[r];
    if (!b && !(s && s.x != null)) { senza.push(r); continue; }
    out[r] = { ...(b || { tipo: tipoDa(r), w: 3, h: 2 }), ...(s || {}) };
    if (!TIPI[out[r].tipo]) out[r].tipo = "altro";
  }
  out["Tutta la casa"] = { ...CORRIDOIO, ...((salvata["Tutta la casa"]) || {}), tipo: "corridoio" };
  /* Le stanze non ancora disegnate nella pianta vanno nel primo spazio libero, così non si sovrappongono. */
  const libero = (x, y, w, h) => Object.values(out).every(q => x + w <= q.x || q.x + q.w <= x || y + h <= q.y || q.y + q.h <= y);
  for (const r of senza) {
    const s = salvata[r] || {}, w = s.w || 3, h = s.h || 2; let pos = null;
    for (let y = 0; !pos && y < 40; y++) for (let x = 0; !pos && x <= GRIGLIA.w - w; x++) if (libero(x, y, w, h)) pos = { x, y };
    out[r] = { tipo: tipoDa(r), ...s, w, h, ...pos };
    if (!TIPI[out[r].tipo]) out[r].tipo = "altro";
  }
  return out;
}
const tipoStanza = r => (pianta()[r] || {}).tipo || "altro";
/* Ognuno vede la sua dimora (giocatori/{id}.dimora); se non l'ha scelta vale quella della casa. Solo le dimore già disegnate e sbloccate. */
const dimoraSbloccata = (k, id = me) => !!SKIN[k] && livelloDa(xpDi(id)).lv >= (LV_DIMORA[k] || 99);
function dimoraMia() { const d = (S.giocatori[me] || {}).dimora || (S.config && S.config.dimora); return d && SKIN[d] && dimoraSbloccata(d) ? d : "castello"; }
const nomeStanza = r => r === "Tutta la casa" ? "Corridoio" : r;
/* La stanza della pianta che occupa un posto: la prima, in ordine, che ha quel tipo. */
function stanzaDelPosto(tipo, pi) {
  if (tipo === "corridoio") return "Tutta la casa";
  return Object.keys(pi).find(r => r !== "Tutta la casa" && pi[r].tipo === tipo) || null;
}
const LIVELLI_PRODOTTO = ["pieno", "metà", "quasi finito", "finito"];
/* Un prodotto finito senza confezioni di scorta sparisce dallo scaffale: resta solo nella lista della spesa, e torna quando lo compri. */
const sulloScaffale = p => !(p.livello === "finito" && !((p.scorta || 0) > 0));
const XP_SOGLIE = [0, 200, 450, 750, 1100, 1500, 2000];
const VERSIONE_APP = "3.46.0";
const LV_ACC = 3; /* dal livello 3 il primo accessorio per animali è un regalo; gli altri si comprano */
const PREZZO_ACC = { collare: 30, fiocco: 30, campanellino: 30, sciarpa: 40, medaglione: 40, occhiali: 40, strega: 50, corona: 60 };
const LV_ANIMALE = 2; /* dal livello 2 il primo animale è un regalo; gli altri si comprano con le monete */
const SBLOCCHI = ["personaggio base", "il tuo primo animale, in regalo", "cappelli e accessori", "segni particolari", "accessori per animali", "animali fantasy", "oggetti rari"];
const CAT = {
  rapida: { nome: "Rapida", plur: "Rapide", col: "var(--rapida)", desc: "fino a 44 min, sbatti 1–3" },
  sbatti: { nome: "Sbatti", plur: "Sbatti", col: "var(--sbatti)", desc: "sbatti 4–5" },
  lunga: { nome: "Lunga", plur: "Lunghe", col: "var(--lunga)", desc: "45 min o più" }
};
const categoria = f => f.minuti >= 45 ? "lunga" : f.sbatti >= 4 ? "sbatti" : "rapida";

/* ---------- Pixel art ---------- */
function pix(rows, pal, cls) {
  const h = rows.length, w = rows[0].length; let r = "";
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") r += `<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  return `<svg class="px ${cls || ""}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${r}</svg>`;
}
const ICON = {
  rapida: c => pix([".....aaa.", "....aaa..", "...aaa...", "..aaaaaa.", "....aab..", "...aab...", "..ab.....", ".a.......", "........."], { a: c, b: "#2b8f80" }),
  sbatti: c => pix(["..aaaaa..", ".aaaaaaa.", "aaaaaaaaa", "aabbabbaa", "aabbabbaa", "aaaaaaaaa", ".aaabaaa.", "..a.a.a..", "..aaaaa.."], { a: c, b: "#15111c" }),
  lunga: c => pix(["bbbbbbbbb", ".a.....a.", ".acc.cca.", "..accca..", "...aca...", "..a.c.a..", ".a..c..a.", ".accccca.", "bbbbbbbbb"], { a: c, b: "#c9a26a", c: "#e0a944" }),
  clock: c => pix([".aaaaa.", "a..b..a", "a..b..a", "a..bbba", "a.....a", "a.....a", ".aaaaa."], { a: c, b: c }),
  coin: () => pix([".aaaa.", "abbbba", "abaaba", "abaaba", "abbbba", ".aaaa."], { a: "#e0a944", b: "#f6d27a" }),
  star: () => pix(["....a....", "...aba...", "aaabbbaaa", ".abbbbba.", "..abbba..", ".abbabba.", ".aa...aa.", "a.......a", "........."], { a: "#b8862b", b: "#f6d27a" }),
  sabbia: () => pix(["aaaaaaa", ".abbba.", "..aba..", "...a...", "..aba..", ".abbba.", "aaaaaaa"], { a: "#b8862b", b: "#f6d27a" }),
  fiamma: () => pix(["...a...", "..aa...", "..aaa..", ".aabaa.", ".abbba.", ".abbba.", "..aba..", "...a..."], { a: "#e8643a", b: "#ffd88a" }),
  torre: () => pix(["a.a.a.a", "aaaaaaa", ".aaaaa.", ".aabaa.", ".aabaa.", ".aaaaa.", "aaaaaaa"], { a: "#0000005a", b: "#ffffff40" }),
  pin: c => pix(["..aaa..", ".abbba.", ".abbba.", "..aaa..", "...a...", "...a...", "...a..."], { a: c, b: "#ece2cc" })
};

let db = null, me = null, winStart = 0, archiviando = false, sb = null, utente = null, casa = null;
const S = {
  config: null, faccende: [], comp: [], giocatori: {}, premi: [], riscatti: [], prodotti: [], spesa: [], sfide: {},
  loaded: { config: false, faccende: false, giocatori: false, comp: false },
  view: "casa", stanzaSel: null, fCat: "tutte", fStanza: "tutte", sgab: "scorte", onboardingShown: false
};
const BONUS_GIORNO = 0.2;
try { const v = localStorage.getItem("olw-view"); if (v) S.view = v; me = localStorage.getItem("olw-hero"); } catch (e) {}

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => Math.round(n).toLocaleString("it-IT");
const puntiBase = (min, d, s) => Math.max(5, Math.round(min / 2 * (1 + 0.15 * (d - 1) + 0.15 * (s - 1))));
const nome = id => (S.giocatori[id] && S.giocatori[id].nome) || "Qualcuno";
const giorni = ms => Math.round(ms / DAY);
const dataBreve = ts => new Date(ts).toLocaleDateString("it-IT", { day: "numeric", month: "short" });
const oraBreve = ts => new Date(ts).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const inizioGiorno = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
const inizioMese = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(1); return d.getTime(); };
const meseDopo = ts => { const d = new Date(ts); d.setMonth(d.getMonth() + 1); return d.getTime(); };
const chiaveMese = ts => { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function salvaEroe(id) {
  me = id; try { localStorage.setItem("olw-hero", id); } catch (e) {}
  if (db && utente) db.doc("utenti/" + utente.id).set({ eroe: id, email: utente.email || "", ts: Date.now() }).catch(e => console.error(e));
}
const oggiKey = (ts = Date.now()) => { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

function toast(msg, azione) {
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const t = document.createElement("div"); t.className = "toast fr-parch"; t.setAttribute("role", "status");
  const s = document.createElement("span"); s.textContent = msg; t.appendChild(s);
  if (azione) { const b = document.createElement("button"); b.textContent = azione.label; b.onclick = () => { t.remove(); azione.fn(); }; t.appendChild(b); }
  document.body.appendChild(t); setTimeout(() => t.remove(), azione ? 6000 : 2600);
}
/* Piccola festa a schermo: scintille pixel e un cartiglio. */
function festa(testo) {
  document.querySelectorAll(".festa").forEach(x => x.remove());
  const d = document.createElement("div"); d.className = "festa"; d.setAttribute("aria-hidden", "true");
  let html = `<div class="festa-banner">${esc(testo)}</div>`;
  for (let k = 0; k < 18; k++) {
    const ang = (k / 18) * Math.PI * 2, r = 90 + (k % 3) * 40;
    html += `<i style="--dx:${Math.round(Math.cos(ang) * r)}px;--dy:${Math.round(Math.sin(ang) * r)}px;--dl:${(k % 4) * 40}ms"></i>`;
  }
  d.innerHTML = html; document.body.appendChild(d);
  setTimeout(() => d.remove(), 1900);
}
let ultimoLivello = null, ultimoEroe = null;
function controllaLivello() {
  if (!me || !S.giocatori[me] || !S.loaded.comp) return;
  const lv = livelloDa(xpDi(me)).lv;
  if (ultimoEroe !== me) { ultimoEroe = me; ultimoLivello = lv; return; }
  if (ultimoLivello !== null && lv > ultimoLivello) festa(`Livello ${lv}! Sbloccato: ${livelloDa(xpDi(me)).sblocco}`);
  ultimoLivello = lv;
}

function errore(e) {
  console.error(e);
  const permesso = e && (e.code === "42501" || /row-level security|permission/i.test(e.message || ""));
  toast(permesso ? "Questo account non fa parte di questa casa. Esci e rientra con il codice invito." : "Salvataggio non riuscito. Controlla la connessione e riprova.");
}

/* ---------- Calcoli ---------- */
function ultimeComp() {
  const m = {};
  for (const c of S.comp) { if (c.annullato) continue; if (!m[c.faccendaId] || c.ts > m[c.faccendaId]) m[c.faccendaId] = c.ts; }
  return m;
}
function infoFaccenda(f, ult, now) {
  const base = puntiBase(f.minuti, f.diff, f.sbatti);
  const lastComp = Math.max(ult[f.id] || 0, f.ultima || 0);
  const last = Math.max(f.base || 0, lastComp);
  const riposo = lastComp && now - lastComp < 6 * HOUR ? 6 * HOUR - (now - lastComp) : 0;
  let urgente = false, ritardo = 0, scadenza = null, mult = 1, frac = null;
  if (f.tipo === "ricorrente" && f.freq) {
    scadenza = last + f.freq * DAY + (f.rinvio || 0);
    ritardo = now - scadenza;
    urgente = ritardo >= 0;
    frac = Math.max(0, Math.min(1, (scadenza - now) / (f.freq * DAY)));
    if (urgente) mult = Math.min(1.5, 1 + 0.1 * Math.floor(ritardo / (7 * DAY)));
  }
  const prenotata = f.prenDa && f.prenFino > now ? f.prenDa : null;
  const daFare = f.daFareDa || null, passata = f.passata && f.passata.a ? f.passata : null, evidenza = urgente || !!daFare || !!(passata && passata.a === me);
  return { base, punti: Math.round(base * mult), mult, riposo, urgente, daFare, passata, evidenza, ritardo, scadenza, frac, prenotata, last, cat: categoria(f) };
}
/* Ordine del gruppo "Urgenti": prima quelle segnate da fare (le più recenti in alto), poi le scadute dalla più in ritardo. */
function ordUrgenti(a, b) {
  const pa = x => !!(x.i.passata && x.i.passata.a === me); if (pa(a) !== pa(b)) return pa(a) ? -1 : 1;
  if (!!a.i.daFare !== !!b.i.daFare) return a.i.daFare ? -1 : 1;
  if (a.i.daFare) return (b.f.daFareTs || 0) - (a.f.daFareTs || 0);
  return b.i.ritardo - a.i.ritardo;
}
/* ---------- Missione del giorno ---------- */
const hashStr = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function scegliGiorno(now, escludi) {
  const ult = ultimeComp();
  const c = S.faccende.filter(f => f.attiva !== false && f.id !== escludi).map(f => ({ f, i: infoFaccenda(f, ult, now) }))
    .filter(x => !x.i.riposo && !(x.i.prenotata && x.i.prenotata !== me));
  if (!c.length) return null;
  const urg = c.filter(x => x.i.urgente).sort((a, b) => b.i.ritardo - a.i.ritardo);
  if (urg.length) return urg[0].f.id;
  const ric = c.filter(x => x.i.scadenza != null).sort((a, b) => a.i.scadenza - b.i.scadenza);
  if (ric.length && ric[0].i.scadenza - now < 3 * DAY) return ric[0].f.id;
  /* Nessuna urgenza: una a sorpresa, uguale per tutto il giorno, tra le prime in scadenza. */
  const pool = (ric.length ? ric.slice(0, 6) : c);
  return pool[hashStr(oggiKey(now) + (escludi || "")) % pool.length].f.id;
}
function missioneGiorno(now) {
  const mg = S.config && S.config.missioneGiorno;
  if (!mg || mg.giorno !== oggiKey(now)) return null;
  const f = S.faccende.find(x => x.id === mg.id);
  if (!f || (!mg.fatta && f.attiva === false)) return null;
  return { ...mg, f };
}
let scegliendo = false;
async function assicuraMissioneGiorno(now) {
  if (scegliendo || !db || !S.config || !S.loaded.faccende || !S.loaded.comp || !me) return;
  if (missioneGiorno(now)) return;
  const id = scegliGiorno(now);
  if (!id) return;
  scegliendo = true;
  try { await db.doc("config/casa").update({ missioneGiorno: { giorno: oggiKey(now), id, fatta: false, cambi: 0 } }); }
  catch (e) { console.error("missione del giorno", e); }
  scegliendo = false;
}
async function cambiaGiorno(extra) {
  const now = Date.now(), mg = missioneGiorno(now);
  if (!mg || mg.fatta || ((mg.cambi || 0) >= 1 && !extra)) return;
  const id = scegliGiorno(now, mg.id);
  if (!id) { toast("Non ci sono altre missioni disponibili oggi"); return; }
  try { if (extra) await cambiaBonus(me, "cambio", -1); await db.doc("config/casa").update({ missioneGiorno: { ...S.config.missioneGiorno, id, cambi: (mg.cambi || 0) + 1 } }); toast(extra ? "Cambio extra usato: ecco un'altra missione" : "Il destino ha scelto un'altra missione"); }
  catch (e) { errore(e); }
}

function stanze() {
  const set = new Set((S.config && S.config.stanze) || []);
  for (const f of S.faccende) if (f.attiva !== false && f.stanza && f.stanza !== "Tutta la casa") set.add(f.stanza);
  return [...set];
}
function statoStanze(now) {
  const ult = ultimeComp(), out = {};
  for (const r of stanze()) {
    let tot = 0, scad = 0, urg = 0, nScad = 0;
    for (const f of S.faccende) {
      if (f.attiva === false) continue;
      if (f.stanza !== r && f.stanza !== "Tutta la casa") continue;
      const i = infoFaccenda(f, ult, now);
      if (f.stanza === r && i.evidenza && !i.riposo) urg++;
      if (f.tipo !== "ricorrente") continue;
      tot += i.base; if (i.urgente) { scad += i.base; nScad++; }
    }
    const pct = tot ? scad / tot : 0;
    out[r] = { pct, scad: nScad, livello: livelloStanza(nScad), urg };
  }
  return out;
}
function xpDi(id) {
  let x = 0;
  for (const c of S.comp) if (!c.annullato && c.ts >= winStart && (c.giocatori || []).includes(id)) x += c.punti || 0;
  const arch = (S.giocatori[id] && S.giocatori[id].archivio) || {};
  for (const [k, v] of Object.entries(arch)) { const [y, m] = k.split("-").map(Number); if (new Date(y, m - 1, 1).getTime() < winStart) x += v || 0; }
  return x;
}
function moneteDi(id) { let spese = 0; for (const r of S.riscatti) if (r.giocatore === id) spese += r.costo || 0; return xpDi(id) - spese; }
function livelloDa(xp) {
  let lv = 1, soglia = 0, prossima = XP_SOGLIE[1];
  for (let i = 1; ; i++) {
    const s = i < XP_SOGLIE.length ? XP_SOGLIE[i] : XP_SOGLIE.at(-1) + 600 * (i - XP_SOGLIE.length + 1);
    if (xp >= s) { lv = i + 1; soglia = s; } else { prossima = s; break; }
  }
  return { lv, soglia, prossima, sblocco: SBLOCCHI[Math.min(lv - 1, SBLOCCHI.length - 1)] };
}
function punteggi(da, a) {
  const p = {}; for (const id of Object.keys(S.giocatori)) p[id] = 0;
  for (const c of S.comp) if (!c.annullato && c.ts >= da && c.ts < a) for (const g of c.giocatori || []) p[g] = (p[g] || 0) + (c.punti || 0);
  return p;
}
/* I mesi più vecchi della finestra di lettura diventano totali salvati sull'eroe, così XP e monete non calano mai. */
async function archivia() {
  if (archiviando || !db) return;
  const eroi = Object.keys(S.giocatori); if (!eroi.length) return;
  archiviando = true;
  try {
    const primo = Math.min(...eroi.map(id => S.giocatori[id].ts || Date.now()));
    for (let m = inizioMese(primo); m < winStart; m = meseDopo(m)) {
      const k = chiaveMese(m);
      const mancano = eroi.filter(id => !(S.giocatori[id].archivio && k in S.giocatori[id].archivio));
      if (!mancano.length) continue;
      const snap = await db.collection("completamenti").where("ts", ">=", m).where("ts", "<", meseDopo(m)).limit(1000).get();
      const somme = {}; for (const id of mancano) somme[id] = 0;
      snap.docs.forEach(d => { const c = d.data(); if (c.annullato) return; for (const g of c.giocatori || []) if (g in somme) somme[g] += c.punti || 0; });
      for (const id of mancano) await db.doc("giocatori/" + id).update({ archivio: { ...(S.giocatori[id].archivio || {}), [k]: somme[id] } });
    }
  } catch (e) { console.error("archivio", e); }
  archiviando = false;
}

/* ---------- Grafica ---------- */
function scena(tipo) {
  const st = 'fill="var(--stone)" stroke="var(--stone-hi)" stroke-width="1.5"';
  const win = 'fill="#e0a94455"';
  const ground = '<path d="M0 150 Q80 138 160 146 T320 140 V170 H0Z" fill="#241c2e"/>';
  const moon = '<circle cx="270" cy="34" r="14" fill="#ece2cc" opacity=".85"/><circle cx="276" cy="30" r="13" fill="#1d1630"/>';
  const shapes = {
    castello: `<rect x="70" y="72" width="180" height="78" ${st}/><rect x="44" y="40" width="48" height="110" ${st}/><rect x="228" y="40" width="48" height="110" ${st}/>
      <path d="M44 40v-10h10v10h8v-10h10v10h8v-10h12v10M228 40v-10h10v10h8v-10h10v10h8v-10h12v10M70 72v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9h12v-9h12v9" ${st}/>
      <path d="M138 150v-34a22 22 0 0 1 44 0v34z" fill="#15111c" stroke="var(--stone-hi)"/><rect x="60" y="62" width="8" height="16" rx="4" ${win}/><rect x="252" y="62" width="8" height="16" rx="4" ${win}/><rect x="100" y="92" width="8" height="14" rx="4" ${win}/><rect x="212" y="92" width="8" height="14" rx="4" ${win}/>`,
    hobbit: `<path d="M20 150 Q160 20 300 150Z" fill="#2f3a2a" stroke="#45573d" stroke-width="1.5"/><circle cx="160" cy="118" r="28" fill="#3d2a1e" stroke="var(--candle)" stroke-width="2"/><circle cx="160" cy="118" r="2.5" fill="var(--candle)"/><circle cx="100" cy="118" r="11" ${win} stroke="#45573d"/><circle cx="220" cy="118" r="11" ${win} stroke="#45573d"/><rect x="214" y="58" width="10" height="26" fill="#45573d"/>`,
    caverna: `<path d="M10 150 L40 70 L90 40 L170 30 L240 46 L300 90 L312 150Z" ${st}/><path d="M110 150 Q110 80 160 78 Q210 80 210 150Z" fill="#15111c"/><circle cx="160" cy="132" r="7" fill="var(--candle)" opacity=".8"/><path d="M60 82l6 14 6-14M250 74l5 12 5-12" fill="var(--stone-hi)"/>`,
    reggia: `<rect x="40" y="88" width="240" height="62" ${st}/><path d="M110 88 Q160 20 210 88Z" ${st}/><rect x="156" y="34" width="8" height="18" fill="var(--candle)"/><path d="M40 88 L160 66 L280 88" fill="none" stroke="var(--stone-hi)" stroke-width="1.5"/>
      ${[60, 92, 124, 188, 220, 252].map(x => `<rect x="${x}" y="98" width="10" height="52" fill="var(--stone-hi)"/>`).join("")}<path d="M146 150v-28a14 14 0 0 1 28 0v28z" fill="#15111c"/>`,
    torre: `<path d="M120 150 L130 50 L190 50 L200 150Z" ${st}/><path d="M118 50 L160 6 L202 50Z" fill="#3b2a4f" stroke="var(--stone-hi)" stroke-width="1.5"/><rect x="154" y="70" width="12" height="20" rx="6" ${win}/><rect x="150" y="104" width="12" height="18" rx="6" ${win}/><path d="M150 150v-16a10 10 0 0 1 20 0v16z" fill="#15111c"/>`,
    appartamento: `<rect x="90" y="30" width="140" height="120" ${st}/><rect x="80" y="24" width="160" height="10" ${st}/>
      ${[52, 82, 112].map(y => [108, 148, 188].map(x => `<rect x="${x}" y="${y}" width="22" height="18" ${y === 82 && x === 148 ? 'fill="#e0a944aa"' : win}/>`).join("")).join("")}<rect x="148" y="132" width="24" height="18" fill="#15111c"/>`
  };
  return `<svg class="scene" viewBox="0 0 320 170" role="img" aria-label="${esc(DIMORE[tipo] || "La dimora")}">${moon}${shapes[tipo] || shapes.castello}${ground}</svg>`;
}
function sigillo(classe, cls) {
  const g = {
    cavaliere: '<path d="M34 14v30M26 38h16M34 44v8" stroke="var(--candle)" stroke-width="3" stroke-linecap="round"/>',
    strega: '<path d="M18 46h32L38 30 34 12 28 30z" fill="var(--arcane)"/><circle cx="34" cy="20" r="2" fill="var(--candle)"/>',
    ranger: '<path d="M24 14q22 20 0 40" fill="none" stroke="var(--moss)" stroke-width="3"/><path d="M24 14v40M20 34h26M46 34l-6-4M46 34l-6 4" stroke="var(--parchment)" stroke-width="2"/>',
    alchimista: '<path d="M29 14h10M31 14v12L20 48a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L37 26V14" fill="none" stroke="var(--parchment)" stroke-width="2.5"/><path d="M24 42h20l3 6a3 3 0 0 1-3 4H23a3 3 0 0 1-3-4z" fill="var(--moss)"/>'
  };
  return `<svg class="sigil ${cls || ""}" viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="32" fill="var(--vault-2)" stroke="var(--candle)" stroke-width="1.5"/><circle cx="34" cy="34" r="27" fill="none" stroke="var(--seam)"/>${g[classe] || g.cavaliere}</svg>`;
}
/* ---------- Umore degli eroi ----------
   Espressione del momento: emozione a tempo (missione appena fatta) > esito della sfida (per un giorno) > stato della stanza dove si trova > espressione preferita. */
function stanzaDiEroe(id) {
  let u = null; for (const c of S.comp) if (!c.annullato && (c.giocatori || []).includes(id) && (!u || c.ts > u.ts)) u = c;
  if (u && u.stanza) return u.stanza;
  try { return stanzaDelPosto("soggiorno", pianta()) || null; } catch (e) { return null; }
}
function umoreDi(id, now = Date.now()) {
  const g = S.giocatori[id], pref = (g && g.pg && g.pg.faccia) || "neutral";
  const ev = window.OLW_SPRITE && SP().emoAttiva(id); if (ev) return { faccia: ev };
  const sf = (typeof sfideLista === "function" ? sfideLista() : []).find(x => x.stato === "conclusa" && x.risultato && x.fine && now - x.fine < DAY && now >= x.fine);
  if (sf && sf.risultato.vincitore) return { faccia: sf.risultato.vincitore === id ? "happy2" : "eyeroll" };
  const r = stanzaDiEroe(id);
  if (r) { const st = statoStanze(now), x = statoUna(r, now, st); if (x && x.livello === 3) return { faccia: "shock", spavento: true }; if (x && x.livello === 2) return { faccia: "sad" }; }
  return { faccia: pref };
}
const pgConUmore = (id, now) => { const g = S.giocatori[id]; if (!g || !g.pg) return null; const u = umoreDi(id, now); return { ...g.pg, faccia: u.faccia === "neutral" ? undefined : u.faccia }; };
/* Ritratto del personaggio composto con i pezzi LPC; finché non è pronto (o per gli eroi senza personaggio) si vede il sigillo della classe. */
const AV = new Map(), AVattesa = new Set(); let avTimer = 0;
function avatar(g, cls) {
  if (!g || !g.pg || !window.OLW_SPRITE) return sigillo(g && g.classe, cls);
  const id = Object.keys(S.giocatori).find(k => S.giocatori[k] === g), pg = (id && SP().catalogo() && pgConUmore(id)) || g.pg;
  const k = JSON.stringify(pg), u = AV.get(k);
  if (u) return `<img class="avatar ${cls || ""}" src="${u}" alt="" width="108" height="108">`;
  if (!AVattesa.has(k)) {
    AVattesa.add(k);
    window.OLW_SPRITE.ritratto(pg, 3).then(d => { AV.set(k, d); clearTimeout(avTimer); avTimer = setTimeout(() => { if (db) render(); }, 60); }).catch(e => console.warn("ritratto", e));
  }
  return sigillo(g.classe, cls);
}
const pips = (n, cls, label) => `<span class="pips ${cls}" title="${label} ${n} su 5" aria-label="${label} ${n} su 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</span>`;
function tempoRestante(i, f, now) {
  if (f.tipo !== "ricorrente" || !f.freq) {
    return `<div class="timer"><div class="gauge free"></div><div class="tlabel"><span>${f.tipo === "occasionale" ? "da fare una volta" : "quando serve"}</span><span>nessuna scadenza</span></div></div>`;
  }
  if (i.urgente) {
    const g = giorni(i.ritardo);
    return `<div class="timer"><div class="gauge late"><i></i></div><div class="tlabel"><b class="late">${g < 1 ? "Scaduta oggi" : `In ritardo di ${g} ${g === 1 ? "giorno" : "giorni"}`}</b><span>ogni ${f.freq} g</span></div></div>`;
  }
  const rest = i.scadenza - now, cls = i.frac > 0.5 ? "" : i.frac > 0.2 ? "mid" : "low";
  const gg = Math.floor(rest / DAY), hh = Math.ceil(rest / HOUR);
  const txt = rest < DAY ? `Scade tra ${hh} ${hh === 1 ? "ora" : "ore"}` : `${gg} ${gg === 1 ? "giorno rimasto" : "giorni rimasti"}`;
  return `<div class="timer"><div class="gauge ${cls}"><i style="width:${Math.max(3, i.frac * 100)}%"></i></div><div class="tlabel"><b>${txt}</b><span>entro ${dataBreve(i.scadenza)} · ogni ${f.freq} g</span></div></div>`;
}

/* Simboli delle stanze dentro il sigillo di ceralacca: incisi nella cera come la torre della Dimora. */
const SIMBOLI_STANZA = {
  cucina: [".......", "...a...", "aaaaaaa", ".abbba.", ".abbba.", ".aaaaa.", "......."],
  camera: [".......", "a......", "abb....", "aaaaaaa", "aaaaaaa", "a.....a", "......."],
  bagno: ["a......", "aa.....", "a......", "aaaaaaa", ".abbba.", "..aaa..", ".a...a."],
  ripostiglio: ["..aaa..", "...a...", "..aba..", ".abbba.", ".abbba.", ".aaaaa.", "......."],
  corridoio: ["...b...", "..bab..", "...a...", "...a...", "..aaa..", "...a...", "...a..."],
  ingresso: ["..aaa..", ".aaaaa.", ".aaaaa.", ".aaaba.", ".aaaaa.", ".aaaaa.", "......."],
  soggiorno: [".......", ".aaaaa.", ".aaaaa.", "abbbbba", "aaaaaaa", "a.....a", "......."],
  balcone: ["..b.b..", "...a...", ".b.a.b.", "..aaa..", ".aaaaa.", "..aaa..", "......."]
};
const iconaStanza = t => SIMBOLI_STANZA[t] ? pix(SIMBOLI_STANZA[t], { a: "#0000005a", b: "#ffffff40" }) : ICON.torre();

/* ---------- Viste ---------- */
function render() {
  const now = Date.now();
  const tabVista = S.view === "stanza" ? "casa" : S.view;
  document.querySelectorAll("nav.tabs button").forEach(b => b.setAttribute("aria-current", b.dataset.view === tabVista ? "page" : "false"));
  $("#fab").hidden = !(db && me && S.view === "missioni");
  const hc = $("#heroChip"), cc = $("#coinChip");
  if (me && S.giocatori[me]) {
    const g = S.giocatori[me], xp = xpDi(me), L = livelloDa(xp);
    const pct = Math.min(100, (xp - L.soglia) / (L.prossima - L.soglia) * 100);
    hc.hidden = false;
    hc.innerHTML = `${avatar(g, "xs")}<span class="hud-txt"><span class="hud-name">${esc(g.nome)}</span><span class="hud-lv"><b class="lvl">Lv ${L.lv}</b><span class="xpbar" aria-hidden="true"><i style="width:${pct}%"></i></span></span></span>`;
    hc.setAttribute("aria-label", `Stai giocando come ${g.nome}, livello ${L.lv}. Cambia eroe`);
    cc.hidden = false; cc.innerHTML = `${ICON.coin()}<b class="num">${fmt(moneteDi(me))}</b>`;
    cc.setAttribute("aria-label", fmt(moneteDi(me)) + " monete");
  } else {
    hc.hidden = !(db && S.loaded.giocatori);
    hc.innerHTML = `<span class="hud-txt"><span class="hud-name">Chi gioca?</span></span>`;
    cc.hidden = true;
  }
  if (!db || !S.loaded.config || !S.loaded.faccende) return;
  controllaLivello();
  assicuraMissioneGiorno(now);
  chiudiSfide(now);
  const v = { casa: vCasa, stanza: vStanza, missioni: vMissioni, eroe: vEroe, premi: vPremi, sgabuzzino: vSgab }[S.view] || vCasa;
  $("#view").innerHTML = v(now);
  disegnaAmpolle($("#view")); aggiornaProdotto();
  if (window.OLW_SPRITE && S.view === "eroe") { avviaVetrina(); avviaMuseo(); }
  controllaTitoli();
  if (S.view === "eroe" || S.view === "premi") disegnaOggetti($("#view"));
  if (window.OLW_SPRITE) { const cs = document.querySelector(".castle"), rc = document.querySelector(".room-chars"); if (cs) abitantiCastello(cs); else if (rc) abitantiStanza(rc); }
  document.querySelectorAll("canvas.pet-cv").forEach(c => window.OLW_SPRITE.animaPet(c, petDa(c), { riga: 0, scala: 2, fps: 4 }));
  if (S.loaded.giocatori && S.loaded.faccende && S.loaded.config && S.config && me && S.giocatori[me] && !S.faccende.length && !S.config.setupFatto && !S.setupMostrato) { S.setupMostrato = true; apriSetup(false); }
  /* All'apertura: la schermata d'ingresso (se attiva, o se il telefono non ha ancora un eroe); senza eroi si crea il primo. */
  if (S.loaded.giocatori && me && S.giocatori[me] && !S.pushRinnovato) { S.pushRinnovato = true; pushRinnova(); }
  if (S.loaded.giocatori && !S.ingressoFatto) {
    S.ingressoFatto = true;
    if (!Object.keys(S.giocatori).length) { S.onboardingShown = true; apriProfilo(null, true); }
    else if (ingressoAttivo() || !(me && S.giocatori[me])) mostraIngresso();
  }
}

/* Lo sporco è disegnato da codice sopra l'immagine, in base allo stato della stanza: 0 = splendente (scintille), 1 = in ordine,
   2 = qualche mucchio di polvere, 3 = tanti mucchi, ragnatela nell'angolo e ragnetti. VELI dice dove stanno (% dell'immagine; tools/stanze/veli.py). */
const VELI = {"img/dimore/reggia/stanze/bagno.webp":{"angolo":[49.7,3.6],"mucchi":[[24.0,73.7,"m"],[77.9,72.5,"l"],[46.1,79.3,"s"],[58.8,79.1,"m"],[36.9,72.9,"l"]]},"img/dimore/reggia/stanze/balcone.webp":{"angolo":[49.9,3.6],"mucchi":[[25.7,75.4,"m"],[72.1,77.7,"l"],[49.6,84.2,"s"],[10.1,57.0,"s"],[60.0,74.7,"m"],[88.9,59.6,"m"],[32.1,77.5,"l"]]},"img/dimore/reggia/stanze/camera.webp":{"angolo":[49.0,24.6],"mucchi":[[22.4,78.1,"m"],[70.4,79.3,"l"],[45.7,86.7,"s"],[8.3,70.1,"s"],[65.3,77.1,"m"],[83.1,65.5,"m"],[34.7,77.1,"l"]]},"img/dimore/reggia/stanze/cantina.webp":{"angolo":[50.0,21.0],"mucchi":[[20.4,68.6,"m"],[75.4,73.2,"l"],[52.2,87.1,"s"],[11.2,64.5,"s"],[62.4,77.7,"m"],[89.6,67.3,"m"],[36.8,84.6,"l"]]},"img/dimore/reggia/stanze/corridoio.webp":{"angolo":[53.1,3.4],"mucchi":[[22.5,77.8,"m"],[75.3,68.7,"l"],[48.9,90.7,"s"],[15.0,73.1,"s"],[58.8,77.2,"m"],[87.4,62.2,"m"],[38.3,82.6,"l"]]},"img/dimore/reggia/stanze/cucina.webp":{"angolo":[49.9,3.7],"mucchi":[[20.0,71.6,"m"],[70.4,69.4,"l"],[50.4,86.4,"s"],[65.8,71.2,"m"],[37.4,75.1,"l"]]},"img/dimore/reggia/stanze/cucina_soggiorno.webp":{"angolo":[49.9,3.6],"mucchi":[[21.0,70.7,"m"],[72.8,74.1,"l"],[47.4,84.3,"s"],[11.0,65.8,"s"],[63.9,81.5,"m"],[87.5,66.7,"m"],[34.9,84.0,"l"]]},"img/dimore/reggia/stanze/giardino.webp":{"angolo":[49.9,20.9],"mucchi":[[24.6,73.8,"m"],[75.4,72.2,"l"],[48.8,84.8,"s"],[11.8,66.7,"s"],[63.2,83.1,"m"],[87.9,70.0,"m"],[35.7,82.2,"l"]]},"img/dimore/reggia/stanze/ingresso.webp":{"angolo":[49.9,3.6],"mucchi":[[24.7,75.7,"m"],[71.5,78.0,"l"],[48.1,89.1,"s"],[14.3,71.3,"s"],[65.0,81.5,"m"],[86.2,70.9,"m"],[33.9,79.9,"l"]]},"img/dimore/reggia/stanze/lavanderia.webp":{"angolo":[49.7,3.6],"mucchi":[[27.4,72.0,"m"],[70.3,73.4,"l"],[47.5,84.2,"s"],[8.5,59.3,"s"],[58.1,77.1,"m"],[88.6,63.5,"m"],[35.4,72.3,"l"]]},"img/dimore/reggia/stanze/sgabuzzino.webp":{"angolo":[50.3,3.6],"mucchi":[[26.9,77.4,"m"],[75.7,66.7,"l"],[49.3,91.3,"s"],[8.8,66.9,"s"],[60.7,83.7,"m"],[82.6,65.2,"m"],[35.8,79.9,"l"]]},"img/dimore/reggia/stanze/soggiorno.webp":{"angolo":[49.9,17.8],"mucchi":[[25.8,79.0,"m"],[77.8,73.7,"l"],[48.1,91.1,"s"],[13.9,66.0,"s"],[64.9,73.4,"m"],[82.9,71.6,"m"],[38.6,85.1,"l"]]},"img/dimore/reggia/stanze/studio.webp":{"angolo":[49.9,21.6],"mucchi":[[21.9,77.2,"m"],[70.7,81.4,"l"],[52.6,83.4,"s"],[13.6,72.8,"s"],[59.6,85.4,"m"],[88.8,62.4,"m"],[35.3,78.0,"l"]]},"img/dimore/reggia/stanze/terrazzo.webp":{"angolo":[48.2,3.6],"mucchi":[[25.7,70.6,"m"],[77.5,75.4,"l"],[46.7,88.9,"s"],[10.8,66.3,"s"],[60.0,83.7,"m"],[85.1,65.5,"m"],[38.5,81.8,"l"]]},"img/stanze/bagno.webp":{"angolo":[49.9,10.7],"mucchi":[[24.7,68.6,"m"],[74.2,76.8,"l"],[49.2,83.6,"s"],[13.3,66.4,"s"],[65.0,76.9,"m"],[89.2,66.3,"m"],[36.4,77.5,"l"]]},"img/stanze/balcone.webp":{"angolo":[49.9,10.7],"mucchi":[[20.7,70.0,"m"],[72.9,78.1,"l"],[52.1,86.8,"s"],[13.3,67.5,"s"],[58.8,83.6,"m"],[86.1,64.2,"m"],[38.1,80.6,"l"]]},"img/stanze/camera.webp":{"angolo":[49.9,10.7],"mucchi":[[22.2,73.5,"m"],[70.0,75.3,"l"],[46.0,80.6,"s"],[8.8,58.4,"s"],[59.2,85.8,"m"],[88.6,67.9,"m"],[38.1,76.2,"l"]]},"img/stanze/cantina.webp":{"angolo":[50.0,10.7],"mucchi":[[25.3,69.8,"m"],[71.9,69.7,"l"],[48.5,82.7,"s"],[11.1,58.6,"s"],[63.2,83.1,"m"],[84.9,61.4,"m"],[36.5,84.5,"l"]]},"img/stanze/corridoio.webp":{"angolo":[49.9,10.2],"mucchi":[[24.3,73.4,"m"],[73.5,71.2,"l"],[51.1,83.3,"s"],[11.2,64.7,"s"],[61.7,77.8,"m"],[82.6,69.3,"m"],[36.5,81.4,"l"]]},"img/stanze/cucina.webp":{"angolo":[49.9,10.7],"mucchi":[[27.9,76.9,"m"],[73.5,70.9,"l"],[48.2,83.6,"s"],[15.7,71.6,"s"],[64.3,77.7,"m"],[83.5,63.3,"m"],[38.8,75.1,"l"]]},"img/stanze/cucina_soggiorno.webp":{"angolo":[51.8,36.1],"mucchi":[[22.6,69.2,"m"],[73.6,70.3,"l"],[51.2,86.8,"s"],[11.4,66.9,"s"],[63.6,75.1,"m"],[89.4,61.7,"m"],[34.7,75.3,"l"]]},"img/stanze/giardino.webp":{"angolo":[49.9,10.7],"mucchi":[[25.7,70.7,"m"],[71.4,75.4,"l"],[49.3,84.5,"s"],[62.8,77.7,"m"],[86.7,63.0,"m"],[37.5,73.8,"l"]]},"img/stanze/ingresso.webp":{"angolo":[49.9,10.7],"mucchi":[[24.2,67.5,"m"],[77.9,70.7,"l"],[49.3,84.0,"s"],[9.4,68.5,"s"],[62.5,80.8,"m"],[89.2,60.5,"m"],[33.6,72.2,"l"]]},"img/stanze/lavanderia.webp":{"angolo":[50.1,36.4],"mucchi":[[23.2,73.1,"m"],[70.1,78.8,"l"],[49.6,90.2,"s"],[15.4,66.3,"s"],[62.8,75.4,"m"],[82.4,65.4,"m"],[35.4,81.4,"l"]]},"img/stanze/sgabuzzino.webp":{"angolo":[49.9,10.7],"mucchi":[[26.1,75.3,"m"],[73.5,70.6,"l"],[49.7,81.7,"s"],[15.1,73.5,"s"],[64.0,74.4,"m"],[87.4,64.3,"m"],[39.0,79.4,"l"]]},"img/stanze/soggiorno.webp":{"angolo":[49.9,10.7],"mucchi":[[21.7,76.6,"m"],[72.6,79.0,"l"],[49.9,84.3,"s"],[13.3,67.8,"s"],[58.9,81.8,"m"],[84.0,66.1,"m"],[39.9,76.3,"l"]]},"img/stanze/studio.webp":{"angolo":[50.0,36.4],"mucchi":[[20.1,73.4,"m"],[73.9,76.6,"l"],[51.1,87.1,"s"],[12.8,63.8,"s"],[60.1,83.4,"m"],[89.2,63.0,"m"],[39.4,83.3,"l"]]}};
const VELI_GEN = { angolo: [50, 12], mucchi: [[14, 90, "s"], [48, 94, "m"], [82, 89, "s"], [30, 80, "s"], [66, 82, "m"]] };
const MUCCHIO_W = { s: 15, m: 20, l: 26 };      // larghezza del disegno in "pixel" del mucchio
function velo(livello, maschera) {
  const v = (maschera && VELI[maschera]) || null, k = maschera ? 0.45 : 0.7;
  const pos = (maschera && SCINTILLE[maschera]) || [[22, 30], [64, 20], [78, 58], [36, 70]];      // scintille dipinte (tolte dall'immagine) oppure quattro posizioni fisse
  const tw = livello === 0 ? pos.map(([x, y], i) => `<i class="tw" style="left:${x}%;top:${y}%;animation-delay:${(i * 0.7) % 3.2}s"></i>`).join("") : "";
  const m = maschera ? ` style="-webkit-mask:url(${maschera}) center/100% 100% no-repeat;mask:url(${maschera}) center/100% 100% no-repeat"` : "";
  const g = v || VELI_GEN, tutti = g.mucchi || [];
  const scelti = livello >= 3 ? tutti : livello === 2 ? tutti.filter((_, i) => i % 3 === 1 || i === 5) : [];
  let sporco = scelti.map(([x, y, t]) => `<img class="mucchio" src="img/veli/mucchio_${t}.png" alt="" style="left:${x}%;top:${y}%;width:${(MUCCHIO_W[t] * k).toFixed(1)}%">`).join("");
  if (livello >= 3) {
    const [ax, ay] = g.angolo, chiaro = maschera && /reggia/.test(maschera) ? " chiaro" : "";
    if (maschera) {
      const lato = d => `left:${ax + d}%;top:${(ay + Math.abs(d) * 0.53 + 1).toFixed(1)}%`;
      sporco += `<img class="ragnatela${chiaro}" src="img/veli/ragnatela_angolo.png" alt="" style="left:${ax}%;top:${ay}%;width:${(60 * k * 1.35).toFixed(1)}%;--w:${(60 * k * 1.35).toFixed(1)}%">`
        + `<img class="ragno fisso" src="img/veli/ragno.png" alt="" style="left:${ax + 6}%;top:${ay + 13}%;width:${(11 * k * 1.5).toFixed(1)}%">`
        + [[-26, 9, "0s"], [27, 13, "1.7s"]].map(([d, len, ritardo]) => `<span class="filo" style="${lato(d)};--l:${len}%;animation-delay:${ritardo}"><img class="ragno" src="img/veli/ragno.png" alt=""></span>`).join("");
    } else {
      sporco += `<img class="ragnatela lato${chiaro}" src="img/veli/ragnatela_lato.png" alt="" style="left:0;top:0;width:34%"><img class="ragnatela lato dx${chiaro}" src="img/veli/ragnatela_lato.png" alt="" style="right:0;top:0;width:28%">`
        + `<span class="filo" style="left:62%;top:0;--l:14%"><img class="ragno" src="img/veli/ragno.png" alt=""></span>`;
    }
  }
  return `<span class="veil v${livello}${maschera && /reggia/.test(maschera) ? " chiaro" : ""}"${m} aria-hidden="true">${sporco}${tw}</span>`;
}
/* "Tutta la casa" non è una stanza vera: nel castello è il corridoio e prende lo stato medio della casa. */
function statoUna(r, now, st) {
  if (st[r]) return st[r];
  if (r !== "Tutta la casa") return null;
  const k = Object.keys(st), media = k.length ? k.reduce((a, x) => a + st[x].pct, 0) / k.length : 0, ult = ultimeComp();
  const lv = k.length ? Math.round(k.reduce((a, x) => a + st[x].livello, 0) / k.length) : 0;
  const urg = S.faccende.filter(f => { if (f.attiva === false || f.stanza !== "Tutta la casa") return false; const i = infoFaccenda(f, ult, now); return i.evidenza && !i.riposo; }).length;
  return { pct: media, livello: lv, urg };
}
function strisciaGiorno(now) {
  const mg = missioneGiorno(now);
  if (!mg) return "";
  const f = mg.f, i = infoFaccenda(f, ultimeComp(), now), c = CAT[i.cat];
  if (mg.fatta) return `<section class="daily-strip fr-parch done" aria-label="Missione del giorno">
    <button class="ds-main" data-act="vaiMissioni" data-r="tutte"><span class="ds-seal">${ICON.star()}</span><span class="ds-txt"><span class="ds-kicker">Missione del giorno</span><span class="ds-title">${esc(f.nome)}</span><span class="ds-meta">Compiuta${mg.fattaDa ? " da " + esc(mg.fattaDa.map(nome).join(" e ")) : ""}. Domani ne arriva una nuova.</span></span></button></section>`;
  const premio = Math.round(i.punti * (1 + BONUS_GIORNO));
  return `<section class="daily-strip fr-parch ${i.cat}" aria-label="Missione del giorno">
    <button class="ds-main" data-act="vaiMissioni" data-r="tutte"><span class="ds-seal">${ICON[i.cat](c.col)}</span><span class="ds-txt"><span class="ds-kicker">Missione del giorno</span><span class="ds-title">${esc(f.nome)}</span><span class="ds-meta">${esc(f.stanza)} · ${ICON.coin()}<b class="num">${premio}</b></span></span></button>
    <button class="btn prime sm" data-act="fatta" data-id="${f.id}">Compiuta!</button>
  </section>`;
}
/* La casa a piani: ogni piano è una fila di stanze da sinistra a destra (config.piani, dall'alto in basso).
   Ogni stanza è larga quanto il suo disegno; tutte le stanze di un piano hanno la stessa altezza, scelta perché
   il piano riempia la larghezza della dimora. Così i disegni non si tagliano e non si deformano mai. */
const ESTERNI = ["balcone", "terrazzo", "giardino"];
const TIPI_SEZIONE = [["bagno", "camera"], ["ripostiglio", "corridoio", "cucina", "balcone"], ["ingresso", "soggiorno"]];
const tipoDi = (r, pi) => r === "Tutta la casa" ? "corridoio" : (pi[r] || {}).tipo || "altro";
/* Dai rettangoli della vecchia pianta: un piano per ogni riga dove inizia una stanza (gli esterni si appoggiano al piano che toccano a metà). */
function pianiDaPianta(pi) {
  const rs = Object.keys(pi), ys = [...new Set(rs.filter(r => !ESTERNI.includes(pi[r].tipo)).map(r => pi[r].y))].sort((a, b) => a - b);
  if (!ys.length) return [rs];
  const out = ys.map(() => []);
  for (const r of rs) { const c = pi[r].y + pi[r].h / 2; let k = 0; ys.forEach((y, i) => { if (y < c) k = i; }); out[k].push(r); }
  return out.map(f => f.sort((a, b) => pi[a].x - pi[b].x)).filter(f => f.length);
}
/* I piani di partenza ricalcano il disegno intero del castello (stessi tipi, stesso ordine)? */
const comeSezione = (P, pi) => P.length === TIPI_SEZIONE.length && P.every((f, i) => f.length === TIPI_SEZIONE[i].length && f.every((r, j) => { const t = tipoDi(r, pi), v = TIPI_SEZIONE[i][j]; return t === v || RIPIEGO[t] === v; }));
/* Senza piani salvati: la casa standard usa il disegno intero; ogni altra casa si dispone da sola, senza vuoti (ricordato finché le stanze non cambiano). */
let cacheAuto = { k: "", P: null };
function pianiPartenza(pi) {
  const P0 = pianiDaPianta(pi); if (comeSezione(P0, pi)) return P0;
  const T = {}; for (const r of Object.keys(pi)) T[r] = tipoDi(r, pi);
  const dim = S.config && SKIN[S.config.dimora] ? S.config.dimora : "castello", k = dim + "|" + JSON.stringify(T);
  if (cacheAuto.k !== k) cacheAuto = { k, P: disponiAuto(T, dim) };
  return cacheAuto.P;
}
function piani() {
  const pi = pianta(), salv = S.config && S.config.piani, visti = new Set(), out = [];
  for (const f of (Array.isArray(salv) && salv.length ? salv : pianiPartenza(pi))) {
    const r = (Array.isArray(f) ? f : []).filter(x => pi[x] && !visti.has(x)); r.forEach(x => visti.add(x)); out.push(r);
  }
  const nuove = Object.keys(pi).filter(x => !visti.has(x));
  if (nuove.length) { if (!out.length) out.push([]); out[out.length - 1].push(...nuove); }
  return out.filter(f => f.length);
}
const GAP_X = 14, GAP_Y = 18, H_PIANO = 280;
/* Proporzione (larghezza/altezza) del disegno di una stanza; gli esterni stretti e alti non scendono sotto 0.3. */
function quota(sk, tipo) { const tes = tessera(sk, tipo), [tw, th] = tes.dim || [720, 676]; return { tes, k: Math.max(.3, tw / th) }; }
/* Disposizione automatica: divide le stanze in piani perché ogni piano riempia la larghezza senza vuoti ai lati
   e tutti i piani abbiano più o meno la stessa altezza. tipi = { nome: tipo }. Prova tutte le divisioni (fino a 11 stanze), altrimenti riempie il piano più corto. */
function disponiAuto(tipi, dim) {
  const sk = SKIN[dim] || SKIN.castello, AW = sk.cornice.area[1] - sk.cornice.area[0];
  const R = Object.keys(tipi).map(r => ({ r, t: tipi[r], k: quota(sk, tipi[r]).k })).sort((a, b) => b.k - a.k);
  const altezza = f => (AW - GAP_X * (f.length - 1)) / f.reduce((t, q) => t + q.k, 0);
  const costo = P => {
    const h = P.map(altezza), m = h.reduce((a, b) => a + b, 0) / h.length;
    let c = h.reduce((a, x) => a + (x - m) ** 2, 0) / h.length;
    for (const x of h) { if (x > H_PIANO) c += 40 * (x - H_PIANO) ** 2 / 100; if (x < 150) c += 6 * (150 - x) ** 2; } /* vuoti ai lati, stanze troppo piccole */
    return c + 8 * Math.abs(m - 215);                                                                              /* né troppo basse né troppo alte */
  };
  let best = null, bestC = Infinity;
  const prova = P => { const c = costo(P); if (c < bestC) { bestC = c; best = P.map(f => [...f]); } };
  if (R.length <= 11) {
    const P = [];
    const giro = i => {
      if (i === R.length) { if (P.length >= 1 && P.length <= 4) prova(P); return; }
      for (const f of P) { f.push(R[i]); giro(i + 1); f.pop(); }
      if (P.length < 4) { P.push([R[i]]); giro(i + 1); P.pop(); }
    };
    giro(0);
  } else for (let n = 2; n <= 5; n++) { const P = Array.from({ length: n }, () => []); for (const q of R) P.reduce((a, f) => (f.reduce((t, x) => t + x.k, 0) < a.reduce((t, x) => t + x.k, 0) ? f : a)).push(q); prova(P); }
  /* Ordine dei piani: notte in alto, ingresso in basso; dentro il piano l'ingresso a sinistra, gli esterni ai lati, il corridoio al centro. */
  const peso = f => f.some(q => q.t === "ingresso") ? 9 : f.some(q => q.t === "camera" || q.t === "bagno") ? (f.some(q => q.t === "soggiorno" || q.t === "cucina_soggiorno") ? 4 : 0) : 5;
  const pos = q => q.t === "ingresso" ? 0 : ESTERNI.includes(q.t) ? 9 : q.t === "corridoio" ? 5 : q.t === "camera" ? 2 : q.t === "bagno" ? 1 : 4;
  return best.sort((a, b) => peso(a) - peso(b)).map(f => f.sort((a, b) => pos(a) - pos(b)).map(q => q.r));
}
function vistaLayout(dim, P = piani(), pi = pianta()) {
  const sk = SKIN[dim] || SKIN.castello, cr = sk.cornice, [a0, a1] = cr.area, AW = a1 - a0, celle = {};
  const ot = cr.tetto[2] || 0;                       // quanto il tetto scende sopra l'apertura (le stanze partono dove l'apertura comincia)
  let y = cr.tetto[1] - ot;
  for (const f of P) {
    const it = f.map(r => ({ r, tipo: tipoDi(r, pi), ...quota(sk, tipoDi(r, pi)) }));
    const somma = it.reduce((t, q) => t + q.k, 0), h = Math.min(H_PIANO, (AW - GAP_X * (it.length - 1)) / somma);
    let x = a0 + (AW - (somma * h + GAP_X * (it.length - 1))) / 2;
    for (const q of it) { celle[q.r] = { x, y, w: q.k * h, h, tes: q.tes, tipo: q.tipo }; x += q.k * h + GAP_X; }
    y += h + GAP_Y;
  }
  y -= GAP_Y;
  return { W: 768, H: y + cr.base[1] - (cr.base[2] || 0), corpo: [cr.tetto[1] - ot, y], celle, sk };
}
/* Immagine della tessera frontale di un tipo: la tessera della dimora, il ripiego, oppure l'interno ritagliato. */
function tessera(sk, t) {
  const T = sk.tessere || { tipi: [] };
  const d = T.dim || {};
  if (T.tipi.includes(t)) return { src: T.dir + t + ".webp", riempi: T.dir + "riempi/" + t + ".webp", dim: d[t] };
  if (T.tipi.includes(RIPIEGO[t])) return { src: T.dir + RIPIEGO[t] + ".webp", riempi: T.dir + "riempi/" + RIPIEGO[t] + ".webp", dim: d[RIPIEGO[t]] };
  return { src: sk.stanze + sk.file[tipoConImmagine(sk, t)] + ".webp", interno: true };
}
/* Vista in sezione: l'illustrazione intera della dimora, finché i piani sono quelli di partenza (stessi tipi, stesso ordine);
   appena la casa cambia, la vista si compone a piani. */
function postiSezione(dim) {
  const sk = SKIN[dim] || SKIN.castello, Z = sk.sezione; if (!Z) return null;
  const P = piani(), pi = pianta(), posti = {};
  if (P.length !== TIPI_SEZIONE.length || P.some((f, i) => f.length !== TIPI_SEZIONE[i].length)) return null;
  for (let i = 0; i < P.length; i++) for (let j = 0; j < P[i].length; j++) {
    const r = P[i][j], t = tipoDi(r, pi), vuole = TIPI_SEZIONE[i][j];
    if (t !== vuole && RIPIEGO[t] !== vuole) return null;
    posti[r] = Z[vuole];
  }
  return { posti, altre: [] };
}
function dimoraMappa(dim, st, now) {
  const Z = postiSezione(dim);
  if (Z) {
    const sk = SKIN[dim] || SKIN.castello, pc = (v, t) => (v / t * 100).toFixed(3) + "%";
    const tasti = Object.entries(Z.posti).map(([r, po]) => {
      const x = statoUna(r, now, st); if (!x) return "";
      const [x0, y0, x1, y1] = po.rect, nome = nomeStanza(r);
      return `<button class="rm lv${x.livello}${po.stretta ? " stretta" : ""}" data-act="stanza" data-r="${esc(r)}" style="left:${pc(x0, sk.w)};top:${pc(y0, sk.h)};width:${pc(x1 - x0, sk.w)};height:${pc(y1 - y0, sk.h)}" title="${esc(nome)}" aria-label="${esc(nome)}: ${STATI[x.livello]}, ${x.urg ? x.urg + (x.urg === 1 ? " missione urgente" : " missioni urgenti") : "tutto in pari"}">${velo(x.livello)}${x.urg ? `<span class="rm-badge num" aria-hidden="true">${x.urg}</span>` : ""}</button>`;
    }).join("");
    const altre = Z.altre.map(r => { const x = statoUna(r, now, st); if (!x) return ""; const nome = nomeStanza(r);
      return `<button class="altra fr-stone lv${x.livello}" data-act="stanza" data-r="${esc(r)}" aria-label="${esc(nome)}: ${STATI[x.livello]}"><span class="altra-ic">${iconaStanza(tipoConImmagine(sk, tipoStanza(r)))}</span><b>${esc(nome)}</b>${x.urg ? `<span class="rm-badge num" aria-hidden="true">${x.urg}</span>` : ""}</button>`; }).join("");
    return `<div class="castle"><img src="${sk.img}" width="${sk.w}" height="${sk.h}" alt="${esc(DIMORE[dim])} in sezione: tocca una stanza" decoding="async">${tasti}</div>${altre ? `<div class="altre-stanze" role="group" aria-label="Altre stanze">${altre}</div>` : ""}`;
  }
  const L = vistaLayout(dim), sk = L.sk, cr = sk.cornice, pc = (v, t) => (v / t * 100).toFixed(3) + "%", [c0, c1] = L.corpo, ot = cr.tetto[2] || 0;
  const celle = Object.entries(L.celle).map(([r, c]) => {
    const x = statoUna(r, now, st); if (!x) return "";
    const nome = nomeStanza(r), stretta = c.w < 110, box = `left:${pc(c.x, L.W)};top:${pc(c.y, L.H)};width:${pc(c.w, L.W)};height:${pc(c.h, L.H)}`;
    return `<div class="vc${c.tes.interno ? " interno" : ""}${sk.modulare ? " mod" : ""}" style="${box}"><img src="${c.tes.src}" alt="" decoding="async" loading="lazy"></div>
      <button class="rm lv${x.livello}${stretta ? " stretta" : ""}" data-act="stanza" data-r="${esc(r)}" style="${box}" title="${esc(nome)}" aria-label="${esc(nome)}: ${STATI[x.livello]}, ${x.urg ? x.urg + (x.urg === 1 ? " missione urgente" : " missioni urgenti") : "tutto in pari"}">${velo(x.livello)}${x.urg ? `<span class="rm-badge num" aria-hidden="true">${x.urg}</span>` : ""}</button>`;
  }).join("");
  /* Le fasce laterali delle torri: se la dimora lo prevede (cornice.taper) la torre si allarga piano piano dall'alto al basso, per combaciare con il tetto e con la base. */
  const lato = (k, w, f) => { const t = cr.taper && cr.taper[k], pp = v => (v / w * 100).toFixed(2) + "%",
    clip = t ? `;clip-path:polygon(${k === "sx" ? `${pp(t[0])} 0,100% 0,100% 100%,${pp(t[1])} 100%` : `0 0,${pp(t[0])} 0,${pp(t[1])} 100%,0 100%`})` : "";
    return `<div class="v-lato ${k}" style="top:${pc(c0 + ot - 1, L.H)};height:${pc(c1 - c0 - ot + 2 - (cr.base[2] || 0), L.H)};width:${pc(w, L.W)}${cr.cielo ? ";background-color:" + cr.cielo : ""}"><i style="background-image:url(${cr.dir}${f})${clip}"></i></div>`; };
  return `<div class="castle vista${cr.hd ? " hd" : ""}" style="aspect-ratio:${L.W} / ${L.H};--fondo:${cr.fondo}" role="group" aria-label="${esc(DIMORE[dim])}: tocca una stanza">
    <div class="v-corpo" style="top:${pc(c0 - 2, L.H)};height:${pc(c1 - c0 + 4, L.H)};left:${pc(cr.area[0], L.W)};right:${pc(L.W - cr.area[1], L.W)}"></div>
    ${lato("sx", cr.muro[0], "muro.webp")}${lato("dx", cr.dx[0], "muro_dx.webp")}
    <img class="v-tetto" src="${cr.dir}tetto.webp" alt="" style="height:${pc(cr.tetto[1], L.H)}"><img class="v-base" src="${cr.dir}base.webp" alt="" style="height:${pc(cr.base[1], L.H)}">${celle}</div>`;
}
function gruppoMissioni(t, a, vuoto, now) {
  return `<section class="sec"><div class="sec-head"><h3>${t}</h3><span class="muted small num">${a.length}</span></div>${a.length ? `<div class="list">${a.map(x => cartaMissione(x, now)).join("")}</div>` : `<div class="empty fr-dash small">${vuoto}</div>`}</section>`;
}
function vStanza(now) {
  const r = S.stanzaSel, st = statoStanze(now), x = r && statoUna(r, now, st);
  if (!x) { S.view = "casa"; return vCasa(now); }
  const nome = nomeStanza(r), dimS = dimoraMia(), sk = SKIN[dimS], img = sk && sk.file[tipoConImmagine(sk, tipoStanza(r))], ult = ultimeComp();
  const tutte = S.faccende.filter(f => f.attiva !== false && f.stanza === r).map(f => ({ f, i: infoFaccenda(f, ult, now) }));
  const urg = tutte.filter(y => y.i.evidenza && !y.i.riposo).sort(ordUrgenti);
  const disp = tutte.filter(y => !y.i.evidenza && !y.i.riposo).sort((a, b) => (a.i.scadenza ?? 1e15) - (b.i.scadenza ?? 1e15));
  const rip = tutte.filter(y => y.i.riposo).sort((a, b) => a.i.riposo - b.i.riposo);
  const pulita = Math.round((1 - x.pct) * 100);
  return `
  <button class="btn ghost sm back" data-act="indietro">← ${esc(DIMORE[dimS] || "La dimora")}</button>
  <section class="hero fr-stone st${x.livello} room-hero">
    <div class="room-scene">${img ? `<img src="${sk.stanze}${img}.webp" alt="${esc(nome)}" decoding="async">` : ""}${velo(x.livello, img ? sk.stanze + img + ".webp" : "")}<div class="room-chars">${arrediScena(r, sk && sk.file[tipoStanza(r)] === "corridoio" ? 706 : 676)}</div></div>
    <div class="hero-cap insegna compatta st${x.livello}">
      <i class="catena l"></i><i class="catena r"></i>
      <div class="ins-board">
        <div class="ins-txt">
          <span class="ins-kick">${r === "Tutta la casa" ? "Stato medio della casa" : esc(DIMORE[dimS] || "La dimora")}</span>
          <span class="state">${esc(nome)}</span>
          <span class="ins-stat">
            <span class="ins-s" title="Quanto è pulita la stanza">${ICON.sabbia()}<b class="num">${pulita}%</b> pulita</span>
            <span class="ins-s" title="Missioni scadute o segnate da fare">${ICON.fiamma()}${x.urg ? `<b class="num">${x.urg}</b> urgent${x.urg === 1 ? "e" : "i"}` : "nessuna urgenza"}</span>
          </span>
        </div>
        <div class="ins-sig"><span class="sigillo" role="img" aria-label="${STATI[x.livello]}">${iconaStanza(tipoStanza(r))}</span><span class="ins-stato">${STATI[x.livello]}</span></div>
      </div>
    </div>
  </section>
  ${postiStanza(r) ? `<div class="row-actions"><button class="btn sm" data-act="arreda">Arreda la stanza</button><span class="muted small">${Object.keys(arrediCasa()[r] || {}).length} oggetti su ${postiStanza(r).t.length + postiStanza(r).p.length} posti</span></div>` : ""}
  ${r === "Tutta la casa" ? `<p class="muted small" style="margin:0">Le faccende di tutta la casa, come l'aspirapolvere, stanno nel corridoio.</p>` : ""}
  ${tutte.length ? "" : `<div class="empty fr-dash">Nessuna faccenda in questa stanza.</div>`}
  ${gruppoMissioni("Urgenti", urg, "Niente di scaduto qui.", now)}
  ${gruppoMissioni("Disponibili", disp, "Nessuna missione disponibile.", now)}
  ${rip.length ? gruppoMissioni("In riposo · fatte da poco", rip, "", now) : ""}
  <button class="btn ghost" data-act="vaiMissioni" data-r="${esc(r)}">Vedi tutte le missioni</button>`;
}

function vCasa(now) {
  const cfg = S.config || {};
  const st = statoStanze(now), rs = Object.keys(st);
  const media = rs.length ? rs.reduce((a, r) => a + st[r].pct, 0) / rs.length : 0;
  const liv = rs.length ? Math.round(rs.reduce((a, r) => a + st[r].livello, 0) / rs.length) : 0;
  const dim = dimoraMia();
  const sparks = [[14, 30], [30, 18], [52, 26], [72, 14], [86, 36], [44, 8]].map(([x, y]) => `<i class="spark" style="left:${x}%;top:${y}%"></i>`).join("");
  const webOp = [0, 0, 0.35, 0.8][liv], dustOp = [0, 0.2, 0.6, 1][liv];
  const ids = Object.keys(S.giocatori);
  const urgTot = rs.reduce((a, r) => a + st[r].urg, 0);
  return `
  ${strisciaGiorno(now)}
  <section class="hero fr-stone st${liv}">
    ${SKIN[dim] ? "" : `<div class="scene-wrap">${scena(dim)}<div class="glow"></div>
    <img class="cobweb l" src="${WEB}" alt="" style="opacity:${webOp}"><img class="cobweb r" src="${WEB}" alt="" style="opacity:${webOp}">
    <div class="dust" style="opacity:${dustOp}"></div>${sparks}</div>`}
    <div class="hero-cap insegna st${liv}">
      <i class="catena l"></i><i class="catena r"></i>
      <i class="cand l"><b></b></i><i class="cand r"><b></b></i>
      <div class="ins-board">
        <div class="ins-txt">
          <span class="ins-kick">${esc(DIMORE[dim] || "La dimora")}</span>
          <span class="state">${esc(cfg.nome || "Our little world")}</span>
          <span class="ins-stat">
            <span class="ins-s" title="Faccende ricorrenti in ritardo">${ICON.sabbia()}<b class="num">${Math.round(media * 100)}%</b> in ritardo</span>
            <span class="ins-s" title="Missioni urgenti">${ICON.fiamma()}${urgTot ? `<b class="num">${urgTot}</b> urgent${urgTot === 1 ? "e" : "i"}` : "nessuna urgenza"}</span>
          </span>
        </div>
        <div class="ins-sig"><span class="sigillo" role="img" aria-label="${STATI[liv]}">${ICON.torre()}</span><span class="ins-stato">${STATI[liv]}</span></div>
      </div>
    </div>
    ${dimoraMappa(dim, st, now)}
  </section>
  ${avvisoControllo(now)}
  <section class="sec">
    <div class="sec-head"><h3>Stanze</h3><button class="btn ghost sm" data-act="pianta">Pianta</button></div>
    ${rs.length ? `<div class="rooms">${rs.map(r => `
      <button class="room porta st${st[r].livello}" data-act="stanza" data-r="${esc(r)}">
        <span class="pd">
          ${st[r].livello ? '<i class="sporco" aria-hidden="true"></i>' : ""}
          <span class="rn"><b>${esc(r)}</b><small>${STATI[st[r].livello]}</small></span>
          <span class="gemme" role="img" aria-label="${STATI[st[r].livello]}: ${gemmeAccese(st[r])} gemme su 5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < gemmeAccese(st[r]) ? "on" : ""}"></i>`).join("")}</span>
        </span>
        <span class="cap muted small">${st[r].urg ? st[r].urg + (st[r].urg === 1 ? " urgente" : " urgenti") : "tutto in pari"}</span>
      </button>`).join("")}</div>` : `<div class="empty fr-dash">Nessuna stanza ancora. Aggiungile dalle impostazioni della casa.</div>`}
  </section>
  ${ids.length ? `<section class="sec">
    <div class="sec-head"><h3>Sfida</h3></div>
    ${cardSfidaCasa(now)}
  </section>` : ""}`;
}
function duello(sc, ids) {
  if (ids.length < 2) return `<div class="notice fr-stone small muted">La sfida parte quando c'è un secondo eroe. Dal telefono dell'altra persona, tocca "Chi gioca?" in alto e crea un nuovo eroe.</div>`;
  const [a, b] = ids; sc = sc || {};
  return `<div class="duel fr-stone"><div><div class="score num">${fmt(sc[a] || 0)}</div><div class="who">${esc(nome(a))}</div></div><div class="vs">contro</div><div><div class="score num">${fmt(sc[b] || 0)}</div><div class="who">${esc(nome(b))}</div></div></div>`;
}

function cartaGiorno(now) {
  const mg = missioneGiorno(now);
  if (!mg) return "";
  const f = mg.f, i = infoFaccenda(f, ultimeComp(), now), c = CAT[i.cat];
  const premio = Math.round(i.punti * (1 + BONUS_GIORNO));
  if (mg.fatta) return `<section class="daily fr-parch done" aria-label="Missione del giorno">
    <div class="daily-seal">${ICON.star()}</div>
    <div class="daily-body">
      <span class="daily-kicker">Missione del giorno</span>
      <span class="daily-title">${esc(f.nome)}</span>
      <span class="daily-note">Compiuta${mg.fattaDa ? " da " + esc(mg.fattaDa.map(nome).join(" e ")) : ""}. Domani all'alba arriva una nuova pergamena.</span>
    </div></section>`;
  const pren = i.prenotata, mia = pren && pren === me;
  return `<section class="daily fr-parch ${i.cat}" aria-label="Missione del giorno">
    <div class="daily-seal">${ICON[i.cat](c.col)}</div>
    <div class="daily-body">
      <span class="daily-kicker">Missione del giorno · bonus +${Math.round(BONUS_GIORNO * 100)}%</span>
      <span class="daily-title">${esc(f.nome)}</span>
      <span class="daily-meta">${esc(f.stanza)} · <span class="num">${f.minuti}</span> min · ${c.nome}${i.urgente ? ` · <span class="late">in ritardo</span>` : ""}</span>
      <div class="daily-reward"><span class="reward-old num">${i.punti}</span><span class="reward-new">${ICON.coin()}<b class="num">${premio}</b></span></div>
      <div class="daily-act">
        <button class="btn prime" data-act="fatta" data-id="${f.id}">Compiuta!</button>
        ${pren && !mia ? `<span class="small">Prenotata da ${esc(nome(pren))}</span>` : `<button class="btn ghost-dark" data-act="prenota" data-id="${f.id}">${mia ? "Togli prenotazione" : "La faccio io"}</button>`}
        ${(mg.cambi || 0) < 1 ? `<button class="linkbtn" data-act="cambiaGiorno">Cambia missione</button>` : `<button class="linkbtn" data-act="cambioExtra">Cambia ancora (cambio extra${bonusDi(me, "cambio") ? `, ne hai ${bonusDi(me, "cambio")}` : ` · ${BONUS.cambio.prezzo} monete`})</button>`}
      </div>
    </div>
  </section>`;
}

function cartaMissione({ f, i }, now) {
  const c = CAT[i.cat];
  const pren = i.prenotata;
  const mia = pren && pren === me;
  const mg = missioneGiorno(now), delGiorno = mg && !mg.fatta && mg.id === f.id;
  return `<article class="quest fr-stone ${i.cat}${i.riposo ? " rest" : ""}${i.evidenza && !i.riposo ? " is-late" : ""}${i.daFare ? " is-dafare" : ""}">
    <div class="emblem"><span class="tile">${ICON[i.cat](c.col)}</span><span class="cn">${c.nome}</span></div>
    <div class="qbody">
      <div class="qtop"><span class="qn">${esc(f.nome)}${delGiorno ? ' <span class="tagday">del giorno</span>' : ""}</span><span class="pts">${ICON.coin()}<b class="num">${i.punti}</b></span></div>
      <div class="qtags">
        <span class="t">${ICON.pin("var(--ash)")}${esc(f.stanza)}</span>
        <span class="t">${ICON.clock("var(--ash)")}<span class="num">${f.minuti}</span> min</span>
        <span class="t">fatica ${pips(f.diff, "d", "Difficoltà")}</span>
        <span class="t">sbatti ${pips(f.sbatti, "s", "Sbatti")}</span>
        ${i.mult > 1 ? `<span class="t bounty">taglia +${Math.round((i.mult - 1) * 100)}%</span>` : ""}
      </div>
      ${i.daFare ? `<span class="dafare">${ICON.fiamma()}Da fare · segnata da ${esc(i.daFare === me ? "te" : nome(i.daFare))}</span>` : ""}
      ${i.passata ? `<span class="passata">${BONUS.passa.ic()}${i.passata.a === me ? `Passata a te da ${esc(nome(i.passata.da))}: l'esperienza a te, le monete a ${esc(nome(i.passata.da))}` : `Passata a ${esc(nome(i.passata.a))}: le monete saranno tue`}</span>` : ""}
      ${f.rinvio ? `<span class="rinvio">${BONUS.rinvio.ic()}Rinviata di ${Math.round(f.rinvio / DAY)} ${Math.round(f.rinvio / DAY) === 1 ? "giorno" : "giorni"}</span>` : ""}
      ${tempoRestante(i, f, now)}
      ${pren ? `<span class="reserved">${ICON.pin("var(--arcane)")}Prenotata da ${esc(mia ? "te" : nome(pren))} fino alle ${new Date(f.prenFino).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}</span>` : ""}
      <div class="qact">
        ${i.riposo ? `<span class="muted small" style="flex:1">Di nuovo disponibile tra <span class="num">${Math.ceil(i.riposo / HOUR)}</span> h</span>` : `
        <button class="btn sm arc" data-act="prenota" data-id="${f.id}" ${pren && !mia ? "disabled" : ""}>${mia ? "Togli prenotazione" : pren ? "Prenotata" : "La faccio io"}</button>
        <button class="btn sm prime" data-act="fatta" data-id="${f.id}">Fatta</button>`}
        <button class="dots" data-act="menu" data-id="${f.id}" aria-label="Altre azioni per ${esc(f.nome)}">⋯</button>
      </div>
    </div>
  </article>`;
}
function vMissioni(now) {
  const ult = ultimeComp();
  const tutte = S.faccende.filter(f => f.attiva !== false).map(f => ({ f, i: infoFaccenda(f, ult, now) }));
  let lst = tutte;
  if (S.fCat !== "tutte") lst = lst.filter(x => x.i.cat === S.fCat);
  if (S.fStanza !== "tutte") lst = lst.filter(x => x.f.stanza === S.fStanza);
  const urg = lst.filter(x => x.i.evidenza && !x.i.riposo).sort(ordUrgenti);
  const disp = lst.filter(x => !x.i.evidenza && !x.i.riposo).sort((a, b) => (a.i.scadenza ?? 1e15) - (b.i.scadenza ?? 1e15));
  const rip = lst.filter(x => x.i.riposo).sort((a, b) => a.i.riposo - b.i.riposo);
  const gruppo = (t, a, vuoto) => `<section class="sec"><div class="sec-head"><h3>${t}</h3><span class="muted small num">${a.length}</span></div>${a.length ? `<div class="list">${a.map(x => cartaMissione(x, now)).join("")}</div>` : `<div class="empty fr-dash small">${vuoto}</div>`}</section>`;
  const catBtns = [["tutte", "Tutte", ""], ...Object.entries(CAT).map(([k, c]) => [k, c.plur, ICON[k](c.col)])];
  const rs = ["tutte", ...stanze(), "Tutta la casa"];
  return `
  ${cartaGiorno(now)}
  <div class="filters" role="group" aria-label="Filtra per categoria">${catBtns.map(([k, l, ic]) => `<button data-act="fcat" data-k="${k}" aria-pressed="${S.fCat === k}">${ic}${l}</button>`).join("")}</div>
  <div class="filters" role="group" aria-label="Filtra per stanza">${rs.map(r => `<button data-act="fstanza" data-r="${esc(r)}" aria-pressed="${S.fStanza === r}">${esc(r === "tutte" ? "Tutte le stanze" : r)}</button>`).join("")}</div>
  ${tutte.length ? "" : `<div class="empty fr-dash">Nessuna faccenda nel registro.<br><button class="btn prime sm" data-act="catalogo">Scegli tra le faccende classiche</button></div>`}
  ${gruppo("Urgenti", urg, "Niente di scaduto qui.")}
  ${gruppo("Disponibili", disp, "Nessuna missione disponibile con questi filtri.")}
  ${rip.length ? gruppo("In riposo · fatte da poco", rip, "") : ""}
  <button class="btn ghost" data-act="extra">Ho fatto una faccenda che non è in lista</button>`;
}

const SLOT_NOME = { capelli: "Capelli", barba: "Barba", orecchie: "Orecchie", corna: "Corna", coda: "Coda", ali: "Ali", busto: "Busto", gambe: "Gambe", scarpe: "Scarpe", mantello: "Mantello", cappello: "Cappello", accessorio: "Accessorio", collo: "Collo", vita: "Vita", braccia: "Braccia", schiena: "Schiena", arma: "Arma o attrezzo", scudo: "Scudo" };
const ORDINE_SLOT = ["capelli", "barba", "orecchie", "corna", "coda", "ali", "busto", "gambe", "scarpe", "mantello", "cappello", "accessorio", "collo", "vita", "braccia", "schiena", "arma", "scudo"];
const COL_IT = { kite: "", black: "nero", white: "bianco", blonde: "biondo", brown: "marrone", red: "rosso", blue: "blu", green: "verde", gray: "grigio", grey: "grigio", purple: "viola", pink: "rosa", orange: "arancio", yellow: "giallo", leather: "cuoio", steel: "acciaio", gold: "oro", silver: "argento", sandy: "sabbia", lavender: "lavanda", medium: "medio", light: "chiaro", dark: "scuro", navy: "blu notte", teal: "verde acqua", maroon: "bordeaux", brass: "ottone", bronze: "bronzo", copper: "rame", iron: "ferro", ceramic: "ceramica" };
/* Campioni per le varianti già colorate di armi e scudi (legni, metalli, lame luminose, scudi a mandorla). */
const HEX_VAR = { light: "#c89a62", medium: "#9a6a3c", dark: "#5a3a22", red: "#8e3b2a", brass: "#c9a24a", bronze: "#a8703a", copper: "#b8643c", iron: "#6d6a6e", silver: "#c9cbd2", steel: "#9aa3ad", gold: "#e0b84a", ceramic: "#e8e2d6", blue: "#5aa8ff", yellow: "#e0c04a", green: "#4f8a4a", black: "#2b2b33", brown: "#7a5232",
  kite_blue_blue: "#3d5fa8", kite_blue_gray: "#5a6f9a", kite_gray: "#8a8d92", kite_gray_blue: "#7d8aa3", kite_gray_gray: "#9a9a9a", kite_gray_green: "#7f9480", kite_gray_orange: "#a08a72", kite_green_gray: "#5f8a5a", kite_orange: "#d07a2a", kite_red_gray: "#a0524a" };
const nomeColore = c => !c ? "" : /^#/.test(c) ? "" : String(c).split("_").map(x => COL_IT[x] || x).join(" ");
const puntoColore = (slot, v, col) => { if (!col) return ""; try { const m = v.materiale || MATERIALE_SLOT[slot] || "cloth"; return `<i class="dot" style="background:${hexColore(m === "eye" ? "cloth" : m, col)}"></i>`; } catch (e) { return ""; } };
/* La vetrina dell'eroe: figura intera che cammina, con l'elenco di quello che indossa e dell'animale che lo segue. */
function vetrina(eroe) {
  if (!eroe.pg || !window.OLW_SPRITE) return "";
  if (!SP().catalogo()) { if (!S.caricaLPC) { S.caricaLPC = true; SP().carica().then(() => render()).catch(() => {}); } return `<section class="vetrina fr-stone"><p class="muted small" style="margin:0">Preparo il personaggio…</p></section>`; }
  const pg = eroe.pg, righe = [];
  for (const slot of ORDINE_SLOT) { const x = pg[slot]; if (!x || !x.id) continue; const v = pezzoDi(slot, x.id); if (!v) continue; righe.push(`<div class="vrow${prezzoDi(slot, x.id) ? " spec" : ""}"><span class="muted">${SLOT_NOME[slot]}</span><span>${puntoColore(slot, v, x.col)}${esc(v.nome)}${nomeColore(x.col) && x.col !== x.id ? ` <span class="muted small">· ${esc(nomeColore(x.col))}</span>` : ""}</span></div>`); }
  const A = SP().ANIMALI, pet = eroe.pet && A[eroe.pet.specie] ? eroe.pet : null;
  if (pet) righe.push(`<div class="vrow spec"><span class="muted">Animale</span><span>${esc(A[pet.specie].nome)}${pet.nome ? ` <span class="muted small">· ${esc(pet.nome)}</span>` : ""}</span></div>`);
  return `<section class="vetrina fr-stone">
    <div class="vet-scena"><canvas class="vet-eroe" aria-label="${esc(eroe.nome)}, figura intera"></canvas>${pet ? `<canvas class="vet-pet" data-specie="${pet.specie}" data-col="${pet.col | 0}" data-occhi="${esc(pet.occhi || "")}"${accAttr(pet)} aria-label="${esc(pet.nome || A[pet.specie].nome)}"></canvas>` : ""}</div>
    <div class="vet-lista">${righe.join("") || '<span class="muted small">Nessun pezzo indossato.</span>'}</div>
    <div class="row-actions"><button class="btn sm" data-act="gira">Gira</button><button class="btn sm" data-act="armadio">Armadio</button><button class="btn sm ghost" data-act="profilo">Modifica</button></div>
  </section>`;
}
function avviaVetrina() {
  const cv = document.querySelector("canvas.vet-eroe"); if (!cv || !S.giocatori[me] || !S.giocatori[me].pg) return;
  const riga = S.vetRiga == null ? 2 : S.vetRiga;
  SP().anima(cv, pgConUmore(me) || S.giocatori[me].pg, { riga, scala: 4 });
  const pc = document.querySelector("canvas.vet-pet");
  if (pc) SP().animaPet(pc, petDa(pc), { riga: riga === 1 ? 3 : riga === 3 ? 0 : riga === 0 ? 1 : 2, scala: 3, fps: 5 });
}

/* ---------- L'armadio fisico ----------
   Un mobile con le ante, nella scheda Eroe. Dentro, su ripiani, ci sono tutti i pezzi speciali e gli animali che possiedi:
   quelli indossati sono segnati. Toccando un oggetto lo si indossa o lo si toglie. */
/* Animale letto dai data-attributi di un canvas (specie, colore, occhi). */
const petDa = c => { let acc; try { acc = c.dataset.acc ? JSON.parse(c.dataset.acc) : undefined; } catch (e) {} return { specie: c.dataset.specie, col: +c.dataset.col || 0, occhi: c.dataset.occhi || "", acc }; };
const accAttr = p => (p && p.acc && Object.keys(p.acc).length ? ` data-acc="${esc(JSON.stringify(p.acc))}"` : "");
function oggettiArmadio(g) {
  const A = SP().ANIMALI, pg = g.pg, sbl = g.sbloccati || [], mem = g.memoria || {}, visti = new Set(), out = [];
  for (const sl of ORDINE_SLOT) { const x = pg[sl]; if (x && x.id && pezzoDi(sl, x.id) && prezzoDi(sl, x.id)) { visti.add(sl + "/" + x.id); out.push({ t: "p", sl, id: x.id, col: x.col, ind: true }); } }
  for (const k of sbl) { const [sl, pid] = k.split("/"); if (sl === "pet" || visti.has(k) || !LPC().slot[sl] || !pezzoDi(sl, pid) || !prezzoDi(sl, pid)) continue; visti.add(k); out.push({ t: "p", sl, id: pid, col: mem[k] || null, ind: false }); }
  out.sort((a, b) => ORDINE_SLOT.indexOf(a.sl) - ORDINE_SLOT.indexOf(b.sl));
  return out;
}
/* Il mini armadio degli animali: i compagni che possiedi e gli accessori comprati. */
function oggettiAnimali(g) {
  const A = SP().ANIMALI, sbl = g.sbloccati || [], mem = g.memoria || {}, specie = new Set(), out = [];
  if (g.pet && A[g.pet.specie]) { specie.add(g.pet.specie); out.push({ t: "pet", id: g.pet.specie, col: g.pet.col | 0, occhi: g.pet.occhi || "", acc: g.pet.acc, nome: g.pet.nome || "", ind: true }); }
  for (const k of sbl) if (k.startsWith("pet/") && A[k.slice(4)] && !specie.has(k.slice(4))) { specie.add(k.slice(4)); const m = mem[k] || {}; out.push({ t: "pet", id: k.slice(4), col: m.col | 0, occhi: m.occhi || "", acc: m.acc, nome: m.nome || "", ind: false }); }
  const AC = SP().ACCESSORI, base = g.pet && A[g.pet.specie] ? g.pet : out.length ? { specie: out[0].id, col: out[0].col, occhi: out[0].occhi } : { specie: "gatto", col: 0, occhi: "" };
  for (const k of sbl) if (k.startsWith("acc/") && AC[k.slice(4)]) { const id = k.slice(4), a = AC[id], ind = !!(g.pet && g.pet.acc && g.pet.acc[a.slot] && g.pet.acc[a.slot].id === id); out.push({ t: "acc", id, specie: base.specie, col: base.col | 0, occhi: base.occhi || "", acc: { [a.slot]: { id, col: ind ? g.pet.acc[a.slot].col : a.col } }, ind }); }
  return out;
}
function cellaOggetto(o, corpo) {
  if (o.t === "acc") {
    const a = SP().ACCESSORI[o.id];
    return `<button class="wd-item${o.ind ? " on" : ""}" data-act="apriAcc" data-id="${esc(o.id)}"><canvas class="tess-pet" data-specie="${esc(o.specie)}" data-col="${o.col | 0}" data-occhi="${esc(o.occhi || "")}"${accAttr(o)} aria-hidden="true"></canvas><b>${esc(a.nome)}</b>${o.ind ? '<span class="wd-tag">Indossato</span>' : `<span class="muted small">${SP().SLOT_ACC[a.slot]}</span>`}</button>`;
  }
  if (o.t === "pet") {
    const a = SP().ANIMALI[o.id];
    return `<button class="wd-item${o.ind ? " on" : ""}" data-act="apriAnimale" data-id="${esc(o.id)}"><canvas class="tess-pet" data-specie="${esc(o.id)}" data-col="${o.col | 0}" data-occhi="${esc(o.occhi || "")}"${accAttr(o)} aria-hidden="true"></canvas><b>${esc(o.nome || a.nome)}</b>${o.ind ? '<span class="wd-tag">Con te</span>' : `<span class="muted small">${o.nome ? esc(a.nome) : "Animale"}</span>`}</button>`;
  }
  const v = pezzoDi(o.sl, o.id), ok = SP().compatibile(v, corpo);
  return `<button class="wd-item${o.ind ? " on" : ""}${ok ? "" : " no"}" data-act="armItem" data-t="p" data-sl="${o.sl}" data-id="${esc(o.id)}" ${ok ? "" : "disabled"}><canvas class="tess-cv" data-sl="${o.sl}" data-id="${esc(o.id)}" data-col="${esc(o.col || "")}" aria-hidden="true"></canvas><b>${esc(v.nome)}</b>${o.ind ? '<span class="wd-tag">Indossato</span>' : `<span class="muted small">${ok ? SLOT_NOME[o.sl] : "Non adatto a questo corpo"}</span>`}</button>`;
}
function armadioFisico(eroe) {
  if (!eroe.pg || !window.OLW_SPRITE || !SP().catalogo()) return "";
  const og = oggettiArmadio(eroe), aperto = !!S.armadioAperto, corpo = eroe.pg.corpo === "male" ? "male" : "female";
  const ripiani = []; for (let i = 0; i < og.length; i += 3) ripiani.push(og.slice(i, i + 3));
  const dentro = og.length ? ripiani.map(r => `<div class="wd-shelf">${r.map(o => cellaOggetto(o, corpo)).join("")}</div>`).join("")
    : `<div class="wd-vuoto"><p class="muted small" style="margin:0">L'armadio è vuoto. Gli oggetti che compri nella Bottega finiscono qui.</p><button class="btn sm" data-act="vaiBottega">Vai alla Bottega</button></div>`;
  const porta = lato => `<button class="wd-door ${lato}" data-act="armadioPorte" aria-expanded="${aperto}" aria-label="${aperto ? "Chiudi" : "Apri"} l'armadio"></button>`;
  return `<section class="sec" id="armadio"><div class="sec-head"><h3>Armadio</h3><span class="muted small">${og.length} ${og.length === 1 ? "oggetto" : "oggetti"}</span></div>
    <div class="wardrobe${aperto ? " open" : ""}"><div class="wd-crown"></div>
      <div class="wd-body"><div class="wd-inside"${aperto ? "" : " inert"}>${dentro}</div>${porta("l")}${porta("r")}</div>
      <div class="wd-feet"><i></i><i></i></div></div>
    <p class="muted small" style="margin:6px 0 0">${aperto ? "Tocca un oggetto per indossarlo o toglierlo. Tocca le ante per chiudere." : "Tocca le ante per aprire l'armadio."}</p></section>`;
}
function armadioAnimali(eroe) {
  if (!eroe.pg || !window.OLW_SPRITE || !SP().catalogo()) return "";
  const og = oggettiAnimali(eroe), aperto = !!S.armadioAnimAperto;
  const ripiani = []; for (let i = 0; i < og.length; i += 3) ripiani.push(og.slice(i, i + 3));
  const dentro = og.length ? ripiani.map(r => `<div class="wd-shelf">${r.map(o => cellaOggetto(o, "female")).join("")}</div>`).join("")
    : `<div class="wd-vuoto"><p class="muted small" style="margin:0">Qui vivono i tuoi animali e i loro accessori. Quello che compri nella Bottega, reparti Animali e Per animali, finisce qui.</p><button class="btn sm" data-act="vaiBottega">Vai alla Bottega</button></div>`;
  const porta = lato => `<button class="wd-door ${lato}" data-act="armadioAnimPorte" aria-expanded="${aperto}" aria-label="${aperto ? "Chiudi" : "Apri"} l'armadio degli animali"></button>`;
  return `<section class="sec" id="armadioAnimali"><div class="sec-head"><h3>Armadio degli animali</h3><span class="muted small">${og.length} ${og.length === 1 ? "oggetto" : "oggetti"}</span></div>
    <div class="wardrobe mini${aperto ? " open" : ""}"><div class="wd-crown"></div>
      <div class="wd-body"><div class="wd-inside"${aperto ? "" : " inert"}>${dentro}</div>${porta("l")}${porta("r")}</div>
      <div class="wd-feet"><i></i><i></i></div></div>
    <p class="muted small" style="margin:6px 0 0">${aperto ? "Tocca un animale per vestirlo e dargli un nome, un accessorio per sceglierne il colore e metterlo o toglierlo a chi è con te." : "Tocca le ante per aprire l'armadio degli animali."}</p></section>`;
}
/* Mette o toglie un accessorio all'animale che è con te. */
async function azAccessorio(id, colore, azione = "toggle") {
  const g = S.giocatori[me], def = SP().ACCESSORI[id]; if (!g || !def) return false;
  if (!g.pet || !SP().ANIMALI[g.pet.specie]) { toast("Porta con te un animale per fargli indossare qualcosa"); return false; }
  const acc = { ...(g.pet.acc || {}) }, cur = acc[def.slot], mem = { ...(g.memoria || {}) }, mio = cur && cur.id === id, toglie = azione === "togli" || (azione === "toggle" && mio);
  if (toglie) delete acc[def.slot]; else acc[def.slot] = { id, col: colore || (mio && cur.col) || def.col };
  const pet = { ...g.pet, acc };
  mem["pet/" + pet.specie] = { col: pet.col | 0, occhi: pet.occhi || "", nome: pet.nome || "", acc };
  try { await db.doc("giocatori/" + me).update({ pet, memoria: mem }); toast(toglie ? def.nome + " tolto" : "Indossato: " + def.nome); return true; } catch (er) { errore(er); return false; }
}
/* La scheda di un accessorio: scegli il colore e mettilo o toglilo all'animale che è con te. */
function apriAccessorio(id) {
  const g = me && S.giocatori[me], def = window.OLW_SPRITE && SP().ACCESSORI[id]; if (!g || !def) return;
  const A = SP().ANIMALI, CA = SP().COLORI_ACC, portato = !!(g.pet && A[g.pet.specie]);
  const cur = portato && g.pet.acc && g.pet.acc[def.slot] && g.pet.acc[def.slot].id === id ? g.pet.acc[def.slot] : null;
  const base = portato ? g.pet : (() => { const k = (g.sbloccati || []).find(x => x.startsWith("pet/") && A[x.slice(4)]); const m = k ? (g.memoria || {})[k] || {} : {}; return { specie: k ? k.slice(4) : "gatto", col: m.col | 0, occhi: m.occhi || "" }; })();
  let col = cur ? cur.col : def.col;
  const sw = k => `<button type="button" class="sw${col === k ? " on" : ""}" data-accol="${k}" style="background:${CA[k][0]}" title="${k}" aria-label="${k}"></button>`;
  apriSheet(`<h2>${esc(def.nome)}</h2>
    <div class="ap-prev"><canvas id="acPrev" aria-label="Anteprima di ${esc(def.nome)}"></canvas></div>
    <div class="field"><span class="lab">Colore</span><div class="sws">${Object.keys(CA).map(sw).join("")}</div></div>
    ${portato ? "" : '<p class="muted small" style="margin:0">Per indossarlo porta prima con te un animale, dall\'armadio degli animali.</p>'}
    <div class="sheet-actions"><button class="btn prime" id="acMetti">${cur ? "Salva il colore" : "Metti"}</button>${cur ? '<button class="btn" id="acTogli">Togli</button>' : ""}<button class="btn ghost" data-close>Chiudi</button></div>`, sh => {
    let stop = null;
    const anteprima = () => { if (stop) stop(); stop = SP().animaPet(sh.querySelector("#acPrev"), { specie: base.specie, col: base.col | 0, occhi: base.occhi || "", acc: { [def.slot]: { id, col } } }, { riga: 0, scala: 5, fps: 4 }); };
    anteprima();
    sh.addEventListener("click", e => { const c = e.target.closest("[data-accol]"); if (!c) return; col = c.dataset.accol; sh.querySelectorAll("[data-accol]").forEach(b => b.classList.toggle("on", b.dataset.accol === col)); anteprima(); });
    sh.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { if (stop) stop(); }));
    sh.querySelector("#acMetti").onclick = () => azAccessorio(id, col, "metti").then(ok => { if (ok) { if (stop) stop(); chiudiSheet(); } });
    const t = sh.querySelector("#acTogli"); if (t) t.onclick = () => azAccessorio(id, null, "togli").then(ok => { if (ok) { if (stop) stop(); chiudiSheet(); } });
  });
}
/* Disegna le anteprime dei pezzi e gli animali (armadio e bottega). */
function disegnaOggetti(radice) {
  const g = me && S.giocatori[me]; if (!g || !g.pg || !window.OLW_SPRITE || !SP().catalogo()) return;
  const corpo = g.pg.corpo === "male" ? "male" : "female";
  radice.querySelectorAll("canvas.tess-cv").forEach(c => SP().pezzoSolo(c, corpo, c.dataset.sl, { id: c.dataset.id, col: c.dataset.col || null }, 96).catch(() => {}));
  radice.querySelectorAll("canvas.tess-pet").forEach(c => SP().animaPet(c, petDa(c), { riga: 0, scala: 2, fps: 4 }));
}
/* Indossa o toglie un oggetto: quello che si toglie torna nell'armadio col suo colore. */
async function azArmadio(t, sl, pid) {
  const g = S.giocatori[me]; if (!g || !g.pg) return;
  const pg = g.pg, sbl = g.sbloccati || [], memoria = g.memoria || {};
  const nuovo = { ...pg }, sbloccati = [...sbl], mem = { ...memoria };
  const segna = chiave => { if (!sbloccati.includes(chiave)) sbloccati.push(chiave); };
  try {
    if (pg[sl] && pg[sl].id === pid) {
      const x = nuovo[sl]; segna(sl + "/" + x.id); mem[sl + "/" + x.id] = x.col || null; nuovo[sl] = null;
      await db.doc("giocatori/" + me).update({ pg: nuovo, sbloccati, memoria: mem }); toast("Nell'armadio");
    } else {
      const prima = nuovo[sl]; if (prima && prima.id) { segna(sl + "/" + prima.id); mem[sl + "/" + prima.id] = prima.col || null; }
      const v = pezzoDi(sl, pid), vecchio = mem[sl + "/" + pid];
      nuovo[sl] = { id: pid, col: vecchio && (v.varianti ? v.varianti.includes(vecchio) : true) ? vecchio : (v.varianti ? v.varianti[0] : (KIT[pg.classe] && KIT[pg.classe][sl] && KIT[pg.classe][sl].id === pid ? KIT[pg.classe][sl].col : null)) };
      await db.doc("giocatori/" + me).update({ pg: nuovo, sbloccati, memoria: mem }); toast("Indossato: " + v.nome);
    }
  } catch (er) { errore(er); }
}

/* Salva colore, occhi e nome di un animale (e li ricorda per quando torna nell'armadio); porta: true = con te, false = a casa, null = com'era. */
async function salvaAnimale(pid, imp, porta) {
  const g = S.giocatori[me]; if (!g) return;
  const sbloccati = [...(g.sbloccati || [])], mem = { ...(g.memoria || {}) };
  const segna = k => { if (!sbloccati.includes(k)) sbloccati.push(k); };
  const acc = {}; for (const sl of Object.keys(SP().SLOT_ACC)) if (imp.acc && imp.acc[sl]) acc[sl] = imp.acc[sl];
  const dati = { specie: pid, col: imp.col | 0, occhi: imp.occhi || "", nome: (imp.nome || "").trim().slice(0, 20), acc };
  const portato = !!(g.pet && g.pet.specie === pid), vuole = porta == null ? portato : porta;
  segna("pet/" + pid); mem["pet/" + pid] = { col: dati.col, occhi: dati.occhi, nome: dati.nome, acc };
  const upd = { sbloccati, memoria: mem };
  if (vuole) {
    if (g.pet && !portato) { segna("pet/" + g.pet.specie); mem["pet/" + g.pet.specie] = { col: g.pet.col | 0, occhi: g.pet.occhi || "", nome: g.pet.nome || "", acc: g.pet.acc || {} }; }
    upd.pet = dati;
  } else if (portato) upd.pet = null;
  await db.doc("giocatori/" + me).update(upd);
}
/* La scheda dell'animale, dall'armadio: colore del pelo, occhi, nome. */
function apriAnimale(pid) {
  const g = me && S.giocatori[me], A = window.OLW_SPRITE && SP().ANIMALI[pid]; if (!g || !A) return;
  const portato = !!(g.pet && g.pet.specie === pid), m = (g.memoria || {})["pet/" + pid] || {};
  const D = portato ? { col: g.pet.col | 0, occhi: g.pet.occhi || "", nome: g.pet.nome || "", acc: { ...(g.pet.acc || {}) } } : { col: m.col | 0, occhi: m.occhi || "", nome: m.nome || "", acc: { ...(m.acc || {}) } };
  const OC = SP().OCCHI_PET || {}, lab = pid === "corvo" ? "Colore delle piume" : pid === "pipistrello" ? "Colore" : "Colore del pelo";
  const sw = (att, v, hex, on, tit) => `<button type="button" class="sw${on ? " on" : ""}" ${att}="${esc(v)}" style="background:${hex}" title="${esc(tit)}" aria-label="${esc(tit)}"></button>`;
  const corpo = () => `<h2>${esc(A.nome)}</h2>
    <div class="ap-prev"><canvas id="apPrev" aria-label="Anteprima di ${esc(A.nome)}"></canvas></div>
    <div class="field"><span class="lab">${lab}</span><div class="sws">${A.colori.map((c, i) => sw("data-apcol", i, A.hex[c], D.col === i, c)).join("")}</div></div>
    ${A.occhi ? `<div class="field"><span class="lab">Colore degli occhi</span><div class="sws">${sw("data-apocc", "", "linear-gradient(135deg,#f2f0ee 50%,#2b2b33 50%)", !D.occhi, "Originali")}${Object.entries(OC).map(([k, t]) => sw("data-apocc", k, t[0], D.occhi === k, k)).join("")}</div></div>` : ""}
    ${Object.keys(SP().SLOT_ACC).map(sl => `<div class="field" data-slotacc="${sl}"></div>`).join("")}
    <div class="field"><label for="apNome">Nome</label><input type="text" id="apNome" maxlength="20" value="${esc(D.nome)}" placeholder="${esc(A.nome)}"></div>
    <div class="sheet-actions"><button class="btn prime" id="apSalva">Salva</button><button class="btn" id="apPorta">${portato ? "Lascia a casa" : "Porta con me"}</button><button class="btn ghost" data-close>Chiudi</button></div>`;
  apriSheet(corpo(), sh => {
    let stop = null;
    const anteprima = () => { if (stop) stop(); stop = SP().animaPet(sh.querySelector("#apPrev"), { specie: pid, col: D.col, occhi: D.occhi, acc: D.acc }, { riga: 0, scala: 5, fps: 4 }); };
    const evidenzia = () => {
      sh.querySelectorAll("[data-apcol]").forEach(b => b.classList.toggle("on", +b.dataset.apcol === D.col));
      sh.querySelectorAll("[data-apocc]").forEach(b => b.classList.toggle("on", b.dataset.apocc === D.occhi));
    };
    const AC = SP().ACCESSORI, CA = SP().COLORI_ACC, SA = SP().SLOT_ACC;
    const pannelloAcc = () => sh.querySelectorAll("[data-slotacc]").forEach(f => {
      const sl = f.dataset.slotacc, cur = D.acc[sl], ids = Object.keys(AC).filter(k => AC[k].slot === sl && haAcc(S.giocatori[me], k));
      f.innerHTML = `<span class="lab">${SA[sl]}</span><div class="opts"><button type="button" class="opt${cur ? "" : " on"}" data-apacc="${sl}:">Nessuno</button>${ids.map(k => `<button type="button" class="opt${cur && cur.id === k ? " on" : ""}" data-apacc="${sl}:${k}">${esc(AC[k].nome)}</button>`).join("")}</div>${ids.length ? "" : '<p class="muted small" style="margin:4px 0 0">Non ne hai ancora: li trovi nella Bottega, reparto Per animali.</p>'}${cur ? `<div class="sws" style="margin-top:6px">${Object.entries(CA).map(([k, t]) => sw("data-apaccol", sl + ":" + k, t[0], cur.col === k, k)).join("")}</div>` : ""}`;
    });
    pannelloAcc(); anteprima();
    sh.addEventListener("click", e => {
      const aa = e.target.closest("[data-apacc]"), ac = e.target.closest("[data-apaccol]");
      if (aa) { const [sl, id] = aa.dataset.apacc.split(":");
        if (id) D.acc[sl] = { id, col: (D.acc[sl] && D.acc[sl].col) || AC[id].col }; else delete D.acc[sl]; pannelloAcc(); anteprima(); return; }
      if (ac) { const [sl, col] = ac.dataset.apaccol.split(":"); D.acc[sl] = { ...D.acc[sl], col }; pannelloAcc(); anteprima(); return; }
      const c = e.target.closest("[data-apcol]"), o = e.target.closest("[data-apocc]");
      if (c) { D.col = +c.dataset.apcol; evidenzia(); anteprima(); }
      else if (o) { D.occhi = o.dataset.apocc; evidenzia(); anteprima(); }
    });
    sh.addEventListener("input", e => { if (e.target.id === "apNome") D.nome = e.target.value; });
    const chiudi = () => { if (stop) stop(); chiudiSheet(); };
    sh.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { if (stop) stop(); }));
    const fai = (porta, msg) => salvaAnimale(pid, D, porta).then(() => { chiudi(); toast(msg); }, errore);
    sh.querySelector("#apSalva").onclick = () => fai(null, "Animale aggiornato");
    sh.querySelector("#apPorta").onclick = () => fai(!portato, portato ? "L'animale resta a casa" : (D.nome.trim() || A.nome) + " è con te");
  });
}

function vEroe(now) {
  if (!me || !S.giocatori[me]) return `<div class="notice fr-stone"><h2>Chi sta giocando?</h2><p class="muted small">Scegli il tuo eroe o creane uno nuovo.</p><button class="btn prime" data-act="chi">Scegli l'eroe</button></div>`;
  const eroe = S.giocatori[me];
  const xp = xpDi(me), L = livelloDa(xp);
  const pct = Math.min(100, (xp - L.soglia) / (L.prossima - L.soglia) * 100);
  const da30 = now - 30 * DAY, ids = Object.keys(S.giocatori);
  const perG = punteggi(da30, now + 1), perS = {};
  let minSett = 0;
  for (const c of S.comp) {
    if (c.annullato) continue;
    if (c.ts >= da30) perS[c.stanza || "Altro"] = (perS[c.stanza || "Altro"] || 0) + (c.punti || 0);
    if (c.ts >= now - 7 * DAY && (c.giocatori || []).includes(me)) minSett += c.minuti || 0;
  }
  const maxG = Math.max(1, ...Object.values(perG)), sArr = Object.entries(perS).sort((a, b) => b[1] - a[1]), maxS = Math.max(1, ...sArr.map(x => x[1]));
  const storia = S.comp.slice(0, 25);
  return `
  <section class="hero-card fr-stone">
    ${avatar(eroe)}
    ${eroe.pet && !eroe.pg && window.OLW_SPRITE && OLW_SPRITE.ANIMALI[eroe.pet.specie] ? `<canvas class="pet-cv" data-specie="${eroe.pet.specie}" data-col="${eroe.pet.col | 0}" data-occhi="${esc(eroe.pet.occhi || "")}"${accAttr(eroe.pet)} aria-label="${esc(eroe.pet.nome || OLW_SPRITE.ANIMALI[eroe.pet.specie].nome)}"></canvas>` : ""}
    <div class="stack">
      <span class="hn">${esc(eroe.nome)}</span>
      <span class="muted small">${esc(CLASSI[eroe.classe] || "Avventuriero")} · livello ${L.lv}</span>
      <span class="bar"><i style="width:${pct}%"></i></span>
      <span class="muted small num">${fmt(xp)} / ${fmt(L.prossima)} XP · ${fmt(moneteDi(me))} monete</span>
    </div>
  </section>
  ${vetrina(eroe)}
  ${armadioFisico(eroe)}
  ${armadioAnimali(eroe)}
  ${museo(me)}
  <div class="kv"><span class="muted">Sbloccato al livello ${L.lv}</span><span>${esc(L.sblocco)}</span></div>
  <div class="kv"><span class="muted">Minuti di pulizia negli ultimi 7 giorni</span><span class="num">${fmt(minSett)}</span></div>
  <div class="row-actions"><button class="btn sm" data-act="profilo">Modifica eroe</button><button class="btn sm ghost" data-act="chi">Cambia eroe</button></div>
  ${eroe.pg ? "" : `<div class="notice fr-stone small"><b>Crea il tuo personaggio.</b> Scegli classe, aspetto e colori: lo vedranno anche nella barra in alto.<br><button class="btn prime sm" data-act="profilo">Crea il personaggio</button></div>`}
  <p class="muted small" style="margin:0">I pezzi speciali e gli animali si comprano con le monete nella Bottega, nella scheda Premi. <button class="btn sm ghost" data-act="vaiBottega">Vai alla Bottega</button></p>
  <section class="sec"><h3>Punti negli ultimi 30 giorni</h3>
    <div class="bars fr-stone">${ids.map(id => `<div class="brow"><span>${esc(nome(id))}</span><span class="bar"><i style="width:${(perG[id] || 0) / maxG * 100}%"></i></span><span class="num">${fmt(perG[id] || 0)}</span></div>`).join("")}</div>
  </section>
  <section class="sec"><h3>Punti per stanza, ultimi 30 giorni</h3>
    <div class="bars compact fr-stone">${sArr.length ? sArr.map(([r, v]) => `<div class="brow"><span>${esc(nomeStanza(r))}</span><span class="bar"><i style="width:${v / maxS * 100}%;background:var(--arcane)"></i></span><span class="num">${fmt(v)}</span></div>`).join("") : '<span class="muted small">Ancora nessuna missione completata.</span>'}</div>
  </section>
  <section class="sec"><h3>Cronologia</h3>${cronologia(now)}</section>`;
}

/* La cronologia è raggruppata per giorno: ogni giorno è una riga con il totale, da aprire per vedere (e annullare) le singole faccende. */
function cronologia(now) {
  const giorni = new Map();
  for (const c of S.comp) { const k = oggiKey(c.ts); if (!giorni.has(k)) giorni.set(k, []); giorni.get(k).push(c); }
  const chiavi = [...giorni.keys()].sort().reverse(), oggi = oggiKey(now), ieri = oggiKey(now - DAY), N = S.cronN || 7;
  if (!chiavi.length) return `<div class="panel fr-stone"><p class="muted small">Le missioni completate compaiono qui, giorno per giorno. Un completamento si può annullare entro 24 ore.</p></div>`;
  const etichetta = (k, ts) => k === oggi ? "Oggi" : k === ieri ? "Ieri" : new Date(ts).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" });
  const ora = ts => new Date(ts).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
  const gruppi = chiavi.slice(0, N).map(k => {
    const l = giorni.get(k).sort((a, b) => b.ts - a.ts), valide = l.filter(c => !c.annullato);
    const punti = valide.reduce((a, c) => a + (c.punti || 0) * Math.max(1, (c.giocatori || []).length), 0), annul = l.length - valide.length;
    const aperto = S.cron && S.cron[k] != null ? S.cron[k] : k === oggi;
    const righe = l.map(c => {
      const puoi = !c.annullato && now - c.ts < DAY;
      return `<div class="hist${c.annullato ? " undone" : ""}"><span style="min-width:0"><b>${esc(c.nome)}</b><br><span class="muted small">${esc((c.giocatori || []).map(nome).join(" e "))} · ${ora(c.ts)}${c.extra ? " · extra" : ""}</span></span>
        <span class="row-actions" style="flex:none;align-items:center"><span class="pts num">${c.punti}</span>${puoi ? `<button class="btn sm ghost" data-act="annulla" data-id="${c.id}">Annulla</button>` : ""}</span></div>`;
    }).join("");
    return `<div class="giorno${aperto ? " open" : ""}"><button class="day-h" data-act="giorno" data-k="${k}" aria-expanded="${aperto}"><span class="dn">${esc(etichetta(k, l[0].ts))}</span><span class="muted small">${valide.length} ${valide.length === 1 ? "faccenda" : "faccende"} · <span class="num">${fmt(punti)}</span> punti${annul ? ` · ${annul} ${annul === 1 ? "annullata" : "annullate"}` : ""}</span><i class="chev" aria-hidden="true"></i></button>${aperto ? `<div class="day-b">${righe}</div>` : ""}</div>`;
  }).join("");
  return `<div class="panel fr-stone cron">${gruppi}${chiavi.length > N ? `<button class="btn sm ghost" data-act="piugiorni">Mostra altri giorni (${chiavi.length - N})</button>` : ""}<p class="muted small" style="margin:8px 0 0">Un completamento si può annullare entro 24 ore.</p></div>`;
}

/* ---------- Bottega ---------- */
/* Reparti: [chiave, nome, slot, gruppo]. Con un gruppo il reparto mostra solo i pezzi di quel gruppo (in qualsiasi slot);
   senza gruppo mostra i pezzi a pagamento degli slot elencati che non appartengono a un gruppo. */
const TUTTI_SLOT = ["capelli", "busto", "gambe", "scarpe", "mantello", "cappello", "accessorio", "collo", "vita", "braccia", "schiena"];
const REPARTI = [["abiti", "Abiti", ["mantello", "cappello"]], ["speciali", "Abiti speciali", TUTTI_SLOT, "abito"], ["armature", "Armature", TUTTI_SLOT, "armatura"],
  ["acconciature", "Acconciature", ["capelli"], "acconciatura"], ["gioielli", "Gioielli", TUTTI_SLOT, "gioiello"], ["accessori", "Accessori", ["accessorio", "collo", "vita", "braccia", "schiena", "barba"]],
  ["fantasia", "Fantasia", ["orecchie", "corna", "coda", "ali"]], ["armi", "Armi e scudi", ["arma", "scudo"]], ["arredi", "Arredi", []], ["animali", "Animali", []], ["accanimali", "Per animali", []], ["bonus", "Bonus", []]];
/* ---------- Arredi ----------
   Reliquie, oggetti di casa e hobby, strumenti (a terra) e dipinti o arazzi (a parete). Catalogo in assets/arredi/arredi.json.
   Ogni eroe compra i suoi (sbloccati "arredo/<id>") e li mette nelle stanze: 3 posti a terra e fino a 2 a parete,
   in config/casa.arredi[nomeStanza][posto] = { id, da }. Ogni oggetto sta in un solo posto. La casa è di tutti e due:
   chiunque sposta o toglie qualsiasi oggetto, e si possono sistemare anche quelli dell'altro eroe. */
const SLOT_ARREDI = {"bagno":{"t":[[260,560,0.55],[480,520,0.55],[370,610,0.55]],"p":[[212,215,"l",0.5],[508,152,"r",0.35]]},"camera":{"t":[[230,560,0.55],[520,520,0.55],[380,610,0.55]],"p":[[205,205,"l",0.5],[386,100,"r",0.26]]},"cucina":{"t":[[230,570,0.45],[510,520,0.45],[400,635,0.4]],"p":[[100,185,"l",0.28],[485,144,"r",0.39]]},"soggiorno":{"t":[[460,490,0.4],[530,540,0.4],[450,600,0.4]],"p":[[80,202,"l",0.3],[600,170,"r",0.23]]},"ingresso":{"t":[[230,540,0.55],[490,525,0.55],[370,610,0.55]],"p":[[293,104,"l",0.34],[640,198,"r",0.28]]},"sgabuzzino":{"t":[[230,500,0.5],[500,540,0.5],[360,500,0.5]],"p":[[65,225,"l",0.38],[460,185,"r",0.32]]},"corridoio":{"t":[[260,585,0.55],[470,560,0.55],[370,630,0.55]],"p":[[58,302,"l",0.35],[264,262,"l",0.2],[340,215,"l",0.18],[626,200,"r",0.31],[385,175,"r",0.28]]},"balcone":{"t":[[330,470,0.45],[510,520,0.45],[420,500,0.45]],"p":[[465,135,"r",0.25]]},"cantina":{"t":[[300,590,0.5],[500,570,0.5],[400,630,0.5]],"p":[[56,259,"l",0.25],[610,219,"r",0.42]]},"cucina_soggiorno":{"t":[[480,530,0.35],[548,545,0.35],[430,610,0.35]],"p":[[300,225,"l",0.22],[445,225,"r",0.22]]},"giardino":{"t":[[330,520,0.45],[440,560,0.45],[360,625,0.45]],"p":[[512,255,"r",0.3]]},"lavanderia":{"t":[[300,615,0.45],[490,585,0.45],[400,640,0.45]],"p":[[258,262,"l",0.19],[560,264,"r",0.18]]},"studio":{"t":[[380,610,0.4],[460,585,0.4],[560,555,0.4]],"p":[[60,320,"l",0.2],[655,320,"r",0.2]]}};
/* Posti del Palazzo calcolati da tools/arredi/slot_auto.py misurando pareti e pavimento di ogni interno. Quelli del castello (tutte le 13 stanze) sono scelti a mano in SLOT_ARREDI, guardando dove c'è pavimento libero e che non coprano mobili, candele o porte già disegnati. */
const SLOT_AUTO = { reggia: {"bagno":{"t":[[400,500,0.5],[520,580,0.5],[380,620,0.5]],"p":[[202,210,"l",0.3],[200,316,"l",0.18]],"piano":{"x0":272,"x1":446,"y":522,"s":2.86}},"balcone":{"t":[[300,560,0.5],[520,540,0.5],[410,620,0.5]],"p":[[205,285,"l",0.25]],"piano":{"x0":251,"x1":467,"y":477,"s":2.66}},"camera":{"t":[[205,570,0.419],[580,515,0.419],[420,600,0.419]],"p":[[495,300,"r",0.23],[550,300,"r",0.23]],"piano":{"x0":248,"x1":472,"y":513,"s":1.67}},"cantina":{"t":[[250,570,0.377],[360,490,0.377],[480,555,0.377]],"p":[[185,258,"l",0.22],[554,285,"r",0.25]],"piano":{"x0":248,"x1":473,"y":493,"s":1.56}},"corridoio":{"t":[[130,525,0.711],[540,540,0.711],[390,615,0.711]],"p":[[90,255,"l",0.23],[272,168,"l",0.23],[185,205,"l",0.25],[435,130,"r",0.22],[360,120,"l",0.25]],"piano":{"x0":245,"x1":467,"y":520,"s":2.85}},"cucina":{"t":[[300,540,0.45],[430,585,0.45],[330,645,0.45]],"p":[[137,230,"l",0.22],[437,225,"r",0.25]],"piano":{"x0":280,"x1":439,"y":534,"s":2.86}},"cucina_soggiorno":{"t":[[240,600,0.45],[550,520,0.45],[380,620,0.45]],"p":[[290,245,"l",0.23],[493,205,"r",0.33]],"piano":{"x0":254,"x1":465,"y":502,"s":2.82}},"giardino":{"t":[[300,580,0.379],[470,560,0.379],[400,495,0.379]],"p":[[545,285,"r",0.25]],"piano":{"x0":247,"x1":472,"y":493,"s":1.56}},"ingresso":{"t":[[215,590,0.601],[560,490,0.601],[400,590,0.601]],"p":[[100,235,"l",0.25],[459,175,"r",0.2]],"piano":{"x0":254,"x1":464,"y":485,"s":2.4}},"lavanderia":{"t":[[270,520,0.45],[370,480,0.45],[340,625,0.45]],"p":[[135,200,"l",0.24],[545,215,"r",0.22]],"piano":{"x0":252,"x1":465,"y":479,"s":2.3}},"sgabuzzino":{"t":[[290,540,0.45],[480,560,0.45],[370,630,0.45]],"p":[[147,205,"l",0.16],[546,180,"r",0.2]],"piano":{"x0":257,"x1":468,"y":485,"s":2.44}},"soggiorno":{"t":[[200,560,0.4],[300,590,0.4],[520,580,0.4]],"p":[[665,290,"r",0.22],[615,290,"r",0.22]],"piano":{"x0":247,"x1":472,"y":491,"s":2.08}},"studio":{"t":[[270,585,0.372],[400,615,0.372],[490,560,0.372]],"p":[[125,303,"l",0.2],[540,305,"r",0.22]],"piano":{"x0":247,"x1":472,"y":494,"s":1.56}},"terrazzo":{"t":[[200,500,0.5],[520,520,0.5],[440,590,0.4]],"p":[[670,250,"r",0.15]],"piano":{"x0":255,"x1":466,"y":499,"s":2.79}}}};
const SCALA_ARREDO = { terra: 0.65, parete: 0.55 }, ROOM_W = 720;
const TIPO_ARREDO = { reliquia: "Reliquia", casa: "Casa e hobby", strumento: "Strumento", dipinto: "Dipinto", arazzo: "Arazzo" };
let caricaArredi = null;
const arrediCat = () => { if (!caricaArredi) caricaArredi = fetch("assets/arredi/arredi.json").then(r => r.json()).then(j => { S.arrediCat = j; render(); }).catch(e => { console.warn("arredi", e); caricaArredi = null; }); return S.arrediCat || []; };
const arredo = id => arrediCat().find(a => a.id === id);
const imgArredo = (a, cls = "") => `<img class="arr-img ${cls}" src="assets/arredi/${a.id}.png" alt="${esc(a.nome)}" width="${a.w}" height="${a.h}" loading="lazy" decoding="async">`;
const posseduti = id => ((S.giocatori[id] || {}).sbloccati || []).filter(k => k.startsWith("arredo/")).map(k => k.slice(7));
/* Tutti gli oggetti della casa: [{ a, di }] con il proprietario. */
const arrediDiCasa = () => Object.keys(S.giocatori).flatMap(g => posseduti(g).map(id => ({ a: arredo(id), di: g }))).filter(x => x.a);
/* Le stanze della dimora che hanno posti per gli arredi. */
const stanzeArredabili = () => Object.keys(pianta()).filter(r => postiStanza(r));
const arrediCasa = () => (S.config && S.config.arredi) || {};
/* Dove si trova un oggetto: { stanza, posto } oppure null. */
function doveArredo(id) { const A = arrediCasa(); for (const r in A) for (const k in A[r]) if (A[r][k] && A[r][k].id === id) return { stanza: r, posto: k }; return null; }
const postiStanza = r => { const dim = SKIN[dimoraMia()] ? dimoraMia() : "castello", sk = SKIN[dim], f = sk.file[tipoConImmagine(sk, tipoStanza(r))]; if (!f) return null;
  const A = SLOT_AUTO[dim] || {}; return (dim === "castello" && SLOT_ARREDI[f]) || A[f] || SLOT_ARREDI[f] || SLOT_ARREDI.soggiorno; };
/* Gli arredi disegnati dentro la scena della stanza (stesse coordinate dei personaggi, 720 px di larghezza). */
function arrediScena(r, h) {
  const sl = postiStanza(r), A = arrediCasa()[r] || {}; if (!sl) return "";
  const pc = (v, t) => (v / t * 100).toFixed(3) + "%";
  return Object.entries(A).map(([k, v]) => {
    const a = v && arredo(v.id); if (!a) return "";
    const terra = k[0] === "t", pos = terra ? sl.t[+k.slice(1)] : sl.p[+k.slice(1)]; if (!pos) return "";
    const sc = (terra ? (typeof pos[2] === "number" && pos[2]) : pos[3]) || SCALA_ARREDO[terra ? "terra" : "parete"], w = a.w * sc, hh = a.h * sc;
    const left = terra ? pos[0] - w / 2 : pos[0] - w / 2, top = terra ? pos[1] - hh : pos[1] - hh / 2;
    return `<img class="arr-scena${!terra && pos[2] === "r" ? " spec" : ""}" src="assets/arredi/${a.id}.png" alt="" aria-hidden="true" style="left:${pc(left, ROOM_W)};top:${pc(top, h)};width:${pc(w, ROOM_W)};z-index:${terra ? Math.round(pos[1]) : 1}">`;
  }).join("");
}
function compraArredo(id) {
  const a = arredo(id); if (!a) return; const m = moneteDi(me);
  if (m < a.prezzo) { toast(`Ti servono ${fmt(a.prezzo)} monete: ne hai ${fmt(m)}`); return; }
  conferma("Comprare questo oggetto?", `${esc(a.nome)} costa ${fmt(a.prezzo)} monete. Te ne restano ${fmt(m - a.prezzo)}. Lo trovi nella teca e lo puoi mettere in una stanza.`, "Compra", async () => {
    await db.collection("riscatti").add({ nome: "Arredo: " + a.nome, costo: a.prezzo, giocatore: me, ts: Date.now(), consegnato: true, negozio: true });
    const sb = [...(S.giocatori[me].sbloccati || [])]; if (!sb.includes("arredo/" + id)) sb.push("arredo/" + id);
    await db.doc("giocatori/" + me).update({ sbloccati: sb });
    setTimeout(() => conferma(`${esc(a.nome)} è tuo!`, "Lo trovi nella teca, nella scheda Eroe. Vuoi metterlo subito in una stanza?", "Mettilo in una stanza", async () => { setTimeout(() => sistemaOggetto(id), 30); }), 60);
  });
}
async function mettiArredo(r, posto, id) {
  const A = JSON.parse(JSON.stringify(arrediCasa())), d = doveArredo(id);
  if (d) delete A[d.stanza][d.posto];
  if (id) { A[r] = A[r] || {}; A[r][posto] = { id, da: me }; } else if (A[r]) delete A[r][posto];
  await db.doc("config/casa").update({ arredi: A });
}
/* Sheet "Arreda la stanza": i posti liberi o occupati, e cosa ci puoi mettere. */
function apriArreda(r) {
  const sl = postiStanza(r); if (!sl) return;
  const A = arrediCasa()[r] || {};
  const nomePosto = k => k[0] === "t" ? `A terra ${+k.slice(1) + 1}` : nomeParete(sl, +k.slice(1));
  const posti = [...sl.t.map((_, i) => "t" + i), ...sl.p.map((_, i) => "p" + i)];
  apriSheet(`<h2>Arreda: ${esc(nomeStanza(r))}</h2>
    <p class="muted small" style="margin:0">Tre posti a terra per mobili, reliquie e strumenti${sl.p.length ? `, ${sl.p.length === 1 ? "uno" : sl.p.length} a parete per dipinti e arazzi` : ""}. La casa è di tutti e due: potete mettere, spostare e togliere qualsiasi oggetto.</p>
    <div class="list">${posti.map(k => { const v = A[k], a = v && arredo(v.id), mio = v && v.da === me;
      return `<div class="arr-posto fr-stone"><span class="arr-th">${a ? imgArredo(a) : '<span class="arr-vuoto">vuoto</span>'}</span><span class="stack" style="flex:1;min-width:0"><b>${nomePosto(k)}</b><span class="muted small">${a ? esc(a.nome) + (mio ? "" : " · messo da " + esc(nome(v.da))) : "Libero"}</span></span>
        <button class="btn sm" data-posto="${k}">${a ? "Cambia" : "Metti"}</button>${a ? `<button class="btn sm ghost" data-togli="${k}">Togli</button>` : ""}</div>`; }).join("")}</div>
    ${arrediDiCasa().length ? "" : '<p class="muted small" style="margin:0">Non avete ancora oggetti: si comprano in Bottega, reparto Arredi.</p>'}
    <div class="sheet-actions"><button class="btn ghost" data-act="vaiArredi">Vai in Bottega</button><button class="btn ghost" data-close>Chiudi</button></div>`, sh => {
    sh.querySelectorAll("[data-togli]").forEach(b => b.onclick = () => mettiArredo(r, b.dataset.togli, null).then(() => apriArreda(r), errore));
    sh.querySelectorAll("[data-posto]").forEach(b => b.onclick = () => scegliArredo(r, b.dataset.posto));
  });
}
function scegliArredo(r, posto) {
  const terra = posto[0] === "t", adatti = arrediDiCasa().filter(x => (x.a.posto === "terra") === terra).sort((x, y) => (x.di === me ? 0 : 1) - (y.di === me ? 0 : 1));
  apriSheet(`<h2>${terra ? "Cosa metti a terra?" : "Cosa appendi?"}</h2>
    ${adatti.length ? `<div class="teca-griglia">${adatti.map(({ a, di }) => { const d = doveArredo(a.id); return `<button class="teca-ogg" data-id="${a.id}">${imgArredo(a)}<b>${esc(a.nome)}</b><span class="muted small">${di === me ? "" : "di " + esc(nome(di)) + " · "}${d ? (d.stanza === r && d.posto === posto ? "è già qui" : "ora in " + esc(nomeStanza(d.stanza))) : "nella teca"}</span></button>`; }).join("")}</div>`
      : `<p class="muted small">Non avete ${terra ? "oggetti da terra" : "dipinti o arazzi"}. Si comprano in Bottega, reparto Arredi.</p>`}
    <div class="sheet-actions"><button class="btn ghost" id="aBack">Indietro</button></div>`, sh => {
    sh.querySelector("#aBack").onclick = () => apriArreda(r);
    sh.querySelectorAll("[data-id]").forEach(b => b.onclick = () => mettiArredo(r, posto, b.dataset.id).then(() => { toast("Sistemato in " + nomeStanza(r)); apriArreda(r); }, errore));
  });
}
/* "Parete sinistra", oppure "Parete sinistra 2" quando su quella parete ci sono più posti. */
const nomeParete = (sl, i) => { const lato = sl.p[i][2], stessi = sl.p.filter(q => q[2] === lato), n = sl.p.slice(0, i + 1).filter(q => q[2] === lato).length; return (lato === "l" ? "Parete sinistra" : "Parete destra") + (stessi.length > 1 ? " " + n : ""); };
/* Sistemare un oggetto partendo dall'oggetto (teca o Bottega): prima la stanza, poi il posto. */
function sistemaOggetto(id) {
  const a = arredo(id); if (!a) return;
  const terra = a.posto === "terra", d = doveArredo(id);
  const stanze = stanzeArredabili().map(r => { const sl = postiStanza(r), A = arrediCasa()[r] || {}, chiavi = terra ? sl.t.map((_, i) => "t" + i) : sl.p.map((_, i) => "p" + i); return { r, chiavi, liberi: chiavi.filter(k => !A[k]).length }; }).filter(x => x.chiavi.length);
  apriSheet(`<h2>Dove metti ${esc(a.nome)}?</h2>
    <p class="muted small" style="margin:0">${terra ? "Va a terra" : "Va appeso a una parete"}${d ? `. Ora è in ${esc(nomeStanza(d.stanza))}: se lo metti altrove si sposta.` : "."}</p>
    <div class="list">${stanze.map(x => `<button class="arr-posto fr-stone" data-r="${esc(x.r)}"><span class="stack" style="flex:1;min-width:0;text-align:left"><b>${esc(nomeStanza(x.r))}</b><span class="muted small">${x.liberi ? (x.liberi === 1 ? "1 posto libero" : x.liberi + " posti liberi") : "tutti occupati: puoi sostituire"}</span></span></button>`).join("") || '<p class="muted small">Nessuna stanza ha posti per questo oggetto.</p>'}</div>
    <div class="sheet-actions">${d ? '<button class="btn ghost" id="aTogli">Rimetti nella teca</button>' : ""}<button class="btn ghost" data-close>Chiudi</button></div>`, sh => {
    const t = sh.querySelector("#aTogli"); if (t) t.onclick = () => mettiArredo(d.stanza, d.posto, null).then(() => { chiudiSheet(); toast(a.nome + " è tornato nella teca"); }, errore);
    sh.querySelectorAll("[data-r]").forEach(b => b.onclick = () => scegliPosto(id, b.dataset.r));
  });
}
function scegliPosto(id, r) {
  const a = arredo(id), sl = postiStanza(r), A = arrediCasa()[r] || {}, terra = a.posto === "terra";
  const chiavi = terra ? sl.t.map((_, i) => "t" + i) : sl.p.map((_, i) => "p" + i);
  const nomePosto = k => k[0] === "t" ? `A terra ${+k.slice(1) + 1}` : nomeParete(sl, +k.slice(1));
  apriSheet(`<h2>${esc(nomeStanza(r))}: quale posto?</h2>
    <div class="list">${chiavi.map(k => { const v = A[k], o = v && arredo(v.id); return `<button class="arr-posto fr-stone" data-k="${k}"><span class="arr-th">${o ? imgArredo(o) : '<span class="arr-vuoto">vuoto</span>'}</span><span class="stack" style="flex:1;min-width:0;text-align:left"><b>${nomePosto(k)}</b><span class="muted small">${o ? (o.id === id ? "è già qui" : "sostituisce " + esc(o.nome)) : "Libero"}</span></span></button>`; }).join("")}</div>
    <div class="sheet-actions"><button class="btn ghost" id="aBack">Indietro</button></div>`, sh => {
    sh.querySelector("#aBack").onclick = () => sistemaOggetto(id);
    sh.querySelectorAll("[data-k]").forEach(b => b.onclick = () => mettiArredo(r, b.dataset.k, id).then(() => { chiudiSheet(); toast(`${a.nome}: sistemato in ${nomeStanza(r)}`); }, errore));
  });
}
/* Il museo personale: una galleria lunga che scorre di lato, con tutti gli oggetti dell'eroe che non sono nelle stanze.
   In alto i dipinti e gli arazzi appesi, in basso gli oggetti su piedistalli, ognuno con la sua targhetta. */
/* Ordine del museo: per tipo, per data d'acquisto (ordine in sbloccati) o a mano (giocatori/{id}.museo.mano). */
const ORDINE_TIPI = ["reliquia", "strumento", "casa", "dipinto", "arazzo"];
function ordinaMuseo(id, lista) {
  const m = (S.giocatori[id] || {}).museo || {}, o = m.ordine || "data", data = posseduti(id);
  if (o === "tipo") return [...lista].sort((a, b) => ORDINE_TIPI.indexOf(a.tipo) - ORDINE_TIPI.indexOf(b.tipo) || a.nome.localeCompare(b.nome));
  if (o === "mano") { const mano = m.mano || []; const pos = x => { const i = mano.indexOf(x.id); return i < 0 ? 1e6 + data.indexOf(x.id) : i; }; return [...lista].sort((a, b) => pos(a) - pos(b)); }
  return [...lista].sort((a, b) => data.indexOf(a.id) - data.indexOf(b.id));
}
async function spostaInMuseo(id, d) {
  const g = S.giocatori[me], tutti = ordinaMuseo(me, posseduti(me).map(arredo).filter(Boolean)).map(a => a.id), a = arredo(id);
  /* lo spostamento avviene tra i pezzi della stessa fila (parete o terra) */
  const fila = tutti.filter(x => arredo(x).posto === a.posto && !doveArredo(x)), i = fila.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= fila.length) return;
  const altro = fila[j], ia = tutti.indexOf(id), ib = tutti.indexOf(altro); tutti[ia] = altro; tutti[ib] = id;
  await db.doc("giocatori/" + me).update({ museo: { ...(g.museo || {}), ordine: "mano", mano: tutti } });
}
/* ---------- Titoli ----------
   Si conquistano completando una collezione o raggiungendo un numero di pezzi; restano per sempre (giocatori/{id}.titoli)
   e sono appesi come pergamene all'ingresso del museo. */
const TITOLI = [
  { id: "reliquie", nome: "Custode delle reliquie", desc: "tutte le reliquie", prova: m => tuttiDiTipo(m, a => a.tipo === "reliquia") },
  { id: "strumenti", nome: "Anima della musica", desc: "tutti gli strumenti", prova: m => tuttiDiTipo(m, a => a.tipo === "strumento") },
  { id: "casa", nome: "Cuore della casa", desc: "tutti gli oggetti di casa e hobby", prova: m => tuttiDiTipo(m, a => a.tipo === "casa") },
  { id: "arti", nome: "Mecenate delle arti", desc: "tutti i dipinti e gli arazzi", prova: m => tuttiDiTipo(m, a => a.posto === "parete") },
  { id: "q10", nome: "Collezionista", desc: "10 pezzi", prova: m => m.length >= 10 },
  { id: "q25", nome: "Curatore del museo", desc: "25 pezzi", prova: m => m.length >= 25 },
  { id: "q50", nome: "Leggenda del museo", desc: "50 pezzi", prova: m => m.length >= 50 }
];
function tuttiDiTipo(miei, filtro) { const tutti = arrediCat().filter(filtro); return tutti.length > 0 && tutti.every(a => miei.includes(a.id)); }
const titoliDi = id => ((S.giocatori[id] || {}).titoli || []);
let controllandoTitoli = false;
async function controllaTitoli() {
  if (controllandoTitoli || !me || !S.giocatori[me] || !arrediCat().length) return;
  const miei = posseduti(me), gia = new Set(titoliDi(me).map(t => t.id)), nuovi = TITOLI.filter(t => !gia.has(t.id) && t.prova(miei));
  if (!nuovi.length) return;
  controllandoTitoli = true;
  try { await db.doc("giocatori/" + me).update({ titoli: [...titoliDi(me), ...nuovi.map(t => ({ id: t.id, ts: Date.now() }))] }); nuovi.forEach((t, i) => setTimeout(() => festa(`Nuovo titolo: ${t.nome}!`), i * 2500)); }
  catch (e) { console.error("titoli", e); }
  controllandoTitoli = false;
}
function museo(id) {
  const cat = arrediCat(); if (!cat.length) return "";
  const tutti = ordinaMuseo(id, posseduti(id).map(arredo).filter(Boolean)), esposti = tutti.filter(a => !doveArredo(a.id)), fuori = tutti.filter(a => doveArredo(a.id));
  const ordine = ((S.giocatori[id] || {}).museo || {}).ordine || "data", riordina = !!S.museoRiordina && id === me;
  const tit = titoliDi(id).map(t => TITOLI.find(x => x.id === t.id)).filter(Boolean);
  const pareti = esposti.filter(a => a.posto === "parete"), terra = esposti.filter(a => a.posto === "terra"), n = Math.max(pareti.length, terra.length);
  const frecce = a => riordina ? `<span class="mu-frecce"><button data-act="museoSposta" data-id="${a.id}" data-d="-1" aria-label="Sposta ${esc(a.nome)} a sinistra">◀</button><button data-act="museoSposta" data-id="${a.id}" data-d="1" aria-label="Sposta ${esc(a.nome)} a destra">▶</button></span>` : "";
  const targa = a => `<span class="mu-targa">${esc(a.nome)}</span>${frecce(a)}`;
  const campate = Array.from({ length: n }, (_, i) => { const p = pareti[i], t = terra[i], tg = riordina ? "div" : "button";
    return `<div class="mu-campata">${i % 2 ? '<i class="mu-torcia"><b></b></i>' : ""}
      <div class="mu-parete">${p ? `<${tg} class="mu-ogg"${riordina ? "" : ' data-act="sistema"'} data-id="${p.id}" aria-label="${esc(p.nome)}: mettilo in una stanza">${imgArredo(p, "mu-quadro")}${targa(p)}</${tg}>` : ""}</div>
      <div class="mu-terra">${t ? `<${tg} class="mu-ogg"${riordina ? "" : ' data-act="sistema"'} data-id="${t.id}" aria-label="${esc(t.nome)}: mettilo in una stanza">${imgArredo(t, "mu-pezzo")}<i class="mu-piedistallo"></i>${targa(t)}</${tg}>` : ""}</div></div>`; }).join("");
  return `<section class="sec"><div class="sec-head"><h3>Il museo di ${esc(nome(id))}</h3><span class="muted small num">${esposti.length} in mostra · ${tutti.length} / ${cat.length}</span></div>
    <div class="museo" tabindex="0" aria-label="Il museo: scorri di lato">
      <div class="mu-sala" style="--n:${Math.max(n, 2)}">
        <div class="mu-ingresso"><canvas class="mu-eroe" aria-hidden="true"></canvas><span class="mu-insegna">Museo</span></div>
        ${tit.length ? `<div class="mu-titoli">${tit.map(t => `<div class="mu-pergamena" title="${esc(t.desc)}"><i class="mu-chiodo"></i><b>${esc(t.nome)}</b><small>${esc(t.desc)}</small></div>`).join("")}</div>` : ""}
        ${campate || `<div class="mu-campata mu-vuota"><span class="muted small">${tutti.length ? "Tutti i tuoi oggetti sono nelle stanze." : "Ancora nessun pezzo. Reliquie, strumenti, dipinti e oggetti di casa si comprano in Bottega, reparto Arredi."}</span></div>`}
        <div class="mu-fondo" aria-hidden="true"></div>
      </div>
    </div>
    ${id === me && esposti.length > 1 ? `<div class="filters mu-ordine" role="group" aria-label="Ordine del museo">${[["tipo", "Per tipo"], ["data", "Per acquisto"], ["mano", "A piacere"]].map(([k, l]) => `<button data-act="museoOrdine" data-k="${k}" aria-pressed="${ordine === k && !(k === "mano" && riordina)}">${l}</button>`).join("")}<button data-act="museoRiordina" aria-pressed="${riordina}">${riordina ? "Fatto" : "Riordina"}</button></div>` : ""}
    <p class="muted small" style="margin:0">${riordina ? "Usa le frecce sotto ogni pezzo per spostarlo; l'ordine resta salvato." : "Scorri la galleria. Tocca un pezzo per metterlo in una stanza; gli oggetti nelle stanze non sono in mostra."}</p>
    ${id === me ? `<details class="mu-elenco-titoli"><summary class="small">Titoli: ${tit.length} su ${TITOLI.length}</summary><div class="small">${TITOLI.map(t => `<div class="${tit.includes(t) ? "" : "muted"}">${tit.includes(t) ? "★" : "☆"} <b>${esc(t.nome)}</b> · ${esc(t.desc)}</div>`).join("")}</div></details>` : ""}
    ${fuori.length ? `<div class="mu-fuori"><span class="muted small">Nelle stanze:</span>${fuori.map(a => `<button class="chip" data-act="sistema" data-id="${a.id}">${esc(a.nome)} · ${esc(nomeStanza(doveArredo(a.id).stanza))}</button>`).join("")}</div>` : ""}
  </section>`;
}
/* L'eroe all'ingresso del museo, che cammina sul posto guardando la galleria. */
function avviaMuseo() {
  const c = document.querySelector("canvas.mu-eroe"); if (!c || !window.OLW_SPRITE || !S.giocatori[me] || !S.giocatori[me].pg) return;
  SP().anima(c, pgConUmore(me) || S.giocatori[me].pg, { riga: 3, scala: 2, fps: 6 });
}
/* La teca nella scheda Eroe: la collezione degli oggetti comprati, con dove si trovano. */
function teca(id) {
  const cat = arrediCat(); if (!cat.length) return "";
  const miei = posseduti(id).map(arredo).filter(Boolean);
  return `<section class="sec"><div class="sec-head"><h3>La teca</h3><span class="muted small num">${miei.length} / ${cat.length}</span></div>
    ${miei.length ? `<div class="teca fr-stone"><div class="teca-griglia">${miei.map(a => { const d = doveArredo(a.id); return `<button class="teca-ogg" data-act="sistema" data-id="${a.id}" aria-label="Sistema ${esc(a.nome)}">${imgArredo(a)}<b>${esc(a.nome)}</b><span class="muted small">${d ? "in " + esc(nomeStanza(d.stanza)) : "nella teca"}</span></button>`; }).join("")}</div></div><p class="muted small" style="margin:6px 0 0">Tocca un oggetto per metterlo in una stanza o spostarlo.</p>`
      : `<div class="empty fr-dash small">La teca è vuota. Reliquie, strumenti, dipinti e oggetti di casa si comprano in Bottega, reparto Arredi, e si sistemano nelle stanze dal pulsante "Arreda".</div>`}
  </section>`;
}

/* ---------- Bonus di gioco ----------
   Si comprano in Bottega e restano in giocatori/{id}.bonus = { passa, rinvio, cambio, pozione } finché non si usano.
   Le monete che passano da un eroe all'altro sono righe di "riscatti" (costo positivo = spesa, negativo = guadagno),
   così restano nel conto anche quando i mesi vecchi vengono archiviati. */
const BONUS = {
  passa: { nome: "Passa la missione", prezzo: 250, ic: () => pix(["...a...", "....a..", "aaaaaa.", "aaaaaaa", "aaaaaa.", "....a..", "...a..."], { a: "#e8b04a" }),
    desc: "Passi una missione Sbatti all'altro eroe: la fa lui e prende l'esperienza, le monete vanno a te. Può rifiutarla pagando 250 monete." },
  rinvio: { nome: "Pergamena del rinvio", prezzo: 120, ic: () => pix([".aaaaa.", "abbbbba", ".bcccb.", ".bbbbb.", ".bcccb.", "abbbbba", ".aaaaa."], { a: "#8a5a2b", b: "#f1e3c2", c: "#a8865a" }),
    desc: "Sposta di un giorno la scadenza di una faccenda ricorrente: la stanza non peggiora." },
  cambio: { nome: "Cambio extra", prezzo: 60, ic: () => pix(["aaaaaaa", "abbbbba", "abcbcba", "abbcbba", "abcbcba", "abbbbba", "aaaaaaa"], { a: "#3b2a4f", b: "#f2ece0", c: "#3b2a4f" }),
    desc: "Un cambio in più della missione del giorno, quando quello gratuito è già usato." },
  pozione: { nome: "Pozione del bonus", prezzo: 150, ic: () => pix(["..aaa..", "...b...", "..bcb..", ".bcccb.", "bcdcccb", "bcccccb", ".bbbbb."], { a: "#8a5a2b", b: "#1a0807", c: "#b04ad6", d: "#f2d0ff" }),
    desc: "+50% di monete sulla prossima missione che completi. Si attiva qui sotto e vale una volta." }
};
const bonusDi = (id, k) => (((S.giocatori[id] || {}).bonus || {})[k]) || 0;

async function cambiaBonus(id, k, d) { const b = { ...((S.giocatori[id] || {}).bonus || {}) }; b[k] = Math.max(0, (b[k] || 0) + d); await db.doc("giocatori/" + id).update({ bonus: b }); }
/* Compra un bonus; con "poi" lo usa subito (per esempio "Passa la missione" dal menu, quando non ne hai). */
function compraBonus(k, poi) {
  const B = BONUS[k], m = moneteDi(me);
  if (m < B.prezzo) { toast(`Ti servono ${fmt(B.prezzo)} monete: ne hai ${fmt(m)}`); return; }
  conferma(poi ? "Comprare e usare il bonus?" : "Comprare il bonus?", `${esc(B.nome)} costa ${fmt(B.prezzo)} monete. Te ne restano ${fmt(m - B.prezzo)}.`, poi ? "Compra e usa" : "Compra", async () => {
    await db.collection("riscatti").add({ nome: "Bonus: " + B.nome, costo: B.prezzo, giocatore: me, ts: Date.now(), consegnato: true, negozio: true });
    await cambiaBonus(me, k, 1);
    if (poi) await poi(); else toast("Comprato: " + B.nome);
  });
}
/* Usa un bonus se ce l'hai, altrimenti propone di comprarlo e usarlo subito. */
function conBonus(k, azione) { if (bonusDi(me, k) > 0) azione().catch(errore); else compraBonus(k, azione); }
async function passaMissione(f) {
  const a = altroEroe(); if (!a) return;
  await cambiaBonus(me, "passa", -1);
  await db.doc("faccende/" + f.id).update({ passata: { da: me, a, ts: Date.now() } });
  toast(`${f.nome}: passata a ${nome(a)}`);
}
async function rinviaFaccenda(f) {
  await cambiaBonus(me, "rinvio", -1);
  await db.doc("faccende/" + f.id).update({ rinvio: (f.rinvio || 0) + DAY });
  toast(`${f.nome}: scadenza spostata di un giorno`);
}
function rifiutaMissione(f) {
  const prezzo = BONUS.passa.prezzo, m = moneteDi(me);
  if (m < prezzo) { toast(`Per rifiutarla servono ${fmt(prezzo)} monete: ne hai ${fmt(m)}`); return; }
  conferma("Rifiutare la missione?", `${esc(nome(f.passata.da))} ti ha passato ${esc(f.nome)}. Rifiutarla costa ${fmt(prezzo)} monete e la missione torna a ${esc(nome(f.passata.da))}.`, "Rifiuta", async () => {
    await db.collection("riscatti").add({ nome: "Missione rifiutata: " + f.nome, costo: prezzo, giocatore: me, ts: Date.now(), consegnato: true, negozio: true });
    await db.doc("faccende/" + f.id).update({ passata: null });
    toast("Missione rifiutata: torna a " + nome(f.passata.da));
  });
}
const possiedePezzo = (g, sl, pid) => (((KIT[g.pg && g.pg.classe] || {})[sl] || {}).id === pid) || (g.sbloccati || []).includes(sl + "/" + pid) || !!(g.pg && g.pg[sl] && g.pg[sl].id === pid);
const haAcc = (g, id) => (g.sbloccati || []).includes("acc/" + id);
const regaloAcc = g => livelloDa(xpDi(me)).lv >= LV_ACC && !(g.sbloccati || []).some(k => k.startsWith("acc/"));
const regaloPet = g => livelloDa(xpDi(me)).lv >= LV_ANIMALE && !(g.sbloccati || []).some(k => k.startsWith("pet/"));
function vBottega() {
  const g = S.giocatori[me], monete = moneteDi(me);
  if (!g.pg || !window.OLW_SPRITE) return `<div class="notice fr-stone small">Crea prima il tuo personaggio: la bottega vende cose per lui. <button class="btn prime sm" data-act="profilo">Crea il personaggio</button></div>`;
  if (!SP().catalogo()) { if (!S.caricaLPC) { S.caricaLPC = true; SP().carica().then(() => render()).catch(() => {}); } return `<div class="notice fr-stone small muted">Apro la bottega…</div>`; }
  const rep = REPARTI.find(r => r[0] === S.reparto) || REPARTI[0], corpo = g.pg.corpo === "male" ? "male" : "female", A = SP().ANIMALI;
  const stato = (ind, ha, prezzo, t, sl, pid, gratis) => ind ? '<span class="wd-tag">Indossato</span>' : ha ? '<span class="muted small">Nel tuo armadio</span>'
    : gratis ? `<button class="btn sm prime" data-act="regaloPet" data-id="${esc(pid)}">In regalo</button>`
    : `<button class="btn sm${monete >= prezzo ? " prime" : ""}" data-act="compra" data-t="${t}" data-sl="${sl || ""}" data-id="${esc(pid)}" ${monete >= prezzo ? "" : "disabled"}>${ICON.coin()}<b class="num">${fmt(prezzo)}</b></button>${monete >= prezzo ? "" : `<span class="muted small">ne mancano ${fmt(prezzo - monete)}</span>`}`;
  let carte;
  if (rep[0] === "arredi") {
    const filtro = S.arrTipo || "tutti", tipi = [["tutti", "Tutti"], ["reliquia", "Reliquie"], ["casa", "Casa e hobby"], ["strumento", "Strumenti"], ["parete", "Dipinti e arazzi"]];
    const lista = arrediCat().filter(a => filtro === "tutti" || (filtro === "parete" ? a.posto === "parete" : a.tipo === filtro));
    carte = lista.map(a => { const ha = posseduti(me).includes(a.id), d = ha && doveArredo(a.id);
      return { ha, html: `<div class="bt-card fr-stone arr-card">${imgArredo(a)}<b>${esc(a.nome)}</b><span class="muted small">${TIPO_ARREDO[a.tipo]}</span>${ha ? `<span class="muted small">${d ? "In " + esc(nomeStanza(d.stanza)) : "Nella tua teca"}</span><button class="btn sm" data-act="sistema" data-id="${a.id}">${d ? "Sposta" : "Mettilo in una stanza"}</button>` : `<button class="btn sm${monete >= a.prezzo ? " prime" : ""}" data-act="compraArredo" data-id="${a.id}" ${monete >= a.prezzo ? "" : "disabled"}>${ICON.coin()}<b class="num">${fmt(a.prezzo)}</b></button>${monete >= a.prezzo ? "" : `<span class="muted small">ne mancano ${fmt(a.prezzo - monete)}</span>`}`}</div>` }; });
    carte.unshift({ ha: false, html: `<div class="filters arr-filtri" role="group" aria-label="Tipo di arredo">${tipi.map(([k, l]) => `<button data-act="arrTipo" data-k="${k}" aria-pressed="${filtro === k}">${l}</button>`).join("")}</div>` });
  } else if (rep[0] === "bonus") {
    carte = Object.entries(BONUS).map(([k, B]) => { const n = bonusDi(me, k), attiva = k === "pozione" && g.pozione;
      return { ha: false, html: `<div class="bt-card fr-stone bonus-card"><span class="bonus-ic">${B.ic()}</span><b>${esc(B.nome)}</b><span class="muted small">${esc(B.desc)}</span><span class="small">${attiva ? '<span class="wd-tag">Attiva</span>' : `Ne hai <b class="num">${n}</b>`}</span>
        ${k === "pozione" && n > 0 && !attiva ? '<button class="btn sm" data-act="usaPozione">Attiva</button>' : ""}
        <button class="btn sm${monete >= B.prezzo ? " prime" : ""}" data-act="compraBonus" data-k="${k}" ${monete >= B.prezzo ? "" : "disabled"}>${ICON.coin()}<b class="num">${fmt(B.prezzo)}</b></button>${monete >= B.prezzo ? "" : `<span class="muted small">ne mancano ${fmt(B.prezzo - monete)}</span>`}</div>` }; });
  } else if (rep[0] === "animali") {
    carte = Object.entries(A).map(([k, a]) => { const ha = (g.sbloccati || []).includes("pet/" + k), ind = !!(g.pet && g.pet.specie === k);
      return { ha, html: `<div class="bt-card fr-stone"><canvas class="tess-pet" data-specie="${k}" data-col="0" aria-hidden="true"></canvas><b>${esc(a.nome)}</b><span class="muted small">Animale</span>${stato(ind, ha, PREZZO.animale, "pet", "", k, regaloPet(g))}</div>` }; });
  } else if (rep[0] === "accanimali") {
    const AC = SP().ACCESSORI, base = g.pet && A[g.pet.specie] ? g.pet : { specie: (Object.keys(A).find(k => (g.sbloccati || []).includes("pet/" + k)) || "gatto"), col: 0, occhi: "" };
    carte = Object.entries(AC).map(([k, a]) => { const ha = haAcc(g, k), prz = PREZZO_ACC[k], prova = {}; prova[a.slot] = { id: k, col: a.col };
      return { ha, html: `<div class="bt-card fr-stone"><canvas class="tess-pet" data-specie="${base.specie}" data-col="${base.col | 0}" data-occhi="${esc(base.occhi || "")}" data-acc="${esc(JSON.stringify(prova))}" aria-hidden="true"></canvas><b>${esc(a.nome)}</b><span class="muted small">${SP().SLOT_ACC[a.slot]} · per animali</span>${ha ? '<span class="muted small">Lo scegli nella scheda dell\'animale</span>'
        : regaloAcc(g) ? `<button class="btn sm prime" data-act="regaloAcc" data-id="${esc(k)}">In regalo</button>`
        : `<button class="btn sm${monete >= prz ? " prime" : ""}" data-act="compra" data-t="acc" data-sl="" data-id="${esc(k)}" ${monete >= prz ? "" : "disabled"}>${ICON.coin()}<b class="num">${fmt(prz)}</b></button>${monete >= prz ? "" : `<span class="muted small">ne mancano ${fmt(prz - monete)}</span>`}`}</div>` }; });
  } else {
    carte = rep[2].flatMap(sl => (LPC().slot[sl] || []).filter(v => SP().compatibile(v, corpo) && (rep[3] ? v.gruppo === rep[3] : !v.gruppo && prezzoDi(sl, v.id))).map(v => {
      const ha = possiedePezzo(g, sl, v.id), ind = !!(g.pg[sl] && g.pg[sl].id === v.id);
      return { ha, html: `<div class="bt-card fr-stone"><canvas class="tess-cv" data-sl="${sl}" data-id="${esc(v.id)}" data-col="" aria-hidden="true"></canvas><b>${esc(v.nome)}</b><span class="muted small">${SLOT_NOME[sl]}</span>${stato(ind, ha, prezzoDi(sl, v.id), "p", sl, v.id, false)}</div>` };
    }));
  }
  if (rep[0] !== "arredi") carte.sort((a, b) => a.ha - b.ha);
  return `<div class="banco" aria-label="Bottega"><div class="tenda"></div><div class="banco-in"><span class="insegna">Bottega</span><span class="chip gold num">${fmt(monete)} monete</span></div></div>
    <div class="reparti" role="group" aria-label="Reparti">${REPARTI.map(([k, n]) => `<button data-act="reparto" data-k="${k}" aria-pressed="${k === rep[0]}">${n}</button>`).join("")}</div>
    ${regaloAcc(g) && rep[0] !== "accanimali" ? `<div class="notice fr-stone small">Hai raggiunto il livello ${LV_ACC}: nel reparto Per animali il primo accessorio è in regalo.</div>` : ""}
    ${regaloPet(g) && rep[0] !== "animali" ? `<div class="notice fr-stone small">Hai raggiunto il livello ${LV_ANIMALE}: nel reparto Animali il primo compagno è in regalo.</div>` : ""}
    <div class="bt-griglia">${carte.map(c => c.html).join("")}</div>
    <p class="muted small" style="margin:0">${rep[0] === "arredi" ? "Gli arredi vanno nella teca, nella scheda Eroe; li sistemi nelle stanze con il pulsante Arreda." : rep[0] === "bonus" ? "I bonus si usano dal menu ⋯ delle missioni (passa, rinvia) e dalla missione del giorno (cambio extra)." : rep[0] === "accanimali" ? "Gli accessori si mettono dalla scheda dell'animale, nell'armadio della scheda Eroe. I colori sono tutti gratis." : "Quello che compri va nell'armadio, nella scheda Eroe."} Le monete si guadagnano con le faccende.</p>`;
}
function compraOggetto(t, sl, pid) {
  const g = S.giocatori[me]; if (!g) return;
  const prezzo = t === "pet" ? PREZZO.animale : t === "acc" ? PREZZO_ACC[pid] : prezzoDi(sl, pid), nm = t === "pet" ? SP().ANIMALI[pid].nome : t === "acc" ? SP().ACCESSORI[pid].nome : pezzoDi(sl, pid).nome, chiave = t === "pet" ? "pet/" + pid : t === "acc" ? "acc/" + pid : sl + "/" + pid;
  if (moneteDi(me) < prezzo) { toast(`Ti servono ${fmt(prezzo)} monete: ne hai ${fmt(moneteDi(me))}`); return; }
  conferma("Comprare questo oggetto?", `${esc(nm)} costa ${fmt(prezzo)} monete. Te ne restano ${fmt(moneteDi(me) - prezzo)}.`, "Compra", async () => {
    try {
      await db.collection("riscatti").add({ nome: "Negozio: " + nm, costo: prezzo, giocatore: me, ts: Date.now(), consegnato: true, negozio: true });
      const sb = [...(S.giocatori[me].sbloccati || [])]; if (!sb.includes(chiave)) sb.push(chiave);
      await db.doc("giocatori/" + me).update({ sbloccati: sb }); toast(t === "acc" ? "Comprato: " + nm + ". Lo metti dalla scheda dell'animale" : "Comprato: " + nm + ". Lo trovi nell'armadio");
    } catch (er) { errore(er); }
  });
}

/* ---------- Sfida ----------
   Una sfida alla volta. Uno la propone (durata, premio segreto per l'altro, premio in caso di pareggio), l'altro accetta e sceglie il suo premio segreto.
   Vince chi fa più punti nel periodo; il premio lo ha scelto chi perde, e viene svelato solo a fine sfida. */
const sfideLista = () => Object.entries(S.sfide).filter(([, d]) => d && d.stato).map(([id, d]) => ({ ...d, id })).sort((a, b) => (b.creata || 0) - (a.creata || 0));
const sfidaViva = () => sfideLista().find(x => x.stato === "proposta" || x.stato === "attiva");
const altroEroe = () => Object.keys(S.giocatori).find(i => i !== me);
function esitoSfida(x) {
  const [a, b] = x.eroi, pt = x.risultato ? x.risultato.punti : punteggi(x.inizio, x.fine);
  const vinc = x.risultato ? x.risultato.vincitore : (pt[a] === pt[b] ? null : (pt[a] > pt[b] ? a : b));
  return { a, b, pt, vinc, perd: vinc ? (vinc === a ? b : a) : null };
}
const chiuse = new Set();
function chiudiSfide(now) {
  if (!db || !S.loaded.comp) return;
  for (const x of sfideLista()) {
    if (x.stato !== "attiva" || now < x.fine || x.risultato || chiuse.has(x.id)) continue;
    chiuse.add(x.id);
    const e = esitoSfida(x);
    db.doc("sfide/" + x.id).update({ stato: "conclusa", risultato: { punti: e.pt, vincitore: e.vinc || null } }).catch(er => { chiuse.delete(x.id); console.error("sfida", er); });
  }
}
function schedaEsito(x) {
  const e = esitoSfida(x), premio = e.vinc ? (x.premi || {})[e.perd] : x.pareggio, nv = n => esc(nome(n));
  return `<div class="notice fr-stone esito"><b>${e.vinc ? `Vince ${nv(e.vinc)}, ${fmt(e.pt[e.vinc])} a ${fmt(e.pt[e.perd])}` : `Pareggio, ${fmt(e.pt[e.a])} a ${fmt(e.pt[e.b])}`}</b>
    <span class="muted small">${dataBreve(x.inizio)} – ${dataBreve(x.fine - 1)} · ${x.durata} giorni</span>
    <span>${e.vinc ? `Premio per ${nv(e.vinc)}, scelto da ${nv(e.perd)}:` : "Premio del pareggio:"} <b>${esc(premio || "nessun premio scritto")}</b></span>
    ${x.consegnato ? '<span class="muted small">Premio consegnato</span>' : `<button class="btn sm" data-act="sfidaConsegnato" data-id="${x.id}">Segna consegnato</button>`}</div>`;
}
function vSfida(now) {
  const ids = Object.keys(S.giocatori);
  if (ids.length < 2) return `<div class="notice fr-stone small muted">La sfida parte quando c'è un secondo eroe. Dal telefono dell'altra persona, tocca "Chi gioca?" in alto e crea un nuovo eroe.</div>`;
  const altro = altroEroe(), x = sfidaViva(), nA = esc(nome(altro));
  const storico = sfideLista().filter(y => y.stato === "conclusa" || (y.stato === "attiva" && now >= y.fine)).slice(0, 5);
  let corpo;
  if (!x) corpo = `<div class="notice fr-stone"><h2 style="margin:0 0 4px">Nessuna sfida in corso</h2><p class="muted small" style="margin:0 0 10px">Scegliete una durata: vince chi fa più punti. Ognuno sceglie in segreto il premio da dare all'altro; se finite in pareggio, il premio lo decidete insieme.</p><button class="btn prime" data-act="nuovasfida">Lancia una sfida</button></div>`;
  else if (x.stato === "proposta" && x.da === me) corpo = `<div class="notice fr-stone sf"><h2 style="margin:0">Sfida proposta a ${nA}</h2>
      <span>Durata: <b>${x.durata} giorni</b></span><span>Il tuo premio segreto per ${nA}, se vince: <b>${esc((x.premi || {})[me] || "")}</b></span><span>Premio in caso di pareggio: <b>${esc(x.pareggio || "da decidere")}</b></span>
      <span class="muted small">La sfida parte quando ${nA} accetta e sceglie il suo premio segreto.</span><button class="btn sm ghost" data-act="annullasfida" data-id="${x.id}">Ritira la sfida</button></div>`;
  else if (x.stato === "proposta") corpo = `<div class="notice fr-stone sf"><h2 style="margin:0">${esc(nome(x.da))} ti sfida!</h2>
      <span>Durata: <b>${x.durata} giorni</b>. Vince chi fa più punti.</span><span>Premio in caso di pareggio, proposto: <b>${esc(x.pareggio || "da decidere")}</b></span>
      <span class="muted small">Se accetti, scegli in segreto il premio che darai a ${esc(nome(x.da))} se vince.</span>
      <div class="row-actions"><button class="btn prime" data-act="accettasfida" data-id="${x.id}">Accetta</button><button class="btn ghost" data-act="annullasfida" data-id="${x.id}">Rifiuta</button></div></div>`;
  else if (now < x.fine) corpo = `<div class="sec-head"><h3>Sfida in corso</h3><span class="muted small">finisce il ${dataBreve(x.fine - 1)} · mancano ${Math.max(1, Math.ceil((x.fine - now) / DAY))} g</span></div>
      ${duello(punteggi(x.inizio, now), x.eroi)}
      <div class="notice fr-stone sf"><span>Il tuo premio per ${nA}, se vince: <b>${esc((x.premi || {})[me] || "")}</b></span><span>Il premio di ${nA} per te: <b class="segreto">segreto fino alla fine</b></span><span>Se finite in pareggio: <b>${esc(x.pareggio || "da decidere")}</b></span>
      <button class="btn sm ghost" data-act="annullasfida" data-id="${x.id}">Annulla la sfida</button></div>`;
  else corpo = `<div class="sec-head"><h3>Sfida finita</h3></div>${schedaEsito(x)}`;
  const vecchie = storico.filter(y => !x || y.id !== x.id);
  return `<section class="sec">${corpo}</section>${vecchie.length ? `<section class="sec"><h3>Sfide concluse</h3>${vecchie.map(schedaEsito).join("")}</section>` : ""}`;
}
function formSfida(x) {
  const altro = altroEroe(), nA = nome(altro), nuova = !x;
  apriSheet(`<h2>${nuova ? "Nuova sfida" : "Accetta la sfida"}</h2>
    <p class="muted small" style="margin:0">${nuova ? `Vince chi fa più punti nel periodo. Il premio che scrivi resta segreto: ${esc(nA)} lo scopre solo se vince, a fine sfida.` : `Scrivi in segreto il premio che darai a ${esc(nome(x.da))} se vince. Lo scoprirà solo alla fine.`}</p>
    ${nuova ? `<div class="field"><span class="lab">Durata</span>${radio("dur", [[3, "3 giorni"], [7, "1 settimana"], [14, "2 settimane"], [30, "1 mese"]], 14)}<label for="sdAltro" class="lab" style="margin-top:6px">Oppure scegli tu i giorni</label><input type="number" id="sdAltro" min="1" max="90" inputmode="numeric" placeholder="es. 10"></div>` : `<div class="kv"><span class="muted">Durata</span><span>${x.durata} giorni</span></div>`}
    <div class="field"><label for="sdPremio">${nuova ? `Il tuo premio segreto per ${esc(nA)}, se vince` : `Il tuo premio segreto per ${esc(nome(x.da))}, se vince`}</label><input type="text" id="sdPremio" maxlength="80" placeholder="es. una cena fuori, un massaggio"></div>
    <div class="field"><label for="sdPar">Premio se finite in pareggio${nuova ? " (proposta, si decide insieme)" : " (puoi cambiarlo)"}</label><input type="text" id="sdPar" maxlength="80" value="${esc(x ? x.pareggio || "" : "")}" placeholder="es. pizza insieme"></div>
    <p class="err" id="sdErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="sdOk">${nuova ? "Lancia la sfida" : "Accetta"}</button></div>`, sh => {
    sh.querySelector("#sdOk").onclick = async () => {
      const prem = sh.querySelector("#sdPremio").value.trim(), par = sh.querySelector("#sdPar").value.trim(), err = sh.querySelector("#sdErr");
      if (!prem) { err.textContent = "Scrivi il premio segreto."; err.hidden = false; return; }
      try {
        if (nuova) {
          const dur = Math.round(+sh.querySelector("#sdAltro").value || +val(sh, "dur") || 14);
          if (dur < 1 || dur > 90) { err.textContent = "La durata va da 1 a 90 giorni."; err.hidden = false; return; }
          await db.collection("sfide").add({ stato: "proposta", da: me, eroi: [me, altro], durata: dur, creata: Date.now(), premi: { [me]: prem }, pareggio: par });
          toast("Sfida proposta a " + nA);
        } else {
          const ora = Date.now();
          await db.doc("sfide/" + x.id).update({ stato: "attiva", inizio: ora, fine: ora + x.durata * DAY, premi: { ...(x.premi || {}), [me]: prem }, pareggio: par });
          toast("Sfida iniziata!");
        }
        chiudiSheet();
      } catch (e) { errore(e); }
    };
  });
}
/* La sfida sulla schermata della dimora. */
function cardSfidaCasa(now) {
  const ids = Object.keys(S.giocatori);
  if (ids.length < 2) return duello(null, ids);
  const x = sfidaViva(), vai = t => `<button class="btn sm ghost" data-act="vaiSfida">${t}</button>`;
  if (x && x.stato === "attiva" && now < x.fine) return `${duello(punteggi(x.inizio, now), x.eroi)}<div class="row-actions"><span class="muted small">Finisce il ${dataBreve(x.fine - 1)} · mancano ${Math.max(1, Math.ceil((x.fine - now) / DAY))} g</span>${vai("Dettagli")}</div>`;
  if (x && x.stato === "attiva") return `<div class="notice fr-stone small">La sfida è finita: scopri chi ha vinto. ${vai("Apri")}</div>`;
  if (x && x.stato === "proposta") return `<div class="notice fr-stone small">${x.da === me ? `Hai proposto una sfida a ${esc(nome(altroEroe()))}: aspetta che accetti.` : `${esc(nome(x.da))} ti ha sfidato!`} ${vai("Apri")}</div>`;
  const ult = sfideLista().find(y => y.stato === "conclusa" && !y.consegnato);
  if (ult) return `<div class="notice fr-stone small">C'è un premio da consegnare dall'ultima sfida. ${vai("Vedi")}</div>`;
  return `<div class="notice fr-stone small">Nessuna sfida in corso. ${vai("Lanciane una")}</div>`;
}

function vPremi(now) {
  if (!me || !S.giocatori[me]) return `<div class="notice fr-stone">Scegli il tuo eroe per usare i premi. <button class="btn prime sm" data-act="chi">Scegli l'eroe</button></div>`;
  const t = S.premiTab || "premi", ps = S.sfide && sfidaViva();
  const seg = `<div class="seg fr-stone" role="group" aria-label="Sezione">${[["premi", "Premi"], ["bottega", "Bottega"], ["sfida", "Sfida"]].map(([k, l]) => `<button data-act="premiTab" data-t="${k}" aria-pressed="${t === k}">${l}${k === "sfida" && ps && ps.stato === "proposta" && ps.da !== me ? ' <i class="ping" aria-label="proposta in attesa"></i>' : ""}</button>`).join("")}</div>`;
  return seg + (t === "bottega" ? vBottega() : t === "sfida" ? vSfida(now) : vPremiLista(now));
}
function vPremiLista(now) {
  const monete = moneteDi(me);
  const miei = S.premi.filter(p => p.giocatore === me).sort((a, b) => a.costo - b.costo);
  const daConsegnare = S.riscatti.filter(r => !r.consegnato).sort((a, b) => b.ts - a.ts);
  return `
  <section class="sec">
    <div class="sec-head"><h3>I premi di ${esc(nome(me))}</h3><span class="chip gold num">${fmt(monete)} monete</span></div>
    ${miei.length ? `<div class="list">${miei.map(pr => `<div class="reward fr-stone"><span style="min-width:0"><span class="rn">${esc(pr.nome)}</span><br><span class="muted small num">${fmt(pr.costo)} monete${monete < pr.costo ? ` · ne mancano ${fmt(pr.costo - monete)}` : ""}</span></span>
      <span class="row-actions" style="flex:none"><button class="btn sm ${monete >= pr.costo ? "prime" : ""}" data-act="riscatta" data-id="${pr.id}" ${monete >= pr.costo ? "" : "disabled"}>Riscatta</button><button class="dots" data-act="delpremio" data-id="${pr.id}" aria-label="Modifica o elimina ${esc(pr.nome)}">⋯</button></span></div>`).join("")}</div>`
      : `<div class="empty fr-dash small">Nessun premio ancora. Un premio piccolo costa 150 monete, uno medio 450, uno grande 900 (circa un mese di faccende).</div>`}
    <button class="btn" data-act="nuovopremio">Nuovo premio</button>
  </section>
  ${daConsegnare.length ? `<section class="sec"><h3>Da consegnare</h3><div class="list">${daConsegnare.map(r => `<div class="reward fr-stone"><span style="min-width:0"><span class="rn">${esc(r.nome)}</span><br><span class="muted small">per ${esc(nome(r.giocatore))} · ${dataBreve(r.ts)}</span></span><button class="btn sm" data-act="consegnato" data-id="${r.id}">Consegnato</button></div>`).join("")}</div></section>` : ""}
  `;
}

/* La scheda di un prodotto: l'ampolla grande e tutti i comandi. Si aggiorna da sola quando i dati cambiano. */
function corpoProdotto(p) {
  const sc = p.scorta || 0;
  return `<div class="prod-top">${ampolla(p, 7)}<div class="stack"><h2 style="margin:0">${esc(p.tipo)}</h2><span class="muted small">${sc ? nomiScorta(sc) + " in scorta" : "Nessuna confezione di scorta"}</span></div></div>
    <div class="field"><span class="lab">Confezione in uso</span><div class="levels" role="group" aria-label="Livello della confezione in uso">${LIVELLI_PRODOTTO.map(l => `<button data-act="livello" data-id="${p.id}" data-l="${l}" aria-pressed="${p.livello === l}">${l}</button>`).join("")}</div></div>
    <div class="sec-head"><span class="lab">Confezioni nuove, chiuse</span><span class="stepper"><button data-act="scorta" data-id="${p.id}" data-d="-1" aria-label="Una in meno">−</button><span class="num">${sc}</span><button data-act="scorta" data-id="${p.id}" data-d="1" aria-label="Una in più">+</button></span></div>
    <div class="row-actions"><button class="btn sm" data-act="finendo" data-id="${p.id}">Sta finendo</button><button class="btn sm ghost" data-act="modprodotto" data-id="${p.id}">Cambia aspetto</button><button class="btn sm ghost" data-act="delprodotto" data-id="${p.id}">Elimina</button></div>
    <div class="sheet-actions"><button class="btn ghost" data-close>Chiudi</button></div>`;
}
/* Cambia il livello della confezione in uso. Se diventa "finito": con una scorta se ne apre una nuova (piena), senza scorte il prodotto va nella lista della spesa. */
async function impostaLivello(p, l, silenzioso) {
  const ref = db.doc("prodotti/" + p.id), sc = p.scorta || 0;
  if (l !== "finito") { await ref.update({ livello: l }); return "ok"; }
  if (sc > 0) { await ref.update({ scorta: sc - 1, livello: "pieno" }); if (!silenzioso) toast(`${p.tipo}: aperta una confezione nuova, ne restano ${sc - 1}`); return "aperta"; }
  await ref.update({ livello: "finito" });
  if (!S.spesa.some(x => x.prodottoId === p.id)) await db.collection("spesa").add({ testo: p.tipo, prodottoId: p.id, ts: Date.now() });
  if (!silenzioso) { chiudiSheet(); toast(`${p.tipo} è finito: tolto dallo scaffale e aggiunto alla lista della spesa`); }
  return "spesa";
}
/* Azioni sui prodotti dello sgabuzzino: usate sia dalla scheda del prodotto (dentro lo sheet) sia dal resto dell'app. */
function azProdotto(act, id, ds) {
  const p = trova(S.prodotti, id); if (!p) return;
  const ref = () => db.doc("prodotti/" + id);
  switch (act) {
    case "livello": impostaLivello(p, ds.l).catch(errore); break;
    case "scorta": ref().update({ scorta: Math.max(0, (p.scorta || 0) + +ds.d) }).catch(errore); break;
    case "finendo":
      if ((p.scorta || 0) > 0) conferma(esc(p.tipo), `Hai ${p.scorta} ${p.scorta === 1 ? "confezione nuova" : "confezioni nuove"} nello sgabuzzino. Quando finisci quella in uso, aprine una con "Apri confezione".`, "Apri confezione ora", () => ref().update({ scorta: p.scorta - 1, livello: "pieno" }).then(() => toast("Confezione nuova aperta")));
      else if (S.spesa.some(x => x.prodottoId === id)) toast("È già nella lista della spesa");
      else db.collection("spesa").add({ testo: p.tipo, prodottoId: id, ts: Date.now() }).then(() => { ref().update({ livello: "quasi finito" }); toast("Nessuna confezione nuova: aggiunto alla lista della spesa"); }, errore);
      break;
    case "delprodotto": conferma("Eliminare il prodotto?", esc(p.tipo), "Elimina", () => ref().delete()); break;
    case "modprodotto": formProdotto(p); break;
  }
}
function apriProdotto(id) {
  const p = trova(S.prodotti, id); if (!p) return;
  apriSheet(`<div id="prodBody" data-id="${id}">${corpoProdotto(p)}</div>`, sh => {
    disegnaAmpolle(sh);
    sh.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b) azProdotto(b.dataset.act, b.dataset.id, b.dataset); });
  });
}
function aggiornaProdotto() {
  const pb = document.getElementById("prodBody"); if (!pb) return;
  const p = trova(S.prodotti, pb.dataset.id);
  if (!p) { chiudiSheet(); return; }
  pb.innerHTML = corpoProdotto(p); disegnaAmpolle(pb);
  pb.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", chiudiSheet));
}
/* Nuovo prodotto o cambio di aspetto: nome, forma e colore dell'ampolla. */
function formProdotto(p) {
  const A = window.OLW_AMPOLLE, d = A.predefinito(p || {}), nuovo = !p;
  const forme = Object.entries(A.FORME).map(([k, f]) => `<label class="fm" title="${esc(f.nome)}"><input type="radio" name="forma" value="${k}" ${k === d.forma ? "checked" : ""}><span><canvas class="amp-cv" data-forma="${k}" data-col="${esc(d.colore)}" data-liv="pieno" data-s="3"></canvas></span></label>`).join("");
  const colori = A.PALETTE.map(([n, h]) => `<label class="cl" title="${n}"><input type="radio" name="colore" value="${h}" ${h.toLowerCase() === d.colore.toLowerCase() ? "checked" : ""}><span style="background:${h}"></span></label>`).join("");
  const libero = !A.PALETTE.some(([, h]) => h.toLowerCase() === d.colore.toLowerCase());
  apriSheet(`<h2>${nuovo ? "Nuovo prodotto" : "Aspetto di " + esc(p.tipo)}</h2>
    <div class="field"><label for="pTipo">Tipo (es. sgrassatore)</label><input type="text" id="pTipo" maxlength="40" value="${esc(p ? p.tipo : "")}"></div>
    <div class="field"><span class="lab">Forma</span><div class="forme">${forme}</div></div>
    <div class="field"><span class="lab">Colore del liquido</span><div class="cols">${colori}<label class="cl custom${libero ? " on" : ""}" title="Colore libero"><input type="color" id="pLibero" value="${esc(d.colore)}"></label></div></div>
    ${nuovo ? `<div class="field"><span class="lab">Confezione in uso</span>${radio("livello", LIVELLI_PRODOTTO.map(l => [l, l]), "pieno")}</div>
    <div class="field"><label for="pScorta">Confezioni nuove, chiuse</label><input type="number" id="pScorta" min="0" inputmode="numeric" value="0"></div>` : ""}
    <p class="err" id="pErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="pSalva">Salva</button></div>`, sh => {
    const colore = () => { const lib = sh.querySelector("#pLibero"); return sh.querySelector(".cl.custom.on") ? lib.value : (val(sh, "colore") || d.colore); };
    const ridisegna = () => { sh.querySelectorAll(".forme canvas").forEach(c => { c.dataset.col = colore(); }); disegnaAmpolle(sh); };
    disegnaAmpolle(sh);
    sh.addEventListener("change", e => {
      const t = e.target;
      if (t.name === "colore") sh.querySelector(".cl.custom").classList.remove("on");
      if (t.id === "pLibero") { sh.querySelector(".cl.custom").classList.add("on"); sh.querySelectorAll('[name="colore"]').forEach(r => { r.checked = false; }); }
      ridisegna();
    });
    sh.addEventListener("input", e => { if (e.target.id === "pLibero") { sh.querySelector(".cl.custom").classList.add("on"); ridisegna(); } });
    sh.querySelector("#pSalva").onclick = async () => {
      const tipo = sh.querySelector("#pTipo").value.trim(), err = sh.querySelector("#pErr");
      if (!tipo) { err.textContent = "Scrivi il tipo di prodotto."; err.hidden = false; return; }
      const dati = { tipo, forma: val(sh, "forma"), colore: colore() };
      try {
        if (nuovo) { await db.collection("prodotti").add({ ...dati, scorta: Math.max(0, Math.round(+sh.querySelector("#pScorta").value || 0)), livello: val(sh, "livello") || "pieno", ts: Date.now() }); toast("Prodotto aggiunto"); }
        else { await db.doc("prodotti/" + p.id).update(dati); toast("Aspetto aggiornato"); }
        chiudiSheet();
      } catch (e2) { errore(e2); }
    };
  });
}

function ampolla(p, scala, livello, extra) {
  const A = window.OLW_AMPOLLE, d = A.predefinito(p);
  return `<canvas class="amp-cv${extra ? " " + extra : ""}" data-forma="${d.forma}" data-col="${esc(d.colore)}" data-liv="${esc(livello || p.livello || "pieno")}" data-s="${scala}" aria-hidden="true"></canvas>`;
}
function disegnaAmpolle(radice) {
  const A = window.OLW_AMPOLLE; if (!A) return;
  (radice || document).querySelectorAll("canvas.amp-cv").forEach(c => A.disegna(c, c.dataset.forma, c.dataset.col, c.dataset.liv, +c.dataset.s || 4));
}
const nomiScorta = n => `${n} ${n === 1 ? "confezione nuova" : "confezioni nuove"}`;
/* ---------- Mini test settimanale dello sgabuzzino ----------
   Una volta alla settimana l'app chiede, prodotto per prodotto, quanto ne è rimasto e quante confezioni nuove ci sono. */
const controlloDovuto = now => S.prodotti.some(sulloScaffale) && !!S.config && now - (S.config.controlloScorte || 0) >= 7 * DAY;
function avvisoControllo(now) {
  if (!controlloDovuto(now)) return "";
  return `<div class="notice fr-stone ctrl-avviso"><b>Mini test settimanale</b><span class="muted small">Controlla quanto è rimasto nello sgabuzzino: ci vuole un minuto.</span><button class="btn sm prime" data-act="controllo">Fai il test</button></div>`;
}
function apriControllo() {
  const coda = S.prodotti.filter(sulloScaffale).sort((a, b) => String(a.tipo).localeCompare(b.tipo)).map(p => ({ id: p.id, tipo: p.tipo, forma: p.forma, colore: p.colore, liv: p.livello || "pieno", sc: p.scorta || 0 }));
  if (!coda.length) { toast("Aggiungi prima qualche prodotto"); return; }
  let i = 0;
  apriSheet(`<div id="ctrlBody"></div>`, sh => {
    const corpo = sh.querySelector("#ctrlBody");
    const passo = () => {
      const c = coda[i], ultimo = i === coda.length - 1;
      corpo.innerHTML = `<div class="sec-head"><h2 style="margin:0">Mini test</h2><span class="muted small num">${i + 1} di ${coda.length}</span></div>
        <div class="prod-top">${ampolla(c, 7, c.liv)}<div class="stack"><h2 style="margin:0">${esc(c.tipo)}</h2><span class="muted small">Guarda la confezione in uso</span></div></div>
        <div class="field"><span class="lab">Quanto ne è rimasto?</span><div class="levels" role="group" aria-label="Quanto ne è rimasto">${LIVELLI_PRODOTTO.map(l => `<button data-lv="${l}" aria-pressed="${c.liv === l}">${l}</button>`).join("")}</div></div>
        <div class="sec-head"><span class="lab">Confezioni nuove, chiuse</span><span class="stepper"><button data-d="-1" aria-label="Una in meno">−</button><span class="num" id="ctrlSc">${c.sc}</span><button data-d="1" aria-label="Una in più">+</button></span></div>
        <div class="sheet-actions"><button class="btn ghost" data-close>Esci</button>${i ? '<button class="btn ghost" id="ctrlInd">Indietro</button>' : ""}<button class="btn prime" id="ctrlAv">${ultimo ? "Finito" : "Avanti"}</button></div>`;
      disegnaAmpolle(corpo);
      corpo.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", chiudiSheet));
    };
    passo();
    sh.addEventListener("click", async e => {
      const c = coda[i], b = e.target.closest("button"); if (!b) return;
      if (b.dataset.lv) { c.liv = b.dataset.lv; passo(); }
      else if (b.dataset.d) { c.sc = Math.max(0, c.sc + +b.dataset.d); corpo.querySelector("#ctrlSc").textContent = c.sc; }
      else if (b.id === "ctrlInd") { i--; passo(); }
      else if (b.id === "ctrlAv") {
        if (i < coda.length - 1) { i++; passo(); return; }
        b.disabled = true;
        try {
          let agg = 0, spesa = 0, aperte = 0;
          for (const r of coda) {
            const p = trova(S.prodotti, r.id); if (!p) continue;
            const x = { ...p, scorta: r.sc, livello: r.liv };
            if (r.liv === "finito") { const es = await impostaLivello(x, "finito", true); if (es === "spesa") spesa++; else aperte++; agg++; continue; }
            if ((p.scorta || 0) !== r.sc || p.livello !== r.liv) { await db.doc("prodotti/" + r.id).update({ scorta: r.sc, livello: r.liv }); agg++; }
          }
          await db.doc("config/casa").update({ controlloScorte: Date.now() });
          chiudiSheet();
          toast(`Test fatto: ${agg} aggiornati${aperte ? `, ${aperte} nuove aperte` : ""}${spesa ? `, ${spesa} in lista della spesa` : ""}`);
        } catch (er) { b.disabled = false; errore(er); }
      }
    });
  });
}

function vSgab() {
  const tab = S.sgab;
  let body;
  if (tab === "scorte") {
    const ps = S.prodotti.filter(sulloScaffale).sort((a, b) => LIVELLI_PRODOTTO.indexOf(b.livello) - LIVELLI_PRODOTTO.indexOf(a.livello) || String(a.tipo).localeCompare(b.tipo));
    const cella = p => { const sc = p.scorta || 0, minis = Math.min(sc, 3);
      return `<button class="slot" data-act="prodotto" data-id="${p.id}" aria-label="${esc(p.tipo)}: ${esc(p.livello)}, ${nomiScorta(sc)}">
        <span class="slot-amp">${ampolla(p, 5)}${sc ? `<span class="slot-minis">${Array.from({ length: minis }, () => ampolla(p, 2, "pieno", "mini")).join("")}${sc > 3 ? `<b class="num">+${sc - 3}</b>` : ""}</span>` : ""}</span>
        <span class="slot-n">${esc(p.tipo)}</span><span class="slot-l l-${LIVELLI_PRODOTTO.indexOf(p.livello)}">${esc(p.livello)}</span></button>`; };
    const mensole = []; for (let i = 0; i < ps.length; i += 3) mensole.push(ps.slice(i, i + 3));
    const ultimo = S.config && S.config.controlloScorte, finiti = S.prodotti.length - ps.length;
    body = `${avvisoControllo(Date.now())}${ps.length ? `<div class="scaffale">${mensole.map(m => `<div class="mensola">${m.map(cella).join("")}</div>`).join("")}</div><p class="muted small" style="margin:0">Tocca un'ampolla per cambiare livello, scorte e aspetto. Le ampolle piccole e chiuse sono le confezioni nuove.</p>` : finiti ? "" : `<div class="empty fr-dash">Lo sgabuzzino è vuoto. Aggiungi i prodotti che hai in casa: ogni prodotto diventa un'ampolla sulla mensola.</div>`}
    ${finiti ? `<p class="muted small" style="margin:0">${finiti === 1 ? "Un prodotto è finito e non è più sullo scaffale" : `${finiti} prodotti sono finiti e non sono più sullo scaffale`}: ${finiti === 1 ? "è" : "sono"} nella <button class="linkbtn" data-act="sgab" data-t="spesa">lista della spesa</button> e ${finiti === 1 ? "torna" : "tornano"} quando lo compri.</p>` : ""}
    <button class="btn" data-act="nuovoprodotto">Aggiungi prodotto</button>${ps.length ? `<p class="muted small" style="margin:0">${ultimo ? "Ultimo test: " + dataBreve(ultimo) + ". " : ""}<button class="linkbtn" data-act="controllo">Fai il test ora</button></p>` : ""}`;
  } else {
    const sp = [...S.spesa].sort((a, b) => (a.ts || 0) - (b.ts || 0));
    body = `${sp.length ? `<div class="list">${sp.map(x => `<label class="shop fr-stone"><input type="checkbox" id="spesa-${x.id}" data-act="comprato" data-id="${x.id}"><span class="sn">${esc(x.testo)}</span></label>`).join("")}</div>` : `<div class="empty fr-dash">La lista della spesa è vuota. Quando un prodotto sta finendo e non ci sono confezioni nuove, finisce qui da solo.</div>`}
    <button class="btn" data-act="nuovaspesa">Aggiungi alla lista</button>`;
  }
  return `<div class="seg fr-stone" role="group" aria-label="Sezione"><button data-act="sgab" data-t="scorte" aria-pressed="${tab === "scorte"}">Scorte</button><button data-act="sgab" data-t="spesa" aria-pressed="${tab === "spesa"}">Lista della spesa${S.spesa.length ? ` (${S.spesa.length})` : ""}</button></div>${body}`;
}

/* ---------- Pannelli ---------- */
function apriSheet(html, onMount) {
  chiudiSheet();
  const scrim = document.createElement("div");
  scrim.className = "scrim"; scrim.id = "scrim";
  scrim.innerHTML = `<div class="sheet fr-stone2" role="dialog" aria-modal="true">${html}</div>`;
  scrim.addEventListener("click", e => { if (e.target === scrim && !scrim.dataset.lock) chiudiSheet(); });
  document.body.appendChild(scrim);
  const sh = scrim.querySelector(".sheet");
  sh.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", chiudiSheet));
  if (onMount) onMount(sh, scrim);
}
function chiudiSheet() { const s = $("#scrim"); if (s) s.remove(); }
const radio = (name, opts, sel) => `<div class="radios">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${String(v) === String(sel) ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>`;
const val = (sh, n) => { const el = sh.querySelector(`[name="${n}"]:checked`) || sh.querySelector(`[name="${n}"]`); return el ? el.value : ""; };

/* ---------- Schermata d'ingresso ----------
   Compare sopra l'app a ogni apertura: intanto l'app sotto finisce di caricarsi, quindi entrare non costa attesa.
   L'eroe dell'ultima volta è già scelto: basta toccare "Entra". Si può spegnere dalle impostazioni (vale per questo telefono). */
const ingressoAttivo = () => { try { return localStorage.getItem("olw-ingresso") !== "no"; } catch (e) { return true; } };
function mostraIngresso() {
  if ($("#ingresso")) return;
  const ids = Object.keys(S.giocatori).sort((a, b) => (S.giocatori[a].ts || 0) - (S.giocatori[b].ts || 0));
  let sel = me && S.giocatori[me] ? me : null;
  const el = document.createElement("div"); el.id = "ingresso"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Ingresso");
  const stelle = Array.from({ length: 18 }, (_, i) => `<i class="ing-stella" style="left:${(i * 37) % 100}%;top:${(i * 53) % 46}%;animation-delay:${(i % 6) * .45}s"></i>`).join("");
  const card = id => { const g = S.giocatori[id], A = window.OLW_SPRITE && SP().ANIMALI, pet = g.pet && A && A[g.pet.specie] ? g.pet : null;
    return `<button class="ing-eroe${id === sel ? " on" : ""}" data-id="${id}" aria-pressed="${id === sel}">
      <span class="ing-fig">${g.pg ? `<canvas class="ing-cv" data-id="${id}" aria-hidden="true"></canvas>` : avatar(g)}${pet ? `<canvas class="ing-pet" data-specie="${pet.specie}" data-col="${pet.col | 0}" data-occhi="${esc(pet.occhi || "")}"${accAttr(pet)} aria-hidden="true"></canvas>` : ""}</span>
      <b>${esc(g.nome)}</b><span class="small">${esc(CLASSI[g.classe] || "")} · livello ${livelloDa(xpDi(id)).lv}</span></button>`; };
  el.innerHTML = `<div class="ing-cielo">${stelle}<img class="ing-castello" src="img/castello.webp" alt=""></div>
    <div class="ing-cont">
      <span class="ing-kick">Benvenuti nella dimora</span>
      <h1 class="ing-titolo">${esc((S.config && S.config.nome) || "Our little world")}</h1>
      <p class="ing-dom">Chi entra?</p>
      <div class="ing-eroi">${ids.map(card).join("")}</div>
      <button class="btn prime ing-entra" ${sel ? "" : "disabled"}>${sel ? "Entra come " + esc(nome(sel)) : "Scegli il tuo eroe"}</button>
      <button class="linkbtn ing-nuovo">Nuovo eroe</button>
    </div>`;
  document.body.appendChild(el);
  const entra = () => {
    if (!sel) return;
    if (sel !== me) { salvaEroe(sel); S.onboardingShown = true; }
    el.classList.add("via"); setTimeout(() => el.remove(), 380); render();
  };
  const aggiorna = () => { el.querySelectorAll(".ing-eroe").forEach(b => { b.classList.toggle("on", b.dataset.id === sel); b.setAttribute("aria-pressed", b.dataset.id === sel); }); const e = el.querySelector(".ing-entra"); e.disabled = !sel; e.textContent = sel ? "Entra come " + nome(sel) : "Scegli il tuo eroe"; };
  el.querySelectorAll(".ing-eroe").forEach(b => b.onclick = () => { if (sel === b.dataset.id) return entra(); sel = b.dataset.id; aggiorna(); });
  el.querySelector(".ing-entra").onclick = entra;
  el.querySelector(".ing-nuovo").onclick = () => { el.remove(); apriProfilo(null, !(me && S.giocatori[me])); };
  /* Le figure camminano sul posto non appena il catalogo dei pezzi è pronto. */
  if (window.OLW_SPRITE) SP().carica().then(() => {
    el.querySelectorAll("canvas.ing-cv").forEach(c => SP().anima(c, pgConUmore(c.dataset.id) || S.giocatori[c.dataset.id].pg, { riga: 2, scala: 3, fps: 7 }));
    el.querySelectorAll("canvas.ing-pet").forEach(c => SP().animaPet(c, petDa(c), { riga: 2, scala: 2, fps: 5 }));
  }).catch(() => {});
}
function apriChi() {
  const ids = Object.keys(S.giocatori);
  apriSheet(`<h2>Chi sta giocando?</h2>
    <p class="muted small" style="margin:0">Ogni telefono ricorda il suo eroe. Puoi cambiarlo quando vuoi toccando il nome in alto.</p>
    <div class="list">${ids.map(id => { const g = S.giocatori[id]; return `<button class="pick fr-stone2" data-pick="${id}">${avatar(g, "sm")}<span class="stack"><b>${esc(g.nome)}</b><span class="muted small">${esc(CLASSI[g.classe] || "")} · livello ${livelloDa(xpDi(id)).lv}</span></span></button>`; }).join("")}</div>
    <div class="sheet-actions"><button class="btn" id="nuovoEroe">Nuovo eroe</button>${me && S.giocatori[me] ? '<button class="btn ghost" data-close>Chiudi</button>' : ""}</div>`, (sh, scrim) => {
    if (!(me && S.giocatori[me])) scrim.dataset.lock = "1";
    sh.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { salvaEroe(b.dataset.pick); chiudiSheet(); render(); toast("Giochi come " + nome(me)); });
    sh.querySelector("#nuovoEroe").onclick = () => apriProfilo(null, !(me && S.giocatori[me]));
  });
}

/* ---------- Creatore del personaggio ---------- */
const SP = () => window.OLW_SPRITE, LPC = () => SP().catalogo();
const pezzoDi = (slot, id) => LPC().slot[slot].find(x => x.id === id);
/* Prezzo di un pezzo: alcune armi e scudi hanno un prezzo proprio (fasce 60 / 120 / 200), gli altri quello dello slot. */
const prezzoDi = (slot, id) => { const v = pezzoDi(slot, id); return (v && v.prezzo) || PREZZO[slot]; };
const pezzoOk = (slot, id, corpo) => { const v = pezzoDi(slot, id); return !!v && SP().compatibile(v, corpo); };
function convalida(pg) {
  /* Toglie o sostituisce i pezzi che non esistono per il corpo scelto. */
  const out = { ...pg };
  for (const slot of Object.keys(LPC().slot)) {
    const x = out[slot]; if (!x) continue;
    if (pezzoOk(slot, x.id, out.corpo)) continue;
    const s = (SOSTITUTI[slot] || []).find(i => pezzoOk(slot, i, out.corpo));
    out[slot] = s ? { id: s, col: x.col } : null;
  }
  return out;
}
function applicaKit(pg, classe, conCapelli) {
  const k = KIT[classe] || {}, out = { ...pg, classe };
  for (const slot of Object.keys(LPC().slot)) if (slot !== "capelli") out[slot] = k[slot] ? { ...k[slot] } : null;
  if (conCapelli || !out.capelli) out.capelli = { ...k.capelli };
  return convalida(out);
}
const pgIniziale = classe => applicaKit({ corpo: "female", pelle: "light", occhi: "brown", sopr: "thin" }, classe, true);
const hexColore = (mat, col) => { if (/^#/.test(col)) return col; try { return SP().hexDi(mat, col); } catch (e) { return "#8a8494"; } };
const MATERIALE_SLOT = { capelli: "hair", busto: "cloth", gambe: "cloth", scarpe: "cloth", mantello: "cloth", cappello: "cloth" };

function apriProfilo(id, obbligatorio) {
  const g = id ? S.giocatori[id] : {};
  const D = { nome: g.nome || "", sbloccati: [...(g.sbloccati || [])], pg: null, tab: "corpo", pet: g.pet ? { ...g.pet } : null };
  const aperto = SP().carica().then(() => {
    D.pg = g.pg ? convalida({ ...g.pg }) : pgIniziale(g.classe && CLASSI[g.classe] ? g.classe : "strega");
    if (!D.pg.classe) D.pg.classe = g.classe || "strega";
  });
  apriSheet(`<h2>${id ? "Il tuo eroe" : "Nuovo eroe"}</h2><p class="muted small" style="margin:0">Caricamento dei pezzi…</p>`, async (sh, scrim) => {
    if (obbligatorio) scrim.dataset.lock = "1";
    try { await aperto; } catch (e) { sh.innerHTML = `<h2>Eroe</h2><p class="err">Non riesco a caricare i pezzi del personaggio. Controlla la connessione e riprova.</p><div class="sheet-actions"><button class="btn ghost" data-close>Chiudi</button></div>`; console.error(e); return; }
    const monete = () => (id ? moneteDi(id) : 0);
    const xpAttuale = () => (id ? xpDi(id) : 0);
    const haPet = () => (g.sbloccati || []).some(k => k.startsWith("pet/"));
    let gratis = null; /* animale scelto in regalo in questa sessione: finché non salvi puoi cambiarlo */
    const regalo = () => livelloDa(xpAttuale()).lv >= LV_ANIMALE && !haPet();
    const possiede = (slot, i) => !prezzoDi(slot, i) || ((KIT[D.pg.classe] || {})[slot] || {}).id === i || D.sbloccati.includes(slot + "/" + i);
    const TAB = [["corpo", "Corpo"], ["capelli", "Capelli"], ["vestiti", "Vestiti"], ["extra", "Extra"], ["oggetti", "Oggetti"], ["animali", "Animali"]];
    sh.innerHTML = `<h2>${id ? "Il tuo eroe" : "Nuovo eroe"}</h2>
      <div class="field"><label for="cNome">Nome</label><input type="text" id="cNome" maxlength="24" value="${esc(D.nome)}"></div>
      <div class="field"><span class="lab">Classe</span><div class="cr-classi" id="cClassi"></div></div>
      <div class="cr-prev fr-dash"><canvas id="cPrev" aria-label="Anteprima del personaggio"></canvas><canvas id="cPetPrev" aria-label="Anteprima dell'animale"></canvas><button class="btn sm ghost" id="cGira" type="button">Gira</button></div>
      <div class="radios cr-tabs">${TAB.map(([k, l]) => `<label><input type="radio" name="tab" value="${k}" ${k === D.tab ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
      <div id="cPan" class="cr-pan"></div>
      <p class="err" id="pErr" hidden></p>
      <div class="sheet-actions">${obbligatorio ? (Object.keys(S.giocatori).length ? '<button class="btn ghost" id="pBack">Indietro</button>' : "") : '<button class="btn ghost" data-close>Annulla</button>'}<button class="btn prime" id="pSalva">Salva</button></div>`;
    const back = sh.querySelector("#pBack"); if (back) back.onclick = apriChi;
    let riga = 2, stop = null, tm = 0;
    let stopPet = null;
    const anteprima = () => { clearTimeout(tm); tm = setTimeout(() => { if (stop) stop(); stop = SP().anima(sh.querySelector("#cPrev"), D.pg, { riga, scala: 4 }); if (stopPet) stopPet(); const pc = sh.querySelector("#cPetPrev"); pc.hidden = !D.pet; if (D.pet) stopPet = SP().animaPet(pc, D.pet, { riga: riga === 1 ? 3 : 0, scala: 3 }); }, 40); };
    const classi = () => { sh.querySelector("#cClassi").innerHTML = Object.entries(CLASSI).map(([k, n]) => `<button type="button" class="cr-card${k === D.pg.classe ? " on" : ""}" data-classe="${k}" aria-pressed="${k === D.pg.classe}"><img src="img/classi/${k}.webp" alt="" loading="lazy"><b>${n}</b><span>${DESC_CLASSE[k]}</span></button>`).join(""); };
    const sw = (slot, mat, lista, cur) => `<div class="sws">${lista.map(c => `<button type="button" class="sw${c === cur ? " on" : ""}" data-for="${slot}" data-col="${esc(c)}" style="background:${hexColore(mat, c)}" title="${esc(c.replace(/_/g, " "))}" aria-label="${esc(c.replace(/_/g, " "))}"></button>`).join("")}</div>`;
    const colori = (slot, extra) => {
      const x = D.pg[slot]; if (!x) return "";
      const v = pezzoDi(slot, x.id); if (!v) return "";
      if (v.varianti) return `<div class="sws">${v.varianti.map(c => `<button type="button" class="sw${c === x.col ? " on" : ""}" data-for="${slot}" data-col="${esc(c)}" style="background:${HEX_VAR[c] || hexColore("cloth", c)}" title="${esc(nomeColore(c).trim() || c)}" aria-label="${esc(nomeColore(c).trim() || c)}"></button>`).join("")}</div>`;
      const m = v.materiale || MATERIALE_SLOT[slot]; if (!m || m === "eye" || !LPC().palette[m]) return "";
      const lista = Object.keys(LPC().palette[m].rampe);
      const libero = m === "metal" ? "" : `<label class="sw custom" title="Colore libero"><input type="color" data-for="${slot}" value="${/^#/.test(x.col || "") ? x.col : hexColore(m, x.col || LPC().palette[m].base)}"></label>`;
      return `<div class="sws">${lista.map(c => `<button type="button" class="sw${c === x.col ? " on" : ""}" data-for="${slot}" data-col="${esc(c)}" style="background:${hexColore(m, c)}" title="${esc(c.replace(/_/g, " "))}" aria-label="${esc(c.replace(/_/g, " "))}"></button>`).join("")}${libero}</div>`;
    };
    const blocco = (slot, titolo, { nessuno } = {}) => {
      const lista = LPC().slot[slot].filter(v => SP().compatibile(v, D.pg.corpo)), cur = D.pg[slot] && D.pg[slot].id;
      const chips = lista.map(v => { const ok = possiede(slot, v.id); return `<button type="button" class="opt${v.id === cur ? " on" : ""}${ok ? "" : " lock"}" data-slot="${slot}" data-id="${v.id}">${esc(v.nome)}${ok ? "" : ` <span class="prz">${ICON.coin()}<b class="num">${prezzoDi(slot, v.id)}</b></span>`}</button>`; }).join("");
      return `<div class="field"><span class="lab">${titolo}</span><div class="opts">${nessuno ? `<button type="button" class="opt${cur ? "" : " on"}" data-slot="${slot}" data-id="">Nessuno</button>` : ""}${chips}</div>${colori(slot)}</div>`;
    };
    const pannelloAnimali = () => {
      const A = SP().ANIMALI, cur = D.pet && D.pet.specie;
      const chips = Object.entries(A).map(([k, a]) => { const ok = D.sbloccati.includes("pet/" + k); return `<button type="button" class="opt${k === cur ? " on" : ""}${ok ? "" : " lock"}" data-pet="${k}">${a.nome}${ok ? "" : regalo() ? ` <span class="prz"><b>In regalo</b></span>` : ` <span class="prz">${ICON.coin()}<b class="num">${PREZZO.animale}</b></span>`}</button>`; }).join("");
      const mancano = Math.max(0, XP_SOGLIE[LV_ANIMALE - 1] - xpAttuale());
      const nota = regalo() ? `Hai raggiunto il livello ${LV_ANIMALE}: il tuo primo animale è un regalo, scegli quello che preferisci.` : !haPet() ? `Al livello ${LV_ANIMALE} scegli il tuo primo animale in regalo${mancano ? ` (ti mancano ${fmt(mancano)} XP)` : ""}. Intanto puoi comprarlo con le monete.` : "";
      const cols = cur ? `<div class="field"><span class="lab">${cur === "corvo" ? "Colore delle piume" : cur === "pipistrello" ? "Colore" : "Colore del pelo"}</span><div class="sws">${A[cur].colori.map((c, i) => `<button type="button" class="sw${(D.pet.col | 0) === i ? " on" : ""}" data-petcol="${i}" style="background:${A[cur].hex[c]}" title="${c}" aria-label="${c}"></button>`).join("")}</div></div>${A[cur].occhi ? `<div class="field"><span class="lab">Colore degli occhi</span><div class="sws"><button type="button" class="sw${D.pet.occhi ? "" : " on"}" data-petocc="" style="background:linear-gradient(135deg,#f2f0ee 50%,#2b2b33 50%)" title="Originali" aria-label="Originali"></button>${Object.entries(SP().OCCHI_PET).map(([k, t]) => `<button type="button" class="sw${D.pet.occhi === k ? " on" : ""}" data-petocc="${k}" style="background:${t[0]}" title="${k}" aria-label="${k}"></button>`).join("")}</div></div>` : ""}<div class="field"><label for="cPetNome">Nome dell'animale</label><input type="text" id="cPetNome" maxlength="20" value="${esc(D.pet.nome || "")}"></div>` : "";
      return `<div class="field"><span class="lab">Compagno di avventure</span><div class="opts"><button type="button" class="opt${cur ? "" : " on"}" data-pet="">Nessuno</button>${chips}</div></div>${cols}<p class="muted small" style="margin:0">${nota ? nota + " " : ""}Ne hai ${fmt(monete())} monete. L'animale ti accompagna e compare nella tua scheda e nel castello.</p>`;
    };
    const pannello = () => {
      const pg = D.pg, el = sh.querySelector("#cPan"); let h = "";
      if (D.tab === "corpo") h = `
        <div class="field"><span class="lab">Genere</span>${radio("corpo", [["female", "Femminile"], ["male", "Maschile"]], pg.corpo)}</div>
        <div class="field"><span class="lab">Carnagione</span>${sw("pelle", "body", PELLI, pg.pelle)}<div class="sws"><label class="sw custom" title="Colore libero"><input type="color" data-for="pelle" value="${/^#/.test(pg.pelle || "") ? pg.pelle : hexColore("body", pg.pelle || "light")}"></label></div></div>
        <div class="field"><span class="lab">Occhi</span>${sw("occhi", "eye", Object.keys(LPC().palette.eye.rampe), pg.occhi)}<div class="sws"><label class="sw custom" title="Colore libero"><input type="color" data-for="occhi" value="${/^#/.test(pg.occhi || "") ? pg.occhi : hexColore("eye", pg.occhi || "blue")}"></label></div></div>
        <div class="field"><span class="lab">Sopracciglia</span>${radio("sopr", [["thin", "Sottili"], ["thick", "Folte"]], pg.sopr || "thin")}</div>
        <div class="field"><span class="lab">Espressione preferita</span>${radio("faccia", Object.entries(SP().facce()).filter(([, f]) => f.scegli).map(([k, f]) => [k, f.nome]), pg.faccia || "neutral")}<span class="muted small">È la faccia di tutti i giorni. Cambia da sola quando finisci una missione, quando la stanza è sporca o quando l'altro eroe è nella stessa stanza.</span></div>
        ${blocco("orecchie", "Orecchie", { nessuno: true })}${blocco("corna", "Corna", { nessuno: true })}${blocco("coda", "Coda", { nessuno: true })}${blocco("ali", "Ali", { nessuno: true })}`;
      else if (D.tab === "capelli") h = blocco("capelli", "Stile dei capelli") + blocco("barba", "Barba e baffi", { nessuno: true });
      else if (D.tab === "vestiti") h = blocco("busto", "Busto") + blocco("gambe", "Gambe") + blocco("scarpe", "Scarpe") + blocco("mantello", "Mantello", { nessuno: true }) + blocco("cappello", "Cappello", { nessuno: true });
      else if (D.tab === "extra") h = blocco("accessorio", "Occhiali e orecchini", { nessuno: true }) + blocco("collo", "Collo", { nessuno: true }) + blocco("vita", "Cintura e fusciacca", { nessuno: true }) + blocco("braccia", "Guanti, bracciali e spalline", { nessuno: true }) + blocco("schiena", "Sulla schiena", { nessuno: true });
      else if (D.tab === "animali") h = pannelloAnimali();
      else h = blocco("arma", "Bastone, arma o attrezzo", { nessuno: true }) + blocco("scudo", "Scudo", { nessuno: true }) + `<p class="muted small" style="margin:0">Gli oggetti con le monete si comprano toccandoli. Ne hai ${fmt(monete())}.</p>`;
      el.innerHTML = h;
    };
    const tutto = () => { classi(); pannello(); anteprima(); };
    const cambia = f => { f(D.pg); D.pg = convalida(D.pg); pannello(); anteprima(); };
    tutto();
    sh.addEventListener("change", e => {
      const t = e.target;
      if (t.name === "tab") { D.tab = t.value; pannello(); }
      else if (t.name === "corpo") cambia(p => { p.corpo = t.value; });
      else if (t.name === "sopr") cambia(p => { p.sopr = t.value; });
      else if (t.name === "faccia") cambia(p => { p.faccia = t.value === "neutral" ? undefined : t.value; });
      else if (t.type === "color") cambia(p => { setCol(p, t.dataset.for, t.value); });
    });
    sh.addEventListener("input", e => { const t = e.target; if (t.type === "color") { setCol(D.pg, t.dataset.for, t.value); anteprima(); } });
    const setCol = (p, slot, c) => { if (slot === "pelle" || slot === "occhi") p[slot] = c; else if (p[slot]) p[slot] = { ...p[slot], col: c }; };
    const acquista = (chiave, nomePezzo, prezzo, poi) => {
      if (!id) { toast("Lo compri dopo aver creato l'eroe, con le monete guadagnate"); return; }
      if (monete() < prezzo) { toast(`Ti servono ${prezzo} monete: ne hai ${fmt(monete())}`); return; }
      conferma("Comprare questo pezzo?", `${esc(nomePezzo)} costa ${fmt(prezzo)} monete. Te ne restano ${fmt(monete() - prezzo)}.`, "Compra", async () => {
        try {
          await db.collection("riscatti").add({ nome: "Negozio: " + nomePezzo, costo: prezzo, giocatore: id, ts: Date.now(), consegnato: true, negozio: true });
          D.sbloccati.push(chiave); await db.doc("giocatori/" + id).update({ sbloccati: D.sbloccati });
          toast("Comprato: " + nomePezzo); poi();
        } catch (er) { errore(er); }
      });
    };
    sh.addEventListener("input", e => { if (e.target.id === "cPetNome" && D.pet) D.pet.nome = e.target.value; });
    sh.addEventListener("click", e => {
      const pb = e.target.closest("[data-pet]"), pc = e.target.closest("[data-petcol]"), po = e.target.closest("[data-petocc]");
      if (pb) {
        const k = pb.dataset.pet;
        if (!k) { D.pet = null; pannello(); anteprima(); return; }
        const metti = () => { D.pet = { specie: k, col: D.pet && D.pet.specie === k ? D.pet.col : 0, occhi: D.pet && D.pet.specie === k ? D.pet.occhi || "" : "", nome: (D.pet && D.pet.nome) || "" }; pannello(); anteprima(); };
        if (D.sbloccati.includes("pet/" + k)) metti();
        else if (regalo()) { if (gratis) D.sbloccati = D.sbloccati.filter(x => x !== "pet/" + gratis); gratis = k; D.sbloccati.push("pet/" + k); metti(); toast("Il tuo primo animale! Salva per tenerlo"); }
        else acquista("pet/" + k, SP().ANIMALI[k].nome, PREZZO.animale, metti);
        return;
      }
      if (pc) { D.pet = { ...D.pet, col: +pc.dataset.petcol }; pannello(); anteprima(); return; }
      if (po) { D.pet = { ...D.pet, occhi: po.dataset.petocc }; pannello(); anteprima(); return; }
      const cl = e.target.closest("[data-classe]"), op = e.target.closest(".opt"), co = e.target.closest(".sw[data-col]");
      if (cl) { D.pg = applicaKit(D.pg, cl.dataset.classe, false); tutto(); return; }
      if (co) { cambia(p => setCol(p, co.dataset.for, co.dataset.col)); return; }
      if (e.target.closest("#cGira")) { riga = [2, 1, 0, 3][([2, 1, 0, 3].indexOf(riga) + 1) % 4]; anteprima(); return; }
      if (!op) return;
      const slot = op.dataset.slot, pid = op.dataset.id;
      if (!pid) { cambia(p => { p[slot] = null; }); return; }
      if (!possiede(slot, pid)) {
        const v = pezzoDi(slot, pid), c = prezzoDi(slot, pid);
        if (!id) { toast("Lo compri dopo aver creato l'eroe, con le monete guadagnate"); return; }
        if (monete() < c) { toast(`Ti servono ${c} monete: ne hai ${fmt(monete())}`); return; }
        conferma("Comprare questo pezzo?", `${esc(v.nome)} costa ${fmt(c)} monete. Te ne restano ${fmt(monete() - c)}.`, "Compra", async () => {
          try {
            await db.collection("riscatti").add({ nome: "Negozio: " + v.nome, costo: c, giocatore: id, ts: Date.now(), consegnato: true, negozio: true });
            D.sbloccati.push(slot + "/" + pid); await db.doc("giocatori/" + id).update({ sbloccati: D.sbloccati });
            toast("Comprato: " + v.nome); cambia(p => { p[slot] = { id: pid, col: (p[slot] && p[slot].col) || null }; });
          } catch (er) { errore(er); }
        });
        return;
      }
      const v = pezzoDi(slot, pid), prima = D.pg[slot];
      cambia(p => { p[slot] = { id: pid, col: prima && prima.col && (v.varianti ? v.varianti.includes(prima.col) : true) ? prima.col : (KIT[p.classe] && KIT[p.classe][slot] && KIT[p.classe][slot].id === pid ? KIT[p.classe][slot].col : null) }; });
    });
    sh.querySelector("#pSalva").onclick = async () => {
      const n = sh.querySelector("#cNome").value.trim();
      if (!n) { const e = sh.querySelector("#pErr"); e.textContent = "Scrivi un nome per l'eroe."; e.hidden = false; return; }
      try {
        const dati = { nome: n, classe: D.pg.classe, pg: D.pg, sbloccati: D.sbloccati, pet: D.pet || null };
        if (id) await db.doc("giocatori/" + id).update(dati);
        else { const ref = db.collection("giocatori").doc(); await ref.set({ ...dati, ts: Date.now(), archivio: {} }); salvaEroe(ref.id); }
        if (stop) stop(); if (stopPet) stopPet(); chiudiSheet(); render(); toast(id ? "Eroe aggiornato" : "Benvenuto, " + n);
      } catch (e) { errore(e); }
    };
    scrim.addEventListener("remove", () => stop && stop());
  });
}

const FREQ_PRESET = [3, 7, 14, 30, 60, 90, 180, 365];
function formFaccenda(f, modo) {
  const rs = [...stanze(), "Tutta la casa"];
  const oggi = new Date().toISOString().slice(0, 10);
  const tipo = f ? f.tipo : (modo === "extra" ? "occasionale" : "ricorrente");
  const titolo = modo === "extra" ? "Faccenda fuori lista" : f ? "Modifica faccenda" : "Nuova faccenda";
  const lastNow = f ? infoFaccenda(f, ultimeComp(), Date.now()).last : 0;
  const freqIniz = f && f.freq ? f.freq : 7;
  apriSheet(`<h2>${titolo}</h2>
    ${modo === "extra" ? '<p class="muted small" style="margin:0">Se la faccenda è già nel registro, usa il suo pulsante Fatta: anche in anticipo, fa ripartire la scadenza.</p>' : ""}
    <div class="field"><label for="fNome">Nome</label><input type="text" id="fNome" name="nome" maxlength="60" value="${esc(f ? f.nome : "")}"></div>
    <div class="field"><label for="fStanza">Stanza</label><select id="fStanza" name="stanza">${rs.map(r => `<option ${f && f.stanza === r ? "selected" : ""}>${esc(r)}</option>`).join("")}</select></div>
    <div class="field"><label for="fMin">Durata in minuti</label><input type="number" id="fMin" name="minuti" min="1" max="1440" inputmode="numeric" value="${f ? f.minuti : 15}"></div>
    <div class="field"><span class="lab">Difficoltà</span>${radio("diff", [1, 2, 3, 4, 5].map(n => [n, n]), f ? f.diff : 2)}</div>
    <div class="field"><span class="lab">Sbatti</span>${radio("sbatti", [1, 2, 3, 4, 5].map(n => [n, n]), f ? f.sbatti : 3)}<span class="muted small">1 = nessun problema, 5 = farei qualsiasi altra cosa</span></div>
    ${modo === "extra" ? "" : `<div class="field"><span class="lab">Tipo</span>${radio("tipo", [["ricorrente", "Ricorrente"], ["occorrenza", "All'occorrenza"], ["occasionale", "Una volta"]], tipo)}</div>
    <div id="fRic" class="field${tipo === "ricorrente" ? "" : " bloccato"}">
      <span class="lab">Ogni quanti giorni</span><span class="muted small" id="fRicNota"${tipo === "ricorrente" ? ' style="display:none"' : ""}>Bloccato: solo le faccende ricorrenti hanno una scadenza.</span>${radio("freqQ", [[3, "3"], [7, "7"], [14, "14"], [30, "30"], [60, "60"], [90, "90"], [180, "180"], [365, "365"], ["altro", "Altro…"]], FREQ_PRESET.includes(freqIniz) ? freqIniz : "altro")}
      <div id="fFreqAltroBox" style="margin-top:6px${FREQ_PRESET.includes(freqIniz) ? ";display:none" : ""}"><label for="fFreqAltro" class="lab">Scrivi tu i giorni</label><input type="number" id="fFreqAltro" name="freqAltro" min="1" max="3650" inputmode="numeric" placeholder="es. 10" value="${FREQ_PRESET.includes(freqIniz) ? "" : freqIniz}"></div>
      <label for="fUlt" class="lab" style="margin-top:6px">Ultima volta fatta</label><input type="date" id="fUlt" name="ultima" value="${f && lastNow ? new Date(lastNow).toISOString().slice(0, 10) : oggi}" max="${oggi}">
    </div>`}
    <div class="preview"><span class="muted" id="fCat">Categoria</span><span class="pts num" id="fPts">0</span></div>
    <p class="err" id="fErr" hidden></p>
    <div class="sheet-actions">${f ? '<button class="btn ghost" id="fDel">Elimina</button>' : ""}<button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="fSalva">${modo === "extra" ? "Segna come fatta" : "Salva"}</button></div>`, sh => {
    const upd = () => {
      const m = +sh.querySelector("#fMin").value || 0, s = +val(sh, "sbatti");
      sh.querySelector("#fPts").textContent = m > 0 ? puntiBase(m, +val(sh, "diff"), s) + " punti" : "–";
      sh.querySelector("#fCat").textContent = "Categoria: " + CAT[categoria({ minuti: m, sbatti: s })].nome;
      const ric = sh.querySelector("#fRic");           /* i giorni restano visibili ma bloccati se la faccenda non è ricorrente */
      if (ric) { const on = val(sh, "tipo") === "ricorrente"; ric.classList.toggle("bloccato", !on); ric.querySelectorAll("input").forEach(i => { i.disabled = !on; }); sh.querySelector("#fRicNota").style.display = on ? "none" : ""; const box = sh.querySelector("#fFreqAltroBox"); if (box) box.style.display = val(sh, "freqQ") === "altro" ? "" : "none"; }
    };
    sh.addEventListener("input", upd); sh.addEventListener("change", upd); upd();
    const del = sh.querySelector("#fDel");
    if (del) del.onclick = () => {
      if (del.dataset.ok) { db.doc("faccende/" + f.id).update({ attiva: false }).then(() => { chiudiSheet(); toast("Faccenda eliminata"); }, errore); return; }
      del.dataset.ok = "1"; del.textContent = "Tocca di nuovo per eliminare"; del.classList.add("danger");
    };
    sh.querySelector("#fSalva").onclick = async () => {
      const nomeF = sh.querySelector("#fNome").value.trim(), minuti = Math.round(+sh.querySelector("#fMin").value);
      const err = sh.querySelector("#fErr");
      if (!nomeF) { err.textContent = "Scrivi il nome della faccenda."; err.hidden = false; return; }
      if (!(minuti > 0)) { err.textContent = "Indica quanti minuti ci vogliono, almeno 1."; err.hidden = false; return; }
      const dati = { nome: nomeF, stanza: sh.querySelector("#fStanza").value, minuti, diff: +val(sh, "diff"), sbatti: +val(sh, "sbatti") };
      try {
        if (modo === "extra") {
          const now = Date.now();
          const ref = await db.collection("faccende").add({ ...dati, tipo: "occasionale", freq: null, base: now, ultima: now, attiva: false });
          const punti = puntiBase(dati.minuti, dati.diff, dati.sbatti);
          const cref = await db.collection("completamenti").add({ faccendaId: ref.id, nome: dati.nome, stanza: dati.stanza, minuti: dati.minuti, giocatori: [me], punti, ts: now, annullato: false, extra: true, prevUltima: 0 });
          chiudiSheet(); toast(`+${punti} punti per la faccenda extra`, { label: "Annulla", fn: () => annulla(cref.id) }); return;
        }
        const t = val(sh, "tipo");
        let giorni = null;
        if (t === "ricorrente") {
          giorni = val(sh, "freqQ") === "altro" ? Number(sh.querySelector("#fFreqAltro").value) : +val(sh, "freqQ");
          if (!Number.isInteger(giorni) || giorni < 1 || giorni > 3650) { err.textContent = "Scrivi ogni quanti giorni, con un numero intero da 1 a 3650."; err.hidden = false; return; }
        }
        dati.tipo = t; dati.freq = giorni;
        const u = sh.querySelector("#fUlt");
        if (t === "ricorrente" && u && u.value && u.value !== (lastNow ? new Date(lastNow).toISOString().slice(0, 10) : oggi)) { const d = Date.parse(u.value + "T12:00:00"); dati.base = d; dati.ultima = d; }
        if (f) await db.doc("faccende/" + f.id).update(dati);
        else await db.collection("faccende").add({ ...dati, base: dati.base || Date.now(), attiva: true });
        chiudiSheet(); toast(f ? "Faccenda aggiornata" : "Faccenda aggiunta");
      } catch (e) { errore(e); }
    };
  });
}

async function completa(f, chi) {
  const now = Date.now();
  const i = infoFaccenda(f, ultimeComp(), now);
  const mg = missioneGiorno(now), bonus = !!(mg && !mg.fatta && mg.id === f.id);
  const punti = bonus ? Math.round(i.punti * (1 + BONUS_GIORNO)) : i.punti;
  try {
    /* Bonus: missione passata (le monete vanno a chi l'ha passata) e pozione (+50% di monete a chi l'ha attiva). */
    const trasf = [], pas = f.passata && f.passata.a && chi.includes(f.passata.a) && !chi.includes(f.passata.da) ? f.passata : null;
    if (pas) {
      trasf.push((await db.collection("riscatti").add({ nome: `Monete a ${nome(pas.da)}: ${f.nome}`, costo: punti, giocatore: pas.a, ts: now, consegnato: true, negozio: true, trasferimento: true })).id);
      trasf.push((await db.collection("riscatti").add({ nome: `Missione passata a ${nome(pas.a)}: ${f.nome}`, costo: -punti, giocatore: pas.da, ts: now, consegnato: true, negozio: true, trasferimento: true })).id);
    }
    const pozioni = [];
    for (const g of chi) if (S.giocatori[g] && S.giocatori[g].pozione) {
      const extra = Math.round(punti * 0.5), dest = pas && g === pas.a ? pas.da : g;
      trasf.push((await db.collection("riscatti").add({ nome: "Pozione del bonus: " + f.nome, costo: -extra, giocatore: dest, ts: now, consegnato: true, negozio: true, trasferimento: true })).id);
      await db.doc("giocatori/" + g).update({ pozione: false }); pozioni.push(g);
    }
    const ref = await db.collection("completamenti").add({ faccendaId: f.id, nome: f.nome, stanza: f.stanza, minuti: f.minuti, giocatori: chi, punti, ts: now, annullato: false, extra: false, prevUltima: f.ultima || 0, bonus, prevDaFare: f.daFareDa ? { da: f.daFareDa, ts: f.daFareTs || 0 } : null, trasf, pozioni, prevPassata: f.passata || null, prevRinvio: f.rinvio || 0 });
    if (bonus) await db.doc("config/casa").update({ missioneGiorno: { ...S.config.missioneGiorno, fatta: true, fattaDa: chi } });
    const upd = { ultima: now };
    if (f.tipo === "occasionale") upd.attiva = false;
    if (f.prenDa) { upd.prenDa = null; upd.prenFino = 0; }
    if (f.daFareDa) { upd.daFareDa = null; upd.daFareTs = 0; }
    if (f.passata) upd.passata = null;
    if (f.rinvio) upd.rinvio = 0;
    await db.doc("faccende/" + f.id).update(upd);
    if (bonus) festa(`Missione del giorno compiuta! +${punti}`);
    if (pas) toast(`${nome(pas.a)} prende l'esperienza, ${nome(pas.da)} le monete`);
    toast(`+${punti} · ${f.nome}`, { label: "Annulla", fn: () => annulla(ref.id) });
  } catch (e) { errore(e); }
}
async function annulla(cid) {
  try {
    const cs = await db.doc("completamenti/" + cid).get(); if (!cs.exists) return;
    const c = cs.data(); if (c.annullato) return;
    await db.doc("completamenti/" + cid).update({ annullato: true });
    for (const r of c.trasf || []) await db.doc("riscatti/" + r).delete().catch(() => {});
    for (const g of c.pozioni || []) await db.doc("giocatori/" + g).update({ pozione: true }).catch(() => {});
    const f = S.faccende.find(x => x.id === c.faccendaId);
    if (f && !c.extra) {
      const upd = {};
      if (f.ultima === c.ts) upd.ultima = c.prevUltima || 0;
      if (f.tipo === "occasionale") upd.attiva = true;
      if (c.prevDaFare && !f.daFareDa) { upd.daFareDa = c.prevDaFare.da; upd.daFareTs = c.prevDaFare.ts; }
      if (c.prevPassata && !f.passata) upd.passata = c.prevPassata;
      if (c.prevRinvio && !f.rinvio) upd.rinvio = c.prevRinvio;
      if (Object.keys(upd).length) await db.doc("faccende/" + f.id).update(upd);
    }
    const mg = S.config && S.config.missioneGiorno;
    if (c.bonus && mg && mg.id === c.faccendaId && mg.giorno === oggiKey(c.ts)) await db.doc("config/casa").update({ missioneGiorno: { ...mg, fatta: false, fattaDa: null } });
    toast("Completamento annullato");
  } catch (e) { errore(e); }
}

function apriInsieme(f) {
  const ids = Object.keys(S.giocatori);
  const i = infoFaccenda(f, ultimeComp(), Date.now());
  apriSheet(`<h2>Fatta insieme</h2>
    <div class="preview"><span class="muted">${esc(f.nome)}</span><span class="pts num">+${i.punti} a testa</span></div>
    <div class="field"><span class="lab">Chi l'ha fatta</span><div class="radios">${ids.map(id => `<label><input type="checkbox" name="chi" value="${id}" ${id === me ? "checked" : ""}><span>${esc(nome(id))}</span></label>`).join("")}</div></div>
    <p class="err" id="cErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="cOk">Missione compiuta</button></div>`, sh => {
    sh.querySelector("#cOk").onclick = async () => {
      const chi = [...sh.querySelectorAll('[name="chi"]:checked')].map(x => x.value);
      if (!chi.length) { const e = sh.querySelector("#cErr"); e.textContent = "Scegli almeno un eroe."; e.hidden = false; return; }
      chiudiSheet(); await completa(f, chi);
    };
  });
}

/* Voci dei bonus nel menu ⋯ di una missione. */
function azioniBonus(f) {
  const a = altroEroe(), out = [], p = f.passata && f.passata.a ? f.passata : null, cnt = k => bonusDi(me, k) ? ` · ne hai ${bonusDi(me, k)}` : ` · ${BONUS[k].prezzo} monete`;
  if (p && p.a === me) out.push(`<button class="btn" id="mRifiuta">Rifiuta la missione · ${BONUS.passa.prezzo} monete</button>`);
  else if (p && p.da === me) out.push(`<button class="btn" id="mRiprendi">Riprendi la missione (il bonus non torna)</button>`);
  else if (a && categoria(f) === "sbatti") out.push(`<button class="btn" id="mPassa">Passa a ${esc(nome(a))}${cnt("passa")}</button>`);
  if (f.tipo === "ricorrente" && f.freq) out.push(`<button class="btn" id="mRinvia">Rinvia di un giorno${cnt("rinvio")}</button>`);
  return out.join("");
}
function apriMenu(f) {
  const ids = Object.keys(S.giocatori);
  apriSheet(`<h2>${esc(f.nome)}</h2>
    <div class="list">
      <button class="btn" id="mDaFare">${f.daFareDa ? "Togli da fare" : "Segna da fare"}</button>
      ${azioniBonus(f)}
      ${ids.length > 1 ? '<button class="btn" id="mIns">Fatta insieme a un altro eroe</button>' : ""}
      <button class="btn" id="mMod">Modifica faccenda</button>
      <button class="btn ghost" data-close>Chiudi</button>
    </div>`, sh => {
    const ins = sh.querySelector("#mIns"); if (ins) ins.onclick = () => apriInsieme(f);
    const bb = (sel, fn) => { const el = sh.querySelector(sel); if (el) el.onclick = () => { chiudiSheet(); fn(); }; };
    bb("#mPassa", () => conBonus("passa", () => passaMissione(f)));
    bb("#mRinvia", () => conBonus("rinvio", () => rinviaFaccenda(f)));
    bb("#mRifiuta", () => rifiutaMissione(f));
    bb("#mRiprendi", () => db.doc("faccende/" + f.id).update({ passata: null }).then(() => toast("Missione ripresa"), errore));
    sh.querySelector("#mDaFare").onclick = () => {
      const toglie = !!f.daFareDa;
      db.doc("faccende/" + f.id).update(toglie ? { daFareDa: null, daFareTs: 0 } : { daFareDa: me, daFareTs: Date.now() })
        .then(() => { chiudiSheet(); toast(toglie ? "Non è più da fare" : "Segnata da fare"); }, errore);
    };
    sh.querySelector("#mMod").onclick = () => formFaccenda(f);
  });
}

/* Scelta della dimora: quelle sbloccate si scelgono, le altre mostrano il livello o "in arrivo". */
function scelteDimora() {
  const lv = livelloDa(xpDi(me)).lv, cur = dimoraMia();
  return `<div class="radios dimore">${Object.entries(DIMORE).map(([k, n]) => { const corto = n.replace(/^(Il |La |L')/, ""), ok = dimoraSbloccata(k), pronta = !!SKIN[k], liv = LV_DIMORA[k];
    return ok ? `<label><input type="radio" name="dimora" value="${k}" ${k === cur ? "checked" : ""}><span>${esc(corto)}</span></label>`
      : `<span class="dim-chiusa" title="${pronta ? "Si sblocca al livello " + liv : "In arrivo"}">${esc(corto)} <small>${lv >= liv && !pronta ? "in arrivo" : "liv. " + liv}</small></span>`; }).join("")}</div>`;
}
/* ---------- Notifiche (Web Push, anche ad app chiusa) ----------
   Ogni telefono salva in Supabase (collezione "push") il suo indirizzo di notifica e le sue scelte; una funzione sul server
   (supabase/notifiche) le controlla ogni pochi minuti e manda a ciascun eroe solo le sue. Le scelte sono per telefono. */
const VAPID_PUB = "BIuHiP8_R3eUQhsJTrDZV81KFqWMV6CvM85s-EqQd6ss5iA-vIQod2KL63nd2mdt51gdQa1N-zP3l3KDvQx7tk0";
const PUSH_BASE = { on: false, missione: { on: true, ora: "09:00" }, scadenza: { on: true, ora: "18:00" }, mosse: true,
  sfide: { proposta: true, risposta: true, ultimo: true, esito: true }, silenzio: { on: true, da: "22:30", a: "07:30" } };
const pushPossibile = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
function idTelefono() { try { let d = localStorage.getItem("olw-dev"); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem("olw-dev", d); } return d; } catch (e) { return "tel"; } }
const pushDocId = () => me + "_" + idTelefono();
const unisci = (b, x) => { const o = { ...b }; for (const k of Object.keys(x || {})) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? unisci(b[k], x[k]) : x[k]; return o; };
const b64Uint8 = b => { const p = "=".repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function pushPrefs() {
  if (!db || !me) return unisci(PUSH_BASE, {});
  try { const d = await db.doc("push/" + pushDocId()).get(); return unisci(PUSH_BASE, d.exists ? d.data().prefs : {}); } catch (e) { return unisci(PUSH_BASE, {}); }
}
async function pushIscrivi(prefs) {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  const chiave = b64Uint8(VAPID_PUB);
  /* Un'iscrizione fatta con un'altra chiave (per esempio quella di un altro progetto) viene rifiutata dal servizio push con errore 403: la rifaccio con la chiave giusta. */
  if (sub) { const k = sub.options && sub.options.applicationServerKey, a = k ? new Uint8Array(k) : null; if (!a || a.length !== chiave.length || a.some((v, i) => v !== chiave[i])) { try { await sub.unsubscribe(); } catch (e) {} sub = null; } }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chiave });
  await db.doc("push/" + pushDocId()).set({ eroe: me, tel: idTelefono(), sub: sub.toJSON(), prefs, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Rome", ts: Date.now() });
}
async function pushSpegni() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { console.error("push", e); }
  try { await db.doc("push/" + pushDocId()).delete(); } catch (e) { console.error("push", e); }
}
/* All'apertura: se le notifiche sono accese, rinnova l'indirizzo (può cambiare) e le scelte. */
async function pushRinnova() {
  if (!pushPossibile() || !db || !me || !S.giocatori[me] || Notification.permission !== "granted") return;
  try { const pr = await pushPrefs(); if (pr.on) await pushIscrivi(pr); } catch (e) { console.error("push", e); }
}
async function apriNotifiche() {
  if (!pushPossibile()) { toast("Questo telefono non supporta le notifiche dell'app"); return; }
  const pr = await pushPrefs(), sfi = pr.sfide, sil = pr.silenzio;
  const blocc = Notification.permission === "denied";
  const sw = (id, on, testo, extra = "") => `<label class="rst"><input type="checkbox" id="${id}" ${on ? "checked" : ""}> <span>${testo}</span></label>${extra}`;
  const ora = (id, v, lab) => `<label class="ora-lab" for="${id}">${lab}<input type="time" id="${id}" value="${v}"></label>`;
  apriSheet(`<h2>Notifiche</h2>
    <p class="muted small" style="margin:0">Arrivano anche ad app chiusa. Ricevi solo le tue, ${esc(nome(me))}: le scelte valgono per questo telefono.</p>
    ${blocc ? `<div class="notice fr-stone small">Le notifiche sono bloccate per questo sito. Sbloccale dalle impostazioni del browser (lucchetto accanto all'indirizzo → Notifiche), poi riapri qui.</div>` : ""}
    <div class="field">${sw("nOn", pr.on && !blocc, "<b>Notifiche su questo telefono</b>")}</div>
    <div id="nCorpo" class="${pr.on && !blocc ? "" : "bloccato"}">
      <div class="field"><span class="lab">Missione del giorno</span>${sw("nMis", pr.missione.on, "Ricordami la missione di oggi")}${ora("nMisOra", pr.missione.ora, "A che ora")}</div>
      <div class="field"><span class="lab">Faccende in scadenza</span>${sw("nSca", pr.scadenza.on, "Avvisami il giorno prima della scadenza")}${ora("nScaOra", pr.scadenza.ora, "A che ora")}</div>
      <div class="field"><span class="lab">L'altra persona</span>${sw("nMos", pr.mosse, "Quando completa una faccenda")}</div>
      <div class="field"><span class="lab">Sfide</span>
        ${sw("nSfP", sfi.proposta, "Qualcuno mi sfida")}${sw("nSfR", sfi.risposta, "Sfida accettata o rifiutata")}${sw("nSfU", sfi.ultimo, "Ultimo giorno della sfida")}${sw("nSfE", sfi.esito, "Esito e premio")}</div>
      <div class="field"><span class="lab">Ore di silenzio</span>${sw("nSil", sil.on, "Non disturbarmi di notte (le notifiche aspettano la mattina)")}
        <div class="row-actions">${ora("nSilDa", sil.da, "Dalle")}${ora("nSilA", sil.a, "Alle")}</div></div>
    </div>
    <div class="sheet-actions"><button class="btn ghost" data-close>Chiudi</button><button class="btn prime" id="nSalva">Salva</button></div>`, sh => {
    const g = id => sh.querySelector("#" + id), c = id => g(id).checked;
    const leggi = () => ({ on: c("nOn"), missione: { on: c("nMis"), ora: g("nMisOra").value || "09:00" }, scadenza: { on: c("nSca"), ora: g("nScaOra").value || "18:00" }, mosse: c("nMos"),
      sfide: { proposta: c("nSfP"), risposta: c("nSfR"), ultimo: c("nSfU"), esito: c("nSfE") }, silenzio: { on: c("nSil"), da: g("nSilDa").value || "22:30", a: g("nSilA").value || "07:30" } });
    const blocca = on => { g("nCorpo").classList.toggle("bloccato", !on); g("nCorpo").querySelectorAll("input").forEach(i => { i.disabled = !on; }); };
    blocca(c("nOn"));
    g("nOn").onchange = async e => {
      if (!e.target.checked) { blocca(false); return; }
      let perm = Notification.permission;
      if (perm === "default") perm = await Notification.requestPermission();
      if (perm !== "granted") { e.target.checked = false; blocca(false); toast("Senza il permesso le notifiche non possono arrivare"); return; }
      blocca(true);
    };
    g("nSalva").onclick = async () => {
      const nuove = leggi();
      try {
        if (nuove.on) { if (Notification.permission !== "granted") { toast("Serve il permesso per le notifiche"); return; } await pushIscrivi(nuove); }
        else await pushSpegni();
        chiudiSheet(); toast(nuove.on ? "Notifiche attive su questo telefono" : "Notifiche spente su questo telefono");
      } catch (e) { console.error("push", e); toast("Non sono riuscita ad attivare le notifiche (" + [e && e.name, e && (e.code || e.message)].filter(Boolean).join(": ").slice(0, 120) + ")"); }
    };
  });
}
function apriImpostazioni() {
  const cfg = S.config || {};
  apriSheet(`<h2>La casa</h2>
    <div class="field"><label for="sNome">Nome della casa</label><input type="text" id="sNome" maxlength="40" value="${esc(cfg.nome || "Our little world")}"></div>
    <div class="field"><span class="lab">La tua dimora</span>${scelteDimora()}<span class="muted small">La vedi solo tu: ${esc(nome(altroEroe()) || "l'altro eroe")} sceglie la sua. Le altre si sbloccano salendo di livello; la pianta resta la stessa.</span></div>
    <div class="field"><span class="lab">Pianta della casa</span><button class="btn" id="sPianta">Apri la pianta</button><span class="muted small">Le tue stanze vere, disegnate in piccolo. Valgono per ogni dimora.</span></div>
    <div class="field"><label for="sStanza">Aggiungi una stanza</label><div class="row-actions"><input type="text" id="sStanza" maxlength="30" style="flex:1;min-width:0;background:var(--ink);border:1px solid var(--seam);border-radius:10px;padding:10px 12px"><button class="btn" id="sAdd">Aggiungi</button></div><span class="muted small">${esc(stanze().join(", "))}</span></div>
    <div class="field"><span class="lab">Faccende classiche</span><button class="btn" id="sCat">Aggiungi dall'elenco</button><span class="muted small">Le faccende più comuni, già pronte: scegli quali tenere e regola tempo, difficoltà, sbatti e frequenza.</span></div>
    <div class="field"><span class="lab">Notifiche</span><button class="btn" id="sNotifiche">Scegli le notifiche</button><span class="muted small">Missione del giorno, scadenze, mosse dell'altra persona e sfide, anche ad app chiusa.</span></div>
    <div class="field"><span class="lab">Crediti</span><button class="btn ghost" id="sCrediti">Chi ha disegnato i personaggi</button></div>
    <div class="field"><span class="lab">Dati</span><div class="row-actions"><button class="btn" id="sCsv">Scarica i dati (CSV)</button><button class="btn ghost danger" id="sReset">Reset</button></div><span class="muted small">Il CSV contiene faccende, missioni fatte, punti, premi e spesa. "Reset" riporta l'app a come nuova.</span></div>
    <div class="field"><span class="lab">Schermata d'ingresso</span><label class="rst"><input type="checkbox" id="sIngresso" ${ingressoAttivo() ? "checked" : ""}> <span>Mostrala a ogni apertura su questo telefono</span></label></div>
    <div class="field"><span class="lab">Codice invito</span><div class="row-actions" style="align-items:center"><b style="user-select:all;-webkit-user-select:all;flex:1;letter-spacing:.08em">${esc(casa ? casa.codice : "")}</b><button class="btn sm" id="sCodice">Copia</button></div><span class="muted small">Mandalo a chi abita con te: lo scrive in "Entra con un codice" ed entra in questa casa. Gli altri non vedono i vostri dati.</span></div>
    <div class="field"><span class="lab">Privacy</span><span class="muted small">I dati di ogni casa sono separati: un'altra casa non può leggerli. Chi gestisce l'app può però vedere tutto dal pannello del registro dati: email degli account, nomi, faccende e punteggi. Non c'è altro che venga raccolto.</span></div>
    <div class="field"><span class="lab">Versione</span><span class="muted small">Our little world ${VERSIONE_APP}</span></div>
    <div class="field"><span class="lab">Account</span><div class="row-actions" style="align-items:center"><span class="muted small" style="flex:1;min-width:0;overflow-wrap:anywhere">${esc(utente ? utente.email : "")}</span><button class="btn sm ghost" id="sEsci">Esci</button></div></div>
    <div class="sheet-actions"><button class="btn ghost" data-close>Chiudi</button><button class="btn prime" id="sSalva">Salva</button></div>`, sh => {
    sh.querySelector("#sPianta").onclick = () => apriPianta();
    sh.querySelector("#sNotifiche").onclick = () => apriNotifiche();
    sh.querySelector("#sIngresso").onchange = e => { try { localStorage.setItem("olw-ingresso", e.target.checked ? "si" : "no"); } catch (x) {} toast(e.target.checked ? "La schermata d'ingresso comparirà all'apertura" : "L'app si aprirà direttamente nella dimora"); };
    sh.querySelector("#sCrediti").onclick = () => apriCrediti();
    sh.querySelector("#sCodice").onclick = () => copiaCodice();
    sh.querySelector("#sCsv").onclick = () => esportaCsv();
    sh.querySelector("#sCat").onclick = () => apriSetup(true);
    sh.querySelector("#sReset").onclick = () => apriReset();
    sh.querySelector("#sEsci").onclick = async () => { try { localStorage.removeItem("olw-hero"); localStorage.removeItem("olw-casa"); } catch (e) {} await sb.auth.signOut(); location.reload(); };
    sh.querySelector("#sAdd").onclick = async () => {
      const r = sh.querySelector("#sStanza").value.trim(); if (!r) return;
      try { await db.doc("config/casa").update({ stanze: [...new Set([...(cfg.stanze || []), r])] }); toast("Stanza aggiunta: " + r); sh.querySelector("#sStanza").value = ""; } catch (e) { errore(e); }
    };
    sh.querySelector("#sSalva").onclick = async () => {
      const dati = { nome: sh.querySelector("#sNome").value.trim() || "Our little world" };
      const dm = val(sh, "dimora"); if (dm && me && dm !== (S.giocatori[me] || {}).dimora && dimoraSbloccata(dm)) await db.doc("giocatori/" + me).update({ dimora: dm }).catch(errore);
      try { await db.doc("config/casa").update(dati); chiudiSheet(); toast("Casa aggiornata"); } catch (e) { errore(e); }
    };
  });
}

/* Ogni eroe con un personaggio sta nella stanza della sua ultima faccenda (di default in soggiorno). */
/* Ogni eroe con un personaggio sta nella stanza della sua ultima faccenda (di default nel soggiorno, o nella prima stanza). */
function stanzaDiPartenza() { const pi = pianta(); return stanzaDelPosto("soggiorno", pi) || stanzaDelPosto("cucina_soggiorno", pi) || Object.keys(pi).find(r => r !== "Tutta la casa") || "Tutta la casa"; }
function eroiPerStanza() {
  const ultima = {}, per = {}, pi = pianta();
  for (const c of S.comp) if (!c.annullato) for (const g of c.giocatori || []) if (!ultima[g] || c.ts > ultima[g].ts) ultima[g] = c;
  for (const id of Object.keys(S.giocatori).sort()) {
    const g = S.giocatori[id]; if (!g.pg) continue;
    const st = ultima[id] && ultima[id].stanza, r = st && pi[st] ? st : stanzaDiPartenza();
    (per[r] = per[r] || []).push(id);
  }
  return per;
}
/* Se sono in due nella stessa stanza si dividono il pavimento. */
function abitantiDi(ids, stanza, P, vista, scala) {
  const n = ids.length, larg = (P.x1 - P.x0) / n;
  return ids.map((id, i) => { const g = S.giocatori[id], u = umoreDi(id); return { id, vista, pg: g.pg, pet: g.pet, stanza, faccia: u.faccia, spavento: !!u.spavento, x0: P.x0 + larg * i + (n > 1 && larg > 30 ? 8 : 0), x1: P.x0 + larg * (i + 1) - (n > 1 && larg > 30 ? 8 : 0), y: P.y, scala }; });
}
/* Nella vista d'insieme il pavimento di ogni stanza è il bordo basso della sua cella. */
function abitantiCastello(host) {
  const dim = dimoraMia(), Z = postiSezione(dim), out = [];
  if (Z) {
    const sk = SKIN[dim] || SKIN.castello;
    for (const [r, ids] of Object.entries(eroiPerStanza())) if (Z.posti[r]) out.push(...abitantiDi(ids, r, Z.posti[r].piano, "castello", 2));
    return window.OLW_SPRITE.abita(host, sk.w, sk.h, out);
  }
  const L = vistaLayout(dim);
  for (const [r, ids] of Object.entries(eroiPerStanza())) {
    const c = L.celle[r]; if (!c) continue;
    const m = c.w > 160 ? c.w * 0.22 : c.w / 2, P = { x0: c.x + m, x1: c.x + c.w - m, y: c.y + c.h - 6 };
    out.push(...abitantiDi(ids, r, P, "castello", Math.max(1.3, Math.min(2.1, 2 * c.h / 250))));
  }
  window.OLW_SPRITE.abita(host, L.W, L.H, out);
}
function abitantiStanza(host) {
  const r = S.stanzaSel, sk = SKIN[dimoraMia()] || SKIN.castello, t = r === "Tutta la casa" ? "corridoio" : tipoConImmagine(sk, tipoStanza(r));
  /* Il pavimento misurato dell'interno (stanze nuove e altre dimore), altrimenti quello fatto a mano del castello. */
  const dim = SKIN[dimoraMia()] ? dimoraMia() : "castello", auto = ((SLOT_AUTO[dim] || {})[sk.file[t]] || {}).piano;
  const P = (dim !== "castello" || !PIANI_STANZA[t]) && auto ? auto : PIANI_STANZA[t] || PIANI_STANZA.altro;
  const ids = eroiPerStanza()[r] || [];
  window.OLW_SPRITE.abita(host, 720, t === "corridoio" ? 706 : 676, abitantiDi(ids, r, P, "stanza", P.s || 2.6));
}

/* ---------- Faccende classiche e configurazione iniziale ----------
   Il catalogo parte da stanze "per tipo" (non per nome): così vale per qualunque casa. Ogni voce si può cambiare prima di salvarla:
   si chiedono solo tempo, difficoltà, sbatti e frequenza, da cui si calcola il punteggio. */
const CATALOGO = [
  ["casa", "Aspirapolvere", "ricorrente", 3, 30, 4, 4], ["casa", "Mocio", "ricorrente", 7, 40, 5, 5], ["casa", "Spazzatura", "ricorrente", 7, 5, 3, 4],
  ["casa", "Pulire finestre", "ricorrente", 90, 90, 5, 5], ["casa", "Pulire battiscopa e radiatori", "ricorrente", 90, 60, 3, 5], ["casa", "Pulire porte", "ricorrente", 365, 60, 4, 5],
  ["casa", "Spolverare quadri e lampadari", "ricorrente", 365, 60, 5, 5],
  ["bagno", "Pulire sanitari e spolverare", "ricorrente", 3, 15, 2, 3], ["bagno", "Lavatrice", "ricorrente", 3, 5, 1, 2], ["bagno", "Cambiare asciugamani", "ricorrente", 7, 5, 1, 1],
  ["bagno", "Pulire vasca", "ricorrente", 7, 10, 2, 4], ["bagno", "Pulire specchio bagno", "ricorrente", 30, 5, 3, 4], ["bagno", "Pulire lavatrice", "ricorrente", 90, 45, 3, 5],
  ["bagno", "Sistemare bagno", "occorrenza", null, 10, 2, 2],
  ["camera", "Cambio lenzuola", "ricorrente", 7, 10, 3, 4], ["camera", "Spolverare camera", "ricorrente", 7, 15, 2, 2], ["camera", "Pulire specchio camera", "ricorrente", 30, 5, 3, 4],
  ["camera", "Cambio stagione armadio", "ricorrente", 180, 180, 4, 5], ["camera", "Sistemare camera", "occorrenza", null, 10, 2, 2], ["camera", "Sistemare vestiti", "occorrenza", null, 10, 1, 3],
  ["cucina", "Pulire ripiani e lavandino", "occorrenza", null, 15, 2, 3], ["cucina", "Pulire fornelli", "occorrenza", null, 10, 3, 3], ["cucina", "Lavare teglie", "occorrenza", null, 10, 3, 5],
  ["cucina", "Sistemare scolapiatti", "occorrenza", null, 10, 2, 3], ["cucina", "Pulire lavastoviglie", "ricorrente", 60, 60, 5, 5], ["cucina", "Pulire frigo", "ricorrente", 120, 60, 4, 5],
  ["cucina", "Pulire freezer", "ricorrente", 180, 60, 5, 5], ["cucina", "Pulire forno", "ricorrente", 180, 60, 3, 5], ["cucina", "Pulire microonde", "ricorrente", 180, 20, 3, 5],
  ["cucina", "Pulire pensili", "ricorrente", 90, 40, 4, 5], ["cucina", "Pulire cestini", "ricorrente", 90, 60, 5, 5], ["cucina", "Sistemare dispensa", "ricorrente", 120, 60, 4, 4],
  ["cucina", "Sistemare interni armadietti e cassetti", "ricorrente", 180, 180, 4, 5], ["cucina", "Spolverare scaffali", "ricorrente", 180, 60, 4, 5],
  ["soggiorno", "Spolverare salotto", "ricorrente", 7, 15, 3, 3], ["soggiorno", "Spolverare e sistemare mobili", "ricorrente", 180, 60, 4, 5], ["soggiorno", "Sistemare salotto", "occorrenza", null, 10, 2, 2],
  ["ingresso", "Spolverare ingresso", "ricorrente", 7, 10, 2, 2], ["ingresso", "Pulire specchio ingresso", "ricorrente", 30, 5, 3, 4], ["ingresso", "Pulire e idratare scarpe", "ricorrente", 180, 60, 5, 4],
  ["ingresso", "Sistemare ingresso", "occorrenza", null, 10, 2, 2],
  ["ripostiglio", "Sistemare e pulire sgabuzzino", "ricorrente", 180, 180, 5, 5], ["ripostiglio", "Pulire aspirapolvere", "ricorrente", 90, 45, 5, 5],
  ["balcone", "Sistemare e pulire balcone", "ricorrente", 90, 120, 5, 5]
].map(([tipo, nome, t, freq, minuti, diff, sbatti]) => ({ tipo, nome, t, freq, minuti, diff, sbatti }));
const STANZE_STD = ["Bagno", "Camera", "Cucina", "Salotto", "Ingresso", "Sgabuzzino", "Balcone"];
/* Altre stanze da proporre nel primo avvio: tutte hanno immagine e posti per gli oggetti già controllati in entrambe le dimore. */
const STANZE_PROPOSTE = ["Cucina-soggiorno", "Studio", "Lavanderia", "Cantina", "Terrazzo", "Giardino"];
const FREQ_OPZ = [["3", "ogni 3 giorni"], ["7", "ogni settimana"], ["14", "ogni 2 settimane"], ["30", "ogni mese"], ["60", "ogni 2 mesi"], ["90", "ogni 3 mesi"], ["180", "ogni 6 mesi"], ["365", "ogni anno"], ["occorrenza", "all'occorrenza"], ["occasionale", "una volta sola"]];
const freqDi = x => x.t === "ricorrente" ? String(x.freq) : x.t;
const riepilogo = x => `${(FREQ_OPZ.find(o => o[0] === freqDi(x)) || ["", x.t])[1]} · ${x.minuti} min · difficoltà ${x.diff} · sbatti ${x.sbatti} · ${puntiBase(x.minuti, x.diff, x.sbatti)} punti`;

/* Copia il codice invito: prima gli appunti moderni, poi il metodo vecchio (accettato da più browser e dalle app aperte dentro altre app). */
async function copiaCodice() {
  const c = casa && casa.codice; if (!c) return;
  try { await navigator.clipboard.writeText(c); toast("Codice copiato: " + c); return; } catch (e) {}
  const t = document.createElement("textarea"); t.value = c; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.appendChild(t); t.select(); t.setSelectionRange(0, c.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
  t.remove(); toast(ok ? "Codice copiato: " + c : "Copia non riuscita: il codice è " + c);
}
/* solo = true: aggiunge faccende classiche a una casa che esiste già (salta il passo "la tua casa"). */
function apriSetup(solo) {
  const cfg = S.config || {};
  const D = { nome: cfg.nome || "La mia casa", dimora: SKIN[cfg.dimora] ? cfg.dimora : "castello", stanze: solo ? stanze().filter(r => r !== "Tutta la casa") : [...STANZE_STD], items: [], passo: solo ? 2 : 1 };
  const esistenti = new Set(S.faccende.filter(f => f.attiva !== false).map(f => String(f.nome).toLowerCase()));
  const dimore = Object.keys(DIMORE).filter(k => SKIN[k] && LV_DIMORA[k] === 1);
  const costruisci = () => {
    const vecchi = D.items.filter(x => x.custom), out = [];
    for (const c of CATALOGO) {
      if (esistenti.has(c.nome.toLowerCase())) continue;
      const stanza = c.tipo === "casa" ? "Tutta la casa" : D.stanze.find(r => tipoDa(r) === c.tipo) || ((c.tipo === "cucina" || c.tipo === "soggiorno") ? D.stanze.find(r => tipoDa(r) === "cucina_soggiorno") : null); if (!stanza) continue;
      const prima = D.items.find(x => !x.custom && x.nome === c.nome);
      out.push({ ...c, stanza, sel: prima ? prima.sel : true, ...(prima && prima.mod ? { t: prima.t, freq: prima.freq, minuti: prima.minuti, diff: prima.diff, sbatti: prima.sbatti, mod: true } : {}) });
    }
    D.items = [...out, ...vecchi];
  };
  apriSheet(`<div id="stP"></div>`, sh => {
    const P = sh.querySelector("#stP");
    const passo1 = () => {
      P.innerHTML = `<h2>La tua casa</h2>
        <p class="muted small" style="margin:0">Tre cose veloci: il nome, la dimora e le stanze. Poi scegli le faccende.</p>
        <div class="field"><label for="stNome">Nome della casa</label><input type="text" id="stNome" maxlength="40" value="${esc(D.nome)}"></div>
        <div class="field"><span class="lab">Dimora</span>${radio("stDim", dimore.map(k => [k, DIMORE[k].replace(/^(Il|La|L') ?/, "")]), D.dimora)}<span class="muted small">Le altre dimore arrivano presto: la pianta resta la stessa.</span></div>
        <div class="field"><span class="lab">Stanze</span><div class="radios">${[...new Set([...STANZE_STD, ...STANZE_PROPOSTE, ...D.stanze])].map(r => `<label><input type="checkbox" name="stSt" value="${esc(r)}" ${D.stanze.includes(r) ? "checked" : ""}><span>${esc(r)}</span></label>`).join("")}</div>
          <div class="row-actions"><input type="text" id="stNuova" maxlength="30" placeholder="Un'altra stanza" style="flex:1;min-width:0;background:var(--night);border:1px solid var(--seam);border-radius:10px;padding:10px 12px"><button class="btn" id="stAdd">Aggiungi</button></div>
          <span class="muted small">La pianta si disegna poi dalle impostazioni.</span></div>
        <div class="sheet-actions"><button class="btn ghost" data-close>Salta</button><button class="btn prime" id="stAvanti">Avanti</button></div>`;
      P.querySelector("#stAdd").onclick = () => { aggiorna1(); const n = P.querySelector("#stNuova").value.trim(); if (n && !D.stanze.includes(n) && n !== "Tutta la casa") D.stanze.push(n); passo1(); };
      P.querySelector("#stAvanti").onclick = () => { aggiorna1(); if (!D.stanze.length) { toast("Scegli almeno una stanza"); return; } D.passo = 2; costruisci(); passo2(); };
      P.querySelectorAll("[data-close]").forEach(b => b.onclick = () => { db.doc("config/casa").update({ setupFatto: true }).catch(() => {}); chiudiSheet(); toast("Le faccende le aggiungi quando vuoi da Impostazioni"); });
    };
    const aggiorna1 = () => { D.nome = (P.querySelector("#stNome").value.trim() || "La mia casa"); D.dimora = val(P, "stDim") || D.dimora; D.stanze = [...P.querySelectorAll('[name="stSt"]:checked')].map(x => x.value); };
    const riga = (x, i) => `<div class="cat-row"><div class="cat-top"><label class="rst"><input type="checkbox" data-i="${i}" ${x.sel ? "checked" : ""}> <span><b>${esc(x.nome)}</b><br><span class="muted small" id="rp${i}">${esc(riepilogo(x))}</span></span></label><button class="btn sm ghost" data-mod="${i}">Cambia</button></div>
      <div class="cat-det" id="det${i}" hidden>
        <label class="mini">Minuti<input type="number" min="1" max="1440" inputmode="numeric" data-i="${i}" data-f="minuti" value="${x.minuti}"></label>
        <label class="mini">Difficoltà<select data-i="${i}" data-f="diff">${[1, 2, 3, 4, 5].map(n => `<option ${n === x.diff ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label class="mini">Sbatti<select data-i="${i}" data-f="sbatti">${[1, 2, 3, 4, 5].map(n => `<option ${n === x.sbatti ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label class="mini">Frequenza<select data-i="${i}" data-f="freq">${FREQ_OPZ.map(([v, l]) => `<option value="${v}" ${v === freqDi(x) ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div></div>`;
    const passo2 = () => {
      const gruppi = {}; D.items.forEach((x, i) => { (gruppi[x.stanza] = gruppi[x.stanza] || []).push([x, i]); });
      const ordine = [...D.stanze, "Tutta la casa"].filter(r => gruppi[r]);
      const n = () => D.items.filter(x => x.sel).length;
      P.innerHTML = `<h2>${solo ? "Faccende classiche" : "Le faccende"}</h2>
        <p class="muted small" style="margin:0">Togli la spunta a quelle che non ti servono. Con "Cambia" regoli tempo, difficoltà, sbatti e frequenza: da questi si calcolano i punti.</p>
        <div class="row-actions"><button class="btn sm ghost" id="stTutte">Tutte</button><button class="btn sm ghost" id="stNessuna">Nessuna</button></div>
        ${ordine.length ? ordine.map(r => `<div class="field"><span class="lab">${esc(nomeStanza(r))}</span>${gruppi[r].map(([x, i]) => riga(x, i)).join("")}</div>`).join("") : '<p class="muted small">Non ci sono altre faccende classiche da aggiungere.</p>'}
        <div class="field"><span class="lab">Una faccenda tua</span>
          <input type="text" id="stCNome" maxlength="60" placeholder="Es. Annaffiare le piante" style="background:var(--night);border:1px solid var(--seam);border-radius:10px;padding:10px 12px;width:100%">
          <div class="cat-det" style="display:grid">
            <label class="mini">Stanza<select id="stCStanza">${[...D.stanze, "Tutta la casa"].map(r => `<option>${esc(r)}</option>`).join("")}</select></label>
            <label class="mini">Minuti<input type="number" min="1" max="1440" inputmode="numeric" id="stCMin" value="15"></label>
            <label class="mini">Difficoltà<select id="stCDiff">${[1, 2, 3, 4, 5].map(k => `<option ${k === 2 ? "selected" : ""}>${k}</option>`).join("")}</select></label>
            <label class="mini">Sbatti<select id="stCSb">${[1, 2, 3, 4, 5].map(k => `<option ${k === 3 ? "selected" : ""}>${k}</option>`).join("")}</select></label>
            <label class="mini">Frequenza<select id="stCFreq">${FREQ_OPZ.map(([v, l]) => `<option value="${v}" ${v === "7" ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          </div><button class="btn" id="stCAdd">Aggiungi alla lista</button></div>
        <p class="err" id="stErr" hidden></p>
        <div class="sheet-actions">${solo ? '<button class="btn ghost" data-close>Chiudi</button>' : '<button class="btn ghost" id="stIndietro">Indietro</button>'}<button class="btn prime" id="stSalva">Crea ${n()} faccende</button></div>`;
      P.querySelectorAll("[data-close]").forEach(b => b.onclick = chiudiSheet);
      const ind = P.querySelector("#stIndietro"); if (ind) ind.onclick = () => { D.passo = 1; passo1(); };
      P.querySelector("#stTutte").onclick = () => { D.items.forEach(x => x.sel = true); passo2(); };
      P.querySelector("#stNessuna").onclick = () => { D.items.forEach(x => x.sel = false); passo2(); };
      P.querySelectorAll("[data-mod]").forEach(b => b.onclick = () => { const d = P.querySelector("#det" + b.dataset.mod); d.hidden = !d.hidden; });
      P.querySelector("#stCAdd").onclick = () => {
        const nome = P.querySelector("#stCNome").value.trim(), err = P.querySelector("#stErr"), minuti = Math.round(+P.querySelector("#stCMin").value);
        if (!nome) { err.textContent = "Scrivi il nome della faccenda."; err.hidden = false; return; }
        if (!(minuti > 0)) { err.textContent = "Indica quanti minuti ci vogliono."; err.hidden = false; return; }
        const f = P.querySelector("#stCFreq").value;
        D.items.push({ custom: true, tipo: "", nome, stanza: P.querySelector("#stCStanza").value, sel: true, t: /^\d+$/.test(f) ? "ricorrente" : f, freq: /^\d+$/.test(f) ? +f : null, minuti, diff: +P.querySelector("#stCDiff").value, sbatti: +P.querySelector("#stCSb").value });
        passo2();
      };
      P.querySelector("#stSalva").onclick = async () => {
        const scelte = D.items.filter(x => x.sel), err = P.querySelector("#stErr");
        const b = P.querySelector("#stSalva"); b.disabled = true; b.textContent = "Creo…";
        try {
          const now = Date.now();
          if (!solo) {
            const nomi = D.stanze.filter(r => r !== "Tutta la casa"), agg = { nome: D.nome, dimora: D.dimora, stanze: nomi, setupFatto: true };
            const base = nomi.length === STANZE_STD.length && STANZE_STD.every(r => nomi.includes(r));
            if (!base) { const T = { "Tutta la casa": "corridoio" }; nomi.forEach(r => { T[r] = PIANTA_BASE[r] ? PIANTA_BASE[r].tipo : tipoDa(r); }); const P = disponiAuto(T, D.dimora), pi = {};
              P.forEach((f, y) => f.forEach((r, x) => { if (r !== "Tutta la casa") pi[r] = { tipo: T[r], x, y, w: 1, h: 1 }; })); agg.piani = P; agg.pianta = pi; }
            await db.doc("config/casa").update(agg);
          }
          for (let k = 0; k < scelte.length; k += 10) await Promise.all(scelte.slice(k, k + 10).map(x => db.collection("faccende").add({ nome: x.nome, stanza: x.stanza, minuti: x.minuti, diff: x.diff, sbatti: x.sbatti, tipo: x.t, freq: x.t === "ricorrente" ? x.freq : null, base: now, attiva: true })));
          if (solo || !casa || !casa.codice) { chiudiSheet(); toast(scelte.length ? `${scelte.length} faccende pronte` : "Casa pronta"); } else passo3(scelte.length);
        } catch (e) { b.disabled = false; b.textContent = "Riprova"; errore(e); }
      };
    };
    /* Ultimo passo del primo avvio: il codice per far entrare chi abita con te nella stessa casa. */
    const passo3 = n => {
      const testo = `Entra nella nostra casa su Our little world: scegli "Entra con un codice" e scrivi ${casa.codice}`;
      P.innerHTML = `<h2>Casa pronta</h2>
        <p class="muted small" style="margin:0">${n ? `${n} faccende create. ` : ""}Chi abita con te entra nella stessa casa dalla schermata "La tua casa", con "Entra con un codice".</p>
        <div class="field"><span class="lab">Codice invito</span><div class="row-actions" style="align-items:center"><b style="user-select:all;-webkit-user-select:all;flex:1;letter-spacing:.08em;font-size:1.25em">${esc(casa.codice)}</b><button class="btn sm" id="stCopia">Copia</button>${navigator.share ? '<button class="btn sm" id="stCondividi">Condividi</button>' : ""}</div><span class="muted small">Lo ritrovi sempre in Impostazioni.</span></div>
        <div class="sheet-actions"><button class="btn prime" id="stFine">Inizia</button></div>`;
      P.querySelector("#stCopia").onclick = () => copiaCodice();
      const cond = P.querySelector("#stCondividi"); if (cond) cond.onclick = () => { navigator.share({ text: testo }).catch(() => {}); };
      P.querySelector("#stFine").onclick = chiudiSheet;
    };
    /* Modifiche ai campi delle faccende: aggiorna in tempo reale il riepilogo. */
    P.addEventListener("change", e => {
      const t = e.target, i = t.dataset.i; if (i == null) return;
      const x = D.items[+i]; if (!x) return;
      if (t.type === "checkbox") { x.sel = t.checked; const b = P.querySelector("#stSalva"); if (b) b.textContent = `Crea ${D.items.filter(y => y.sel).length} faccende`; return; }
      const f = t.dataset.f; x.mod = true;
      if (f === "freq") { x.t = /^\d+$/.test(t.value) ? "ricorrente" : t.value; x.freq = /^\d+$/.test(t.value) ? +t.value : null; }
      else x[f] = Math.max(1, Math.round(+t.value) || 1);
      const r = P.querySelector("#rp" + i); if (r) r.textContent = riepilogo(x);
    });
    P.addEventListener("input", e => { const t = e.target; if (t.dataset.f === "minuti" && t.dataset.i != null) { const x = D.items[+t.dataset.i]; if (x) { x.mod = true; x.minuti = Math.max(1, Math.round(+t.value) || 1); const r = P.querySelector("#rp" + t.dataset.i); if (r) r.textContent = riepilogo(x); } } });
    if (solo) { costruisci(); passo2(); } else passo1();
  });
}

/* ---------- Esporta e azzera ---------- */
const isoLocale = ts => { if (!ts) return ""; const d = new Date(ts), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };

/* Un unico .zip con un CSV per argomento: faccende, completamenti, giocatori, riscatti, premi, prodotti, spesa. */
async function esportaCsv() {
  try {
    const O = window.OLW_CSV, now = Date.now();
    const leggi = async c => (await db.collection(c).get()).docs.map(d => ({ id: d.id, ...d.data() }));
    const [fac, comp, gioc, risc, premi, prod, spesa] = await Promise.all(["faccende", "completamenti", "giocatori", "riscatti", "premi", "prodotti", "spesa"].map(leggi));
    const nomeG = id => (gioc.find(g => g.id === id) || {}).nome || id;
    const ult = {}; for (const c of comp) if (!c.annullato && (!ult[c.faccendaId] || c.ts > ult[c.faccendaId])) ult[c.faccendaId] = c.ts;
    const ordina = (a, k) => a.sort((x, y) => (x[k] || 0) - (y[k] || 0));

    const cF = ["id", "nome", "stanza", "tipo", "ogni_giorni", "minuti", "difficolta", "sbatti", "categoria", "punti_base", "attiva", "ultima_volta"];
    const rF = fac.map(f => ({ id: f.id, nome: f.nome, stanza: f.stanza, tipo: f.tipo, ogni_giorni: f.freq, minuti: f.minuti, difficolta: f.diff, sbatti: f.sbatti, categoria: CAT[categoria(f)].nome, punti_base: puntiBase(f.minuti, f.diff, f.sbatti), attiva: f.attiva !== false, ultima_volta: isoLocale(Math.max(ult[f.id] || 0, f.ultima || 0)) }));

    const cC = ["data", "faccenda", "stanza", "minuti", "eroi", "punti", "missione_del_giorno", "fuori_lista", "annullata"];
    const rC = ordina([...comp], "ts").map(c => ({ data: isoLocale(c.ts), faccenda: c.nome, stanza: c.stanza, minuti: c.minuti, eroi: (c.giocatori || []).map(nomeG).join(" + "), punti: c.punti, missione_del_giorno: !!c.bonus, fuori_lista: !!c.extra, annullata: !!c.annullato }));

    const rG = gioc.map(g => {
      const mie = comp.filter(c => !c.annullato && (c.giocatori || []).includes(g.id));
      const xp = mie.reduce((a, c) => a + (c.punti || 0), 0), spese = risc.filter(r => r.giocatore === g.id).reduce((a, r) => a + (r.costo || 0), 0);
      return { nome: g.nome, classe: CLASSI[g.classe] || g.classe, livello: livelloDa(xp).lv, xp_totali: xp, monete_spese: spese, monete_disponibili: xp - spese, faccende_fatte: mie.length, minuti_totali: mie.reduce((a, c) => a + (c.minuti || 0), 0), animale: g.pet ? (g.pet.nome || g.pet.specie) : "" };
    });
    const cG = ["nome", "classe", "livello", "xp_totali", "monete_spese", "monete_disponibili", "faccende_fatte", "minuti_totali", "animale"];

    const cR = ["data", "eroe", "cosa", "costo", "negozio", "consegnato"];
    const rR = ordina([...risc], "ts").map(r => ({ data: isoLocale(r.ts), eroe: nomeG(r.giocatore), cosa: r.nome, costo: r.costo, negozio: !!r.negozio, consegnato: !!r.consegnato }));

    const files = {
      "faccende.csv": O.csv(cF, rF),
      "completamenti.csv": O.csv(cC, rC),
      "eroi.csv": O.csv(cG, rG),
      "riscatti.csv": O.csv(cR, rR),
      "premi.csv": O.csv(["nome", "costo"], premi),
      "prodotti.csv": O.csv(["tipo", "scorta", "livello", "forma", "colore"], prod),
      "lista_spesa.csv": O.csv(["testo"], spesa),
      "LEGGIMI.txt": "Our little world · esportazione del " + isoLocale(now) + "\r\nSeparatore: punto e virgola (;). Codifica: UTF-8.\r\nIn pandas: pd.read_csv('completamenti.csv', sep=';', encoding='utf-8-sig')\r\n"
    };
    O.scarica("our-little-world-" + oggiKey(now) + ".zip", O.zip(files));
    toast("Dati scaricati: " + fac.length + " faccende, " + comp.length + " completamenti");
  } catch (e) { errore(e); }
}

/* Riporta l'app a "nuova" dopo i test. Chiede di scrivere la parola RESET: non si fa per sbaglio. */
function apriReset() {
  apriSheet(`<h2>Reset</h2>
    <p class="muted small" style="margin:0">Cosa vuoi cancellare? Con le prime tre scelte le faccende e le stanze restano.</p>
    <div class="field"><label class="rst"><input type="checkbox" id="rP" checked> <span><b>Progressi</b>: missioni fatte, punti, monete, premi riscattati, sfide. Le faccende ripartono "appena pulite". I personaggi restano come sono.</span></label></div>
    <div class="field"><label class="rst"><input type="checkbox" id="rE"> <span><b>Personaggi</b>: cancella anche gli eroi (aspetto, pezzi e animali comprati). Ognuno dovrà crearsi di nuovo.</span></label></div>
    <div class="field"><label class="rst"><input type="checkbox" id="rL"> <span><b>Liste</b>: premi, prodotti e lista della spesa.</span></label></div>
    <div class="field"><label class="rst"><input type="checkbox" id="rT"> <span><b>Tutto da capo</b>: cancella anche la casa (nome, dimora, pianta, stanze) e tutte le faccende, come la prima volta. Serve se cambi casa. Al riavvio ti guida la configurazione e puoi scegliere le faccende classiche.</span></label></div>
    <div class="field"><button class="btn" id="rCsv">Scarica prima una copia (CSV)</button></div>
    <div class="field"><label for="rConf">Per confermare scrivi <b>RESET</b></label><input type="text" id="rConf" autocomplete="off" autocapitalize="characters" style="background:var(--night);border:1px solid var(--seam);border-radius:10px;padding:10px 12px"></div>
    <p class="err" id="rErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime danger" id="rOk">Reset</button></div>`, sh => {
    sh.querySelector("#rCsv").onclick = () => esportaCsv();
    sh.querySelector("#rT").onchange = ev => { for (const k of ["#rP", "#rE", "#rL"]) { const c = sh.querySelector(k); if (ev.target.checked) c.checked = true; c.disabled = ev.target.checked; } };
    sh.querySelector("#rOk").onclick = async () => {
      const err = sh.querySelector("#rErr"), t = sh.querySelector("#rT").checked, p = t || sh.querySelector("#rP").checked, e = t || sh.querySelector("#rE").checked, l = t || sh.querySelector("#rL").checked;
      if (!p && !e && !l) { err.textContent = "Scegli almeno una cosa da azzerare."; err.hidden = false; return; }
      if (sh.querySelector("#rConf").value.trim().toUpperCase() !== "RESET") { err.textContent = "Scrivi RESET per confermare."; err.hidden = false; return; }
      const b = sh.querySelector("#rOk"); b.disabled = true; b.textContent = "Cancello…";
      try { await azzera({ progressi: p, eroi: e, liste: l, tutto: t }); } catch (x) { b.disabled = false; b.textContent = "Reset"; errore(x); }
    };
  });
}
async function azzera(o) {
  const now = Date.now(), lotti = async (arr, fn) => { for (let i = 0; i < arr.length; i += 10) await Promise.all(arr.slice(i, i + 10).map(fn)); };
  if (o.progressi) {
    const cs = (await db.collection("completamenti").get()).docs.map(d => d.data());
    const extra = new Set(cs.filter(c => c.extra).map(c => c.faccendaId)), fatte = new Set(cs.filter(c => !c.extra).map(c => c.faccendaId));
    if (!o.tutto) await lotti(S.faccende, async f => {
      if (extra.has(f.id)) return db.doc("faccende/" + f.id).delete();
      const u = {};
      if (f.prenDa) { u.prenDa = null; u.prenFino = 0; }
      if (f.tipo === "ricorrente") { u.base = now; u.ultima = 0; }
      else if (f.ultima) u.ultima = 0;
      if (f.tipo === "occasionale" && fatte.has(f.id)) u.attiva = true;
      if (Object.keys(u).length) return db.doc("faccende/" + f.id).update(u);
    });
    for (const c of ["completamenti", "riscatti", "sfide"]) await db.svuota(c);
    if (!o.eroi) await lotti(Object.keys(S.giocatori), id => db.doc("giocatori/" + id).update({ archivio: {} }));
    if (!o.tutto) await db.doc("config/casa").update({ missioneGiorno: null });
  }
  if (o.eroi) { await db.svuota("giocatori"); await db.svuota("utenti"); try { localStorage.removeItem("olw-hero"); } catch (x) {} }
  if (o.liste) for (const c of ["premi", "sfidaPremi", "prodotti", "spesa"]) await db.svuota(c);
  if (o.tutto) { await db.svuota("faccende"); await db.svuota("config"); try { localStorage.removeItem("olw-view"); } catch (x) {} }
  chiudiSheet();
  if (o.eroi || o.tutto) { location.reload(); return; }
  toast("Fatto: l'app riparte da zero");
}

/* Editor della casa a piani: ogni piano è una fila di stanze. Si sposta una stanza con le frecce (dentro il piano o su e giù),
   si sceglie il tipo, si aggiungono stanze e piani. L'anteprima è la dimora vera, in piccolo. */
const NOME_TIPO = { ingresso: "Ingresso", soggiorno: "Salotto", cucina: "Cucina", cucina_soggiorno: "Zona giorno", camera: "Camera", bagno: "Bagno", ripostiglio: "Sgabuzzino",
  studio: "Studio", lavanderia: "Lavanderia", balcone: "Balcone", terrazzo: "Terrazzo", giardino: "Giardino", cantina: "Cantina" };
function apriPianta() {
  const base = pianta(), D = {}; for (const r of Object.keys(base)) D[r] = { tipo: base[r].tipo };
  const F = piani().map(f => [...f]); let sel = null;
  const nFacc = r => S.faccende.filter(f => f.attiva !== false && f.stanza === r).length;
  const opzTipi = cur => Object.entries(TIPI).filter(([k]) => k !== "corridoio").map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${esc(v)}</option>`).join("");
  const dove = r => { for (let i = 0; i < F.length; i++) { const j = F[i].indexOf(r); if (j >= 0) return [i, j]; } return null; };
  apriSheet(`<h2>Pianta della casa</h2>
    <p class="muted small" style="margin:0">Ogni piano è una fila di stanze, dall'alto in basso. Tocca una stanza per spostarla con le frecce, cambiarne il tipo o toglierla. Le larghezze vengono dai disegni, così la dimora resta sempre in ordine.</p>
    <div id="pAnte" class="pianta-ante"></div>
    <div id="pInfo" class="pianta-info"></div>
    <div class="field"><label for="pNuova">Aggiungi una stanza</label><div class="row-actions"><select id="pNuova" style="flex:1;min-width:0"><option value="">Scegli il tipo…</option>${opzTipi("")}</select><button class="btn" id="pAdd">Aggiungi</button></div><span class="muted small">Va nel piano della stanza selezionata, altrimenti nell'ultimo.</span></div>
    <div class="row-actions"><button class="btn ghost sm" id="pPiano">+ Aggiungi un piano in fondo</button><button class="btn sm" id="pAuto">Disponi in automatico</button></div>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="pSalva">Salva la pianta</button></div>`, sh => {
    const ante = sh.querySelector("#pAnte"), info = sh.querySelector("#pInfo");
    const ridisegna = () => {
      const sk = SKIN[dimoraMia()] || SKIN.castello;
      ante.innerHTML = F.map((f, i) => `<div class="pf"><span class="pf-n">${i + 1}</span><div class="pf-row">${f.length ? f.map(r => {
          const t = tipoDi(r, D), q = quota(sk, t), nm = nomeStanza(r);
          return `<button class="pf-st${r === sel ? " on" : ""}${r === "Tutta la casa" ? " fix" : ""}" data-r="${esc(r)}" style="flex:${q.k} 1 0;background:${COL_TIPO[t] || COL_TIPO.altro}" aria-pressed="${r === sel}"><span>${esc(nm)}</span></button>`;
        }).join("") : `<span class="pf-vuoto">Piano vuoto${F.length > 1 ? " · sparisce al salvataggio" : ""}</span>`}</div></div>`).join("");
      const pos = sel && dove(sel);
      if (!pos) { info.innerHTML = `<span class="muted small">Tocca una stanza per spostarla o cambiarne il tipo.</span>`; return; }
      const [i, j] = pos, f = F[i];
      info.innerHTML = `<div class="p-sel"><b>${esc(nomeStanza(sel))}</b>${sel === "Tutta la casa" ? `<span class="muted small">le faccende di tutta la casa</span>` : `<select id="pTipo" aria-label="Tipo di ${esc(sel)}">${opzTipi(D[sel].tipo)}</select>`}</div>
        <div class="p-frecce">
          <button class="btn ghost sm" data-mv="sx" ${j === 0 ? "disabled" : ""} aria-label="A sinistra">←</button>
          <button class="btn ghost sm" data-mv="dx" ${j === f.length - 1 ? "disabled" : ""} aria-label="A destra">→</button>
          <button class="btn ghost sm" data-mv="su" ${i === 0 ? "disabled" : ""}>↑ Piano sopra</button>
          <button class="btn ghost sm" data-mv="giu">↓ ${i === F.length - 1 ? "Nuovo piano sotto" : "Piano sotto"}</button>
        </div>
        ${sel === "Tutta la casa" ? "" : `<button class="btn ghost sm" id="pDel" ${nFacc(sel) ? "disabled" : ""}>${nFacc(sel) ? `Ha ${nFacc(sel)} faccende: non si può togliere` : "Togli questa stanza"}</button>`}`;
      const t = info.querySelector("#pTipo"); if (t) t.onchange = () => { D[sel].tipo = t.value; ridisegna(); };
      const d = info.querySelector("#pDel"); if (d) d.onclick = () => { F[i].splice(j, 1); delete D[sel]; sel = null; ridisegna(); };
      info.querySelectorAll("[data-mv]").forEach(bt => bt.onclick = () => {
        const mv = bt.dataset.mv;
        if (mv === "sx" || mv === "dx") { const k = j + (mv === "sx" ? -1 : 1); [f[j], f[k]] = [f[k], f[j]]; }
        else { f.splice(j, 1); const k = i + (mv === "su" ? -1 : 1); if (k >= F.length) F.push([]); F[k].push(sel); }
        ridisegna();
      });
    };
    ante.addEventListener("click", e => { const b = e.target.closest(".pf-st"); if (!b) return; sel = b.dataset.r === sel ? null : b.dataset.r; ridisegna(); });
    sh.querySelector("#pAdd").onclick = () => {
      const s = sh.querySelector("#pNuova"), tipo = s.value; if (!tipo) { toast("Scegli che stanza aggiungere"); return; }
      const radice = NOME_TIPO[tipo] || TIPI[tipo]; let n = radice, k = 2;
      while (D[n] || stanze().includes(n)) n = `${radice} ${k++}`;
      D[n] = { tipo }; const pos = sel && dove(sel); (pos ? F[pos[0]] : F[F.length - 1] || (F[0] = [])).push(n);
      sel = n; s.value = ""; ridisegna();
    };
    sh.querySelector("#pPiano").onclick = () => { F.push([]); ridisegna(); };
    sh.querySelector("#pAuto").onclick = () => { const T = {}; F.flat().forEach(r => { T[r] = tipoDi(r, D); }); F.splice(0, F.length, ...disponiAuto(T, dimoraMia())); sel = null; ridisegna(); toast("Stanze ridistribuite: salva se ti piace"); };
    sh.querySelector("#pSalva").onclick = async () => {
      try {
        const P = F.filter(f => f.length), nomi = Object.keys(D).filter(r => r !== "Tutta la casa");
        const pi = {}; P.forEach((f, y) => f.forEach((r, x) => { pi[r] = { tipo: tipoDi(r, D), x, y, w: 1, h: 1 }; }));
        await db.doc("config/casa").update({ piani: P, pianta: pi, stanze: nomi });
        chiudiSheet(); toast("Pianta salvata");
      } catch (e) { errore(e); }
    };
    ridisegna();
  });
}

function apriCrediti() {
  window.OLW_SPRITE.carica().then(() => {
    const cr = window.OLW_SPRITE.catalogo().crediti, autori = [...new Map(cr.flatMap(c => c.autori).map(a => [a.toLowerCase(), a])).values()].sort((a, b) => a.localeCompare(b)), lic = [...new Set(cr.flatMap(c => c.licenze))].sort();
    apriSheet(`<h2>Crediti</h2>
      <p class="muted small" style="margin:0">I personaggi sono composti con gli sprite del <b>Liberated Pixel Cup</b> e dell'<i>Universal LPC Spritesheet Character Generator</i>, opera di tanti artisti. Le immagini restano sotto le loro licenze: ${esc(lic.join(", "))}.</p>
      <div class="panel fr-stone small" style="line-height:1.6">${autori.map(esc).join(" · ")}</div>
      <p class="muted small" style="margin:0">Elenco completo con le fonti: <a href="https://github.com/GiadaJennyQafalia/our-little-world/blob/main/CREDITI.md" target="_blank" rel="noopener">CREDITI.md</a>. Le card delle classi, le porte e gli arredi sono illustrazioni generate con l'AI.</p>
      <div class="sheet-actions"><button class="btn ghost" data-close>Chiudi</button></div>`);
  }).catch(() => toast("Non riesco a caricare i crediti"));
}
function apriSemplice(titolo, campi, onSave, nota) {
  apriSheet(`<h2>${titolo}</h2>${nota ? `<p class="muted small" style="margin:0">${nota}</p>` : ""}
    ${campi.map(c => c.radio ? `<div class="field"><span class="lab">${c.label}</span>${radio(c.name, c.radio, c.value)}</div>` : `<div class="field"><label for="x-${c.name}">${c.label}</label><input type="${c.type || "text"}" id="x-${c.name}" name="${c.name}" ${c.type === "number" ? 'inputmode="numeric" min="0"' : 'maxlength="60"'} value="${esc(c.value ?? "")}"></div>`).join("")}
    <p class="err" id="xErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="xOk">Salva</button></div>`, sh => {
    sh.querySelector("#xOk").onclick = async () => {
      const v = {}; for (const c of campi) v[c.name] = val(sh, c.name).trim();
      const msg = onSave(v, sh);
      if (typeof msg === "string") { const e = sh.querySelector("#xErr"); e.textContent = msg; e.hidden = false; return; }
      try { await msg; chiudiSheet(); } catch (e) { errore(e); }
    };
  });
}
/* Premi pronti: un elenco di idee condiviso dalla casa (config/casa.ideePremi), modificabile dall'app.
   Finché nessuno lo cambia vale l'elenco di partenza qui sotto. Ognuno aggiunge ai suoi premi le idee che vuole. */
const IDEE_PARTENZA = [
  ["Film a scelta", 150], ["Colazione a letto", 150], ["Serata giochi da tavolo", 150], ["Mazzo di fiori", 150],
  ["Torta o dolce fatto in casa", 450], ["Massaggio", 450], ["Pizza a domicilio", 450], ["Libro o fumetto a scelta", 450],
  ["Cena a scelta: ", 900], ["Uscita a scelta: gita, mostra o passeggiata", 900]
].map(([nome, costo]) => ({ nome, costo }));
const ideePremi = () => (S.config && Array.isArray(S.config.ideePremi) ? S.config.ideePremi : IDEE_PARTENZA);
const salvaIdee = lista => db.doc("config/casa").update({ ideePremi: lista });
/* Campo prezzo: le tre taglie oppure un prezzo libero. */
const TAGLIE = [[150, "Piccolo · 150"], [450, "Medio · 450"], [900, "Grande · 900"]];
const campoPrezzo = costo => {
  const taglia = TAGLIE.some(([c]) => c === +costo);
  return `<div class="field"><span class="lab">Costo in monete</span>${radio("costo", TAGLIE, taglia ? +costo : null)}<label class="small muted" for="x-libero">oppure un prezzo libero</label><input type="number" inputmode="numeric" min="1" id="x-libero" value="${taglia || !costo ? "" : +costo}" style="max-width:140px"></div>`;
};
const leggiPrezzo = sh => { const l = Math.round(+sh.querySelector("#x-libero").value || 0); return l > 0 ? l : +val(sh, "costo") || 0; };
function collegaPrezzo(sh) {
  sh.querySelector("#x-libero").addEventListener("input", () => sh.querySelectorAll('[name="costo"]').forEach(r => { r.checked = false; }));
  sh.querySelectorAll('[name="costo"]').forEach(r => r.addEventListener("change", () => { sh.querySelector("#x-libero").value = ""; }));
}
function nuovoPremio() {
  const miei = new Set(S.premi.filter(p => p.giocatore === me).map(p => p.nome)), idee = ideePremi();
  apriSheet(`<h2>Nuovo premio</h2>
    <div class="field"><span class="lab">Idee pronte</span>${idee.length ? `<div class="idee">${idee.map((x, i) => `<button type="button" data-i="${i}" ${miei.has(x.nome) ? "disabled" : ""}>${esc(x.nome.replace(/:\s*$/, ""))} · <span class="num">${x.costo}</span></button>`).join("")}</div>` : '<span class="muted small">Nessuna idea in elenco.</span>'}
      <span class="muted small">Tocca un'idea per riempire il modulo, poi cambia nome o prezzo se vuoi. <button type="button" class="linkbtn" id="xIdee">Modifica le idee</button></span></div>
    <div class="field"><label for="x-nome">Premio</label><input type="text" id="x-nome" name="nome" maxlength="60"></div>
    ${campoPrezzo(450)}
    <p class="err" id="xErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="xOk">Salva</button></div>`, sh => {
    collegaPrezzo(sh);
    sh.querySelector("#xIdee").onclick = () => apriIdee();
    const box = sh.querySelector(".idee");
    if (box) box.onclick = e => {
      const b = e.target.closest("button[data-i]"); if (!b) return; const x = idee[+b.dataset.i];
      sh.querySelectorAll(".idee button").forEach(y => y.setAttribute("aria-pressed", y === b));
      const inp = sh.querySelector("#x-nome"); inp.value = x.nome;
      const r = sh.querySelector(`[name="costo"][value="${x.costo}"]`); sh.querySelectorAll('[name="costo"]').forEach(y => { y.checked = y === r; }); sh.querySelector("#x-libero").value = r ? "" : x.costo;
      if (/:\s*$/.test(x.nome)) { inp.focus(); inp.setSelectionRange(x.nome.length, x.nome.length); }
    };
    sh.querySelector("#xOk").onclick = async () => {
      const nm = sh.querySelector("#x-nome").value.trim().replace(/:\s*$/, ""), c = leggiPrezzo(sh);
      const err = msg => { const e = sh.querySelector("#xErr"); e.textContent = msg; e.hidden = false; };
      if (!nm) return err("Scrivi il nome del premio."); if (!c) return err("Scegli un prezzo.");
      try { await db.collection("premi").add({ nome: nm, costo: c, giocatore: me, ts: Date.now() }); chiudiSheet(); toast("Premio aggiunto"); } catch (e) { errore(e); }
    };
  });
}
/* Menu ⋯ di un premio: modifica nome e prezzo, oppure elimina. */
function menuPremio(p) {
  apriSheet(`<h2>${esc(p.nome)}</h2>
    <div class="field"><label for="x-nome">Premio</label><input type="text" id="x-nome" maxlength="60" value="${esc(p.nome)}"></div>
    ${campoPrezzo(p.costo)}
    <p class="err" id="xErr" hidden></p>
    <div class="sheet-actions"><button class="btn ghost danger" id="xDel">Elimina</button><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="xOk">Salva</button></div>`, sh => {
    collegaPrezzo(sh);
    sh.querySelector("#xDel").onclick = () => conferma("Eliminare il premio?", esc(p.nome), "Elimina", () => db.doc("premi/" + p.id).delete());
    sh.querySelector("#xOk").onclick = async () => {
      const nm = sh.querySelector("#x-nome").value.trim(), c = leggiPrezzo(sh), e = sh.querySelector("#xErr");
      if (!nm || !c) { e.textContent = !nm ? "Scrivi il nome del premio." : "Scegli un prezzo."; e.hidden = false; return; }
      try { await db.doc("premi/" + p.id).update({ nome: nm, costo: c }); chiudiSheet(); toast("Premio aggiornato"); } catch (er) { errore(er); }
    };
  });
}
/* Elenco delle idee, condiviso: aggiungi, cambia, togli. */
function apriIdee() {
  const disegna = () => {
    const idee = ideePremi();
    apriSheet(`<h2>Idee per i premi</h2>
      <p class="muted small" style="margin:0">L'elenco è lo stesso per te e per ${esc(nome(altroEroe()) || "l'altro eroe")}. Cambiarlo non tocca i premi già nelle vostre liste.</p>
      <div class="list">${idee.map((x, i) => `<div class="reward fr-stone"><span style="min-width:0"><span class="rn">${esc(x.nome.replace(/:\s*$/, ""))}</span><br><span class="muted small num">${fmt(x.costo)} monete</span></span><span class="row-actions" style="flex:none"><button class="btn sm" data-ed="${i}">Cambia</button><button class="btn sm ghost" data-del="${i}" aria-label="Togli ${esc(x.nome)}">Togli</button></span></div>`).join("") || '<div class="empty fr-dash small">Nessuna idea.</div>'}</div>
      <div class="sheet-actions"><button class="btn ghost" id="iReset">Ripristina l'elenco iniziale</button><button class="btn" id="iAdd">Aggiungi idea</button><button class="btn ghost" data-close>Chiudi</button></div>`, sh => {
      sh.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const l = [...ideePremi()]; l.splice(+b.dataset.del, 1); salvaIdee(l).then(disegna, errore); });
      sh.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => formIdea(+b.dataset.ed));
      sh.querySelector("#iAdd").onclick = () => formIdea(-1);
      sh.querySelector("#iReset").onclick = () => conferma("Ripristinare l'elenco iniziale?", "Le idee tornano quelle di partenza.", "Ripristina", () => salvaIdee(IDEE_PARTENZA).then(() => setTimeout(apriIdee, 50)));
    });
  };
  const formIdea = i => {
    const x = i >= 0 ? ideePremi()[i] : { nome: "", costo: 450 };
    apriSheet(`<h2>${i >= 0 ? "Cambia idea" : "Nuova idea"}</h2>
      <div class="field"><label for="x-nome">Idea</label><input type="text" id="x-nome" maxlength="60" value="${esc(x.nome)}"></div>
      ${campoPrezzo(x.costo)}<p class="err" id="xErr" hidden></p>
      <div class="sheet-actions"><button class="btn ghost" id="xBack">Indietro</button><button class="btn prime" id="xOk">Salva</button></div>`, sh => {
      collegaPrezzo(sh);
      sh.querySelector("#xBack").onclick = () => disegna();
      sh.querySelector("#xOk").onclick = async () => {
        const nm = sh.querySelector("#x-nome").value.trim(), c = leggiPrezzo(sh), e = sh.querySelector("#xErr");
        if (!nm || !c) { e.textContent = !nm ? "Scrivi l'idea." : "Scegli un prezzo."; e.hidden = false; return; }
        const l = [...ideePremi()]; if (i >= 0) l[i] = { nome: nm, costo: c }; else l.push({ nome: nm, costo: c });
        try { await salvaIdee(l); disegna(); toast(i >= 0 ? "Idea cambiata" : "Idea aggiunta"); } catch (er) { errore(er); }
      };
    });
  };
  disegna();
}
function conferma(titolo, testo, etichetta, azione) {
  apriSheet(`<h2>${titolo}</h2><p style="margin:0">${testo}</p><div class="sheet-actions"><button class="btn ghost" data-close>Annulla</button><button class="btn prime" id="kOk">${etichetta}</button></div>`, sh => {
    sh.querySelector("#kOk").onclick = async () => { try { await azione(); chiudiSheet(); } catch (e) { errore(e); } };
  });
}

/* ---------- Azioni ---------- */
const trova = (arr, id) => arr.find(x => x.id === id);
const libere = new Set(["pianta", "filtro", "fcat", "fstanza", "sgab", "stanza", "indietro", "vaiMissioni", "chi"]);
document.addEventListener("click", e => {
  const nav = e.target.closest("nav.tabs button");
  if (nav) { S.view = nav.dataset.view; try { localStorage.setItem("olw-view", S.view); } catch (x) {} window.scrollTo(0, 0); render(); return; }
  const b = e.target.closest("[data-act]"); if (!b || e.composedPath().some(n => n.classList && n.classList.contains("sheet"))) return; /* composedPath: il bersaglio può essere già stato tolto dalla pagina da uno sheet che si è ridisegnato */
  if (!db) return;
  const id = b.dataset.id, act = b.dataset.act;
  if (act === "comprato") return;
  if (!(me && S.giocatori[me]) && !libere.has(act)) { apriChi(); return; }
  switch (act) {
    case "chi": apriChi(); break;
    case "pianta": apriPianta(); break;
    case "stanza": S.view = "stanza"; S.stanzaSel = b.dataset.r; render(); window.scrollTo(0, 0); break;
    case "indietro": S.view = "casa"; render(); window.scrollTo(0, 0); break;
    case "vaiMissioni": S.view = "missioni"; S.fStanza = b.dataset.r; S.fCat = "tutte"; render(); window.scrollTo(0, 0); break;
    case "fcat": S.fCat = b.dataset.k; render(); break;
    case "fstanza": S.fStanza = b.dataset.r; render(); break;
    case "cambiaGiorno": cambiaGiorno(); break;
    case "cambioExtra": conBonus("cambio", () => cambiaGiorno(true)); break;
    case "compraBonus": compraBonus(b.dataset.k); break;
    case "compraArredo": compraArredo(id); break;
    case "arrTipo": S.arrTipo = b.dataset.k; render(); break;
    case "arreda": apriArreda(S.stanzaSel); break;
    case "sistema": sistemaOggetto(id); break;
    case "museoOrdine": { S.museoRiordina = false; const g = S.giocatori[me]; db.doc("giocatori/" + me).update({ museo: { ...(g.museo || {}), ordine: b.dataset.k, mano: (g.museo && g.museo.mano) || ordinaMuseo(me, posseduti(me).map(arredo).filter(Boolean)).map(a => a.id) } }).catch(errore); break; }
    case "museoRiordina": { S.museoRiordina = !S.museoRiordina; const g = S.giocatori[me]; if (S.museoRiordina && ((g.museo || {}).ordine !== "mano")) db.doc("giocatori/" + me).update({ museo: { ...(g.museo || {}), ordine: "mano", mano: ordinaMuseo(me, posseduti(me).map(arredo).filter(Boolean)).map(a => a.id) } }).catch(errore); render(); break; }
    case "museoSposta": spostaInMuseo(id, +b.dataset.d).catch(errore); break;
    case "vaiArredi": chiudiSheet(); S.view = "premi"; S.premiTab = "bottega"; S.reparto = "arredi"; render(); window.scrollTo(0, 0); break;
    case "usaPozione": cambiaBonus(me, "pozione", -1).then(() => db.doc("giocatori/" + me).update({ pozione: true })).then(() => toast("Pozione attiva: +50% di monete sulla prossima missione"), errore); break;
    case "fatta": { const f = trova(S.faccende, id); if (f) { b.disabled = true; completa(f, [me]); } break; }
    case "prenota": {
      const f = trova(S.faccende, id); if (!f) break;
      const mia = f.prenDa === me && f.prenFino > Date.now();
      db.doc("faccende/" + f.id).update(mia ? { prenDa: null, prenFino: 0 } : { prenDa: me, prenFino: Date.now() + 3 * HOUR })
        .then(() => toast(mia ? "Prenotazione tolta" : "Prenotata per 3 ore"), errore);
      break;
    }
    case "menu": { const f = trova(S.faccende, id); if (f) apriMenu(f); break; }
    case "extra": formFaccenda(null, "extra"); break;
    case "giorno": { S.cron = S.cron || {}; const k = b.dataset.k, ora = S.cron[k] != null ? S.cron[k] : k === oggiKey(); S.cron[k] = !ora; render(); break; }
    case "piugiorni": S.cronN = (S.cronN || 7) + 7; render(); break;
    case "catalogo": apriSetup(true); break;
    case "profilo": apriProfilo(me, false); break;
    case "gira": S.vetRiga = [2, 1, 0, 3][([2, 1, 0, 3].indexOf(S.vetRiga == null ? 2 : S.vetRiga) + 1) % 4]; render(); break;
    case "armadio": S.armadioAperto = true; render(); { const el = document.getElementById("armadio"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); } break;
    case "annulla": { const c = trova(S.comp, id); if (c) conferma("Annullare il completamento?", `${esc(c.nome)}: i ${c.punti} punti vengono tolti a ${esc((c.giocatori || []).map(nome).join(" e "))}.`, "Annulla completamento", () => annulla(id)); break; }
    case "nuovopremio": nuovoPremio(); break;
    case "delpremio": { const p = trova(S.premi, id); if (p) menuPremio(p); break; }
    case "riscatta": { const p = trova(S.premi, id); if (p) conferma("Riscattare il premio?", `${esc(p.nome)} costa ${fmt(p.costo)} monete. A ${esc(nome(me))} restano ${fmt(moneteDi(me) - p.costo)} monete.`, "Riscatta", () => db.collection("riscatti").add({ premioId: p.id, nome: p.nome, costo: p.costo, giocatore: me, ts: Date.now(), consegnato: false }).then(() => toast("Premio riscattato"))); break; }
    case "consegnato": db.doc("riscatti/" + id).update({ consegnato: true }).catch(errore); break;
    case "premiTab": S.premiTab = b.dataset.t; render(); break;
    case "reparto": S.reparto = b.dataset.k; render(); break;
    case "compra": compraOggetto(b.dataset.t, b.dataset.sl, id); break;
    case "regaloAcc": { const g = S.giocatori[me]; if (g && regaloAcc(g) && SP().ACCESSORI[id]) { const sb = [...(g.sbloccati || []), "acc/" + id]; db.doc("giocatori/" + me).update({ sbloccati: sb }).then(() => toast("Il tuo primo accessorio! Lo metti dalla scheda dell'animale"), errore); } break; }
    case "regaloPet": { const g = S.giocatori[me]; if (g && regaloPet(g)) { const sb = [...(g.sbloccati || []), "pet/" + id]; db.doc("giocatori/" + me).update({ sbloccati: sb }).then(() => toast("Il tuo primo animale! Lo trovi nell'armadio"), errore); } break; }
    case "armadioAnimPorte": S.armadioAnimAperto = !S.armadioAnimAperto; render(); break;
    case "apriAcc": apriAccessorio(id); break;
    case "armadioPorte": S.armadioAperto = !S.armadioAperto; render(); break;
    case "armItem": azArmadio(b.dataset.t, b.dataset.sl, id); break;
    case "apriAnimale": apriAnimale(id); break;
    case "vaiBottega": S.view = "premi"; S.premiTab = "bottega"; render(); window.scrollTo(0, 0); break;
    case "vaiSfida": S.view = "premi"; S.premiTab = "sfida"; render(); window.scrollTo(0, 0); break;
    case "nuovasfida": if (Object.keys(S.giocatori).length < 2) toast("Serve un secondo eroe"); else formSfida(null); break;
    case "accettasfida": { const x = S.sfide[id]; if (x) formSfida({ ...x, id }); break; }
    case "annullasfida": { const x = S.sfide[id]; if (x) conferma(x.stato === "proposta" ? (x.da === me ? "Ritirare la sfida?" : "Rifiutare la sfida?") : "Annullare la sfida?", x.stato === "proposta" ? "La proposta sparisce." : "La sfida in corso viene cancellata, senza vincitore.", "Sì", () => x.stato === "proposta" && x.da !== me ? db.doc("sfide/" + id).update({ stato: "rifiutata" }) : db.doc("sfide/" + id).delete()); break; }
    case "sfidaConsegnato": db.doc("sfide/" + id).update({ consegnato: true }).catch(errore); break;
    case "sgab": S.sgab = b.dataset.t; render(); break;
    case "livello": case "scorta": case "finendo": case "delprodotto": azProdotto(act, id, b.dataset); break;
    case "nuovoprodotto": formProdotto(null); break;
    case "controllo": apriControllo(); break;
    case "prodotto": apriProdotto(id); break;
    case "nuovaspesa": apriSemplice("Lista della spesa", [{ name: "testo", label: "Cosa comprare" }], v => v.testo ? db.collection("spesa").add({ testo: v.testo, prodottoId: null, ts: Date.now() }) : "Scrivi cosa comprare."); break;
  }
});
document.addEventListener("change", e => {
  const b = e.target.closest('[data-act="comprato"]'); if (!b || !b.checked) return;
  const x = trova(S.spesa, b.dataset.id); if (!x) return;
  const p = x.prodottoId ? trova(S.prodotti, x.prodottoId) : null;
  b.checked = false;
  const aprire = !p || p.livello === "finito" || p.livello === "quasi finito";
  apriSemplice("Comprato", [
    { name: "tipo", label: "Tipo", value: p ? p.tipo : x.testo },
    { name: "q", label: "Quante confezioni", type: "number", value: 1 },
    { name: "dest", label: "Cosa fai con quella nuova", radio: [["apri", "La apro subito"], ["scorta", "La metto in scorta"]], value: aprire ? "apri" : "scorta" }
  ], v => {
    const q = Math.max(1, Math.round(+v.q || 1));
    if (!v.tipo) return "Scrivi il tipo di prodotto.";
    const apri = v.dest === "apri";
    const dati = { tipo: v.tipo, scorta: (p ? p.scorta || 0 : 0) + (apri ? q - 1 : q) };
    if (apri) dati.livello = "pieno";
    const fatto = p ? db.doc("prodotti/" + p.id).update(dati) : db.collection("prodotti").add({ ...dati, livello: apri ? "pieno" : "finito", ts: Date.now() });
    return fatto.then(() => db.doc("spesa/" + x.id).delete()).then(() => toast(apri ? "Confezione nuova in uso" : "Messo in scorta nello sgabuzzino"));
  }, "Se la apri subito sostituisce quella finita; altrimenti resta chiusa nello sgabuzzino.");
});
$("#fab").onclick = () => db && me && formFaccenda(null);
$("#btnSettings").onclick = () => { if (db && me && S.giocatori[me]) apriImpostazioni(); else if (db) apriChi(); };
$("#heroChip").onclick = () => db && apriChi();
setInterval(() => { if (!$("#scrim")) render(); }, 60000);

/* ---------- Avvio ---------- */
function leggiCollegamento() {
  const c = window.OLW_CONFIG || {};
  if (c.supabaseUrl && c.supabaseKey) return { url: c.supabaseUrl, key: c.supabaseKey };
  try { const x = JSON.parse(localStorage.getItem("olw-sb") || "null"); if (x && x.url && x.key) return x; } catch (e) {}
  return null;
}
function schermata(html, onMount) {
  document.body.classList.add("pre");
  $("#view").innerHTML = `<section class="gate">${html}</section>`;
  if (onMount) onMount($("#view .gate"));
}
const stemma = `<div class="gate-crest">${pix([
  "......aa......", ".....abba.....", "....abbbba....", "...abbbbbba...", "..abbbbbbbba..", ".aaaaaaaaaaaa.",
  "..bccbbbbccb..", "..bccbbbbccb..", "..bbbbddbbbb..", "..bbbbddbbbb..", "..bbbbddbbbb..", ".eeeeeeeeeeee."
], { a: "#7a4a6a", b: "#4b3f5c", c: "#f2c062", d: "#2a1f33", e: "#3c5a3a" }, "crest")}</div>`;

function chiediCollegamento(msg) {
  schermata(`${stemma}<h2>Collega il regno</h2>
    <p class="muted small">Serve una volta sola per telefono: incolla i due valori che trovi in Supabase → Project Settings → API.</p>
    <div class="field"><label for="gUrl">Project URL</label><input type="text" id="gUrl" placeholder="https://xxxx.supabase.co" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <div class="field"><label for="gKey">anon public key</label><input type="text" id="gKey" placeholder="eyJ..." autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <p class="err" id="gErr" ${msg ? "" : "hidden"}>${esc(msg || "")}</p>
    <button class="btn prime big" id="gOk">Collega</button>`, g => {
    g.querySelector("#gOk").onclick = () => {
      const url = g.querySelector("#gUrl").value.trim().replace(/\/+$/, ""), key = g.querySelector("#gKey").value.trim();
      if (!/^https:\/\/.+/.test(url) || key.length < 20) { const e = g.querySelector("#gErr"); e.textContent = "Controlla i due valori: l'URL inizia con https:// e la chiave è lunga."; e.hidden = false; return; }
      try { localStorage.setItem("olw-sb", JSON.stringify({ url, key })); } catch (e) {}
      location.reload();
    };
  });
}

function chiediAccesso() {
  schermata(`${stemma}<h2>Entra nella dimora</h2>
    <p class="muted small">Ognuno entra con il suo account: così l'app ricorda il tuo eroe su ogni telefono.</p>
    <div class="field"><label for="aMail">Email</label><input type="email" id="aMail" autocomplete="email" inputmode="email" autocapitalize="off"></div>
    <div class="field"><label for="aPass">Password</label><input type="password" id="aPass" autocomplete="current-password" minlength="6"></div>
    <p class="err" id="aErr" hidden></p>
    <p class="ok small" id="aOk" hidden></p>
    <button class="btn prime big" id="aIn">Entra</button>
    <button class="btn ghost" id="aNew">Prima volta? Crea l'account</button>
    <button class="linkbtn" id="aReset">Ho dimenticato la password</button>`, g => {
    const mail = () => g.querySelector("#aMail").value.trim(), pass = () => g.querySelector("#aPass").value;
    const err = t => { const e = g.querySelector("#aErr"); e.textContent = t; e.hidden = !t; g.querySelector("#aOk").hidden = true; };
    const ok = t => { const e = g.querySelector("#aOk"); e.textContent = t; e.hidden = false; g.querySelector("#aErr").hidden = true; };
    const traduci = e => /invalid login/i.test(e.message) ? "Email o password non corrette." : /not confirmed/i.test(e.message) ? "Conferma prima l'email: apri il link che ti è arrivato." : /already registered/i.test(e.message) ? "Questa email ha già un account: usa Entra." : /password/i.test(e.message) ? "La password deve avere almeno 6 caratteri." : "Qualcosa non ha funzionato: " + e.message;
    g.querySelector("#aIn").onclick = async () => {
      if (!mail() || !pass()) return err("Scrivi email e password.");
      const { error } = await sb.auth.signInWithPassword({ email: mail(), password: pass() });
      if (error) err(traduci(error)); else location.reload();
    };
    g.querySelector("#aNew").onclick = async () => {
      if (!mail() || pass().length < 6) return err("Scrivi l'email e una password di almeno 6 caratteri.");
      const { data, error } = await sb.auth.signUp({ email: mail(), password: pass(), options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) return err(traduci(error));
      if (data.session) location.reload(); else ok("Account creato. Apri la mail di conferma, tocca il link e poi torna qui a premere Entra.");
    };
    g.querySelector("#aReset").onclick = async () => {
      if (!mail()) return err("Scrivi prima la tua email.");
      const { error } = await sb.auth.resetPasswordForEmail(mail(), { redirectTo: location.origin + location.pathname });
      if (error) err(traduci(error)); else ok("Ti ho mandato una mail per scegliere una nuova password.");
    };
  });
}

function chiediNuovaPassword() {
  schermata(`${stemma}<h2>Nuova password</h2>
    <div class="field"><label for="nPass">Password nuova</label><input type="password" id="nPass" autocomplete="new-password" minlength="6"></div>
    <p class="err" id="nErr" hidden></p><button class="btn prime big" id="nOk">Salva</button>`, g => {
    g.querySelector("#nOk").onclick = async () => {
      const p = g.querySelector("#nPass").value;
      if (p.length < 6) { const e = g.querySelector("#nErr"); e.textContent = "Almeno 6 caratteri."; e.hidden = false; return; }
      const { error } = await sb.auth.updateUser({ password: p });
      if (error) { const e = g.querySelector("#nErr"); e.textContent = error.message; e.hidden = false; } else location.replace(location.pathname);
    };
  });
}

/* ---------- La casa: ognuno vede solo i dati della casa di cui fa parte ---------- */
async function trovaCasa() {
  const { data, error } = await sb.from("membri_casa").select("casa_id, casa(id, nome, codice)").eq("user_id", utente.id);
  if (error) {
    console.error(error);
    schermata(`${stemma}<h2>Nessuna connessione</h2><p class="muted small">Non riesco a leggere la tua casa. Controlla la connessione e riapri l'app.</p><p class="err small">${esc((error.code ? error.code + " · " : "") + (error.message || ""))}</p><button class="btn prime big" id="cRiprova">Riprova</button>`, g => { g.querySelector("#cRiprova").onclick = () => location.reload(); });
    return null;
  }
  const case_ = (data || []).map(r => r.casa).filter(Boolean);
  if (!case_.length) { chiediCasa(); return null; }
  let scelta = null;
  try { scelta = localStorage.getItem("olw-casa"); } catch (e) {}
  return case_.find(c => c.id === scelta) || case_[0];
}

function chiediCasa() {
  schermata(`${stemma}<h2>La tua casa</h2>
    <p class="muted small">Crea una casa nuova, oppure entra in quella di chi abita con te usando il suo codice invito.</p>
    <p class="muted small" style="margin-top:-6px">Privacy: i dati di ogni casa sono separati dalle altre, ma chi gestisce l'app può vederli dal pannello del registro dati (email, nomi, faccende, punteggi).</p>
    <div class="field"><label for="cNome">Nome della casa</label><input type="text" id="cNome" maxlength="40" placeholder="La nostra casa"></div>
    <button class="btn prime big" id="cCrea">Crea una nuova casa</button>
    <div class="field" style="margin-top:18px"><label for="cCodice">Codice invito</label><input type="text" id="cCodice" placeholder="GUFO-4821" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>
    <button class="btn ghost" id="cEntra">Entra con un codice</button>
    <p class="err" id="cErr" hidden></p>
    <button class="linkbtn" id="cEsci">Esci da ${esc(utente.email || "questo account")}</button>`, g => {
    const err = t => { const e = g.querySelector("#cErr"); e.textContent = t; e.hidden = !t; };
    const entra = id => { try { localStorage.setItem("olw-casa", id); localStorage.removeItem("olw-hero"); } catch (e) {} location.reload(); };
    g.querySelector("#cCrea").onclick = async () => {
      const { data, error } = await sb.rpc("crea_casa", { p_nome: g.querySelector("#cNome").value.trim() });
      if (error) return err("Non sono riuscita a creare la casa: " + error.message);
      entra(data.id);
    };
    g.querySelector("#cEntra").onclick = async () => {
      const codice = g.querySelector("#cCodice").value.trim();
      if (!codice) return err("Scrivi il codice invito che ti hanno mandato.");
      const { data, error } = await sb.rpc("entra_con_codice", { p_codice: codice });
      if (error) return err(/non valido/i.test(error.message) ? "Codice non valido: controlla lettere e numeri." : "Qualcosa non ha funzionato: " + error.message);
      entra(data.id);
    };
    g.querySelector("#cEsci").onclick = async () => { await sb.auth.signOut(); location.reload(); };
  });
}

async function avvio() {
  const col = leggiCollegamento();
  if (!col) return chiediCollegamento();
  if (!(window.supabase && window.supabase.createClient)) {
    schermata(`${stemma}<h2>Nessuna connessione</h2><p class="muted small">Non riesco a raggiungere il registro della casa. Controlla la connessione e riapri l'app.</p><button class="btn prime big" onclick="location.reload()">Riprova</button>`);
    return;
  }
  sb = window.supabase.createClient(col.url, col.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  if (/type=recovery/.test(location.hash)) {
    sb.auth.onAuthStateChange(ev => { if (ev === "PASSWORD_RECOVERY") chiediNuovaPassword(); });
    return;
  }
  const { data: { session }, error } = await sb.auth.getSession();
  if (error && /fetch|network/i.test(error.message)) return chiediCollegamento("Non riesco a contattare Supabase: controlla URL e chiave.");
  if (!session) return chiediAccesso();
  utente = session.user;
  document.body.classList.remove("pre");
  $("#view").innerHTML = `<div class="notice fr-stone"><h2>Apertura della dimora…</h2><p class="muted small">Le candele si accendono.</p></div>`;

  casa = await trovaCasa();
  if (!casa) return;
  db = window.OLWStore.creaStore(sb, casa.id);
  winStart = inizioMese(Date.now() - 65 * DAY);

  if (!me) {
    try { const u = await db.doc("utenti/" + utente.id).get(); if (u.exists && u.data().eroe) { me = u.data().eroe; localStorage.setItem("olw-hero", me); } }
    catch (e) {
      console.error(e);
      if (e && (e.code === "42501" || /permission|security/i.test(e.message || ""))) {
        $("#view").innerHTML = `<div class="notice fr-stone"><h2>Porta chiusa</h2><p class="muted small">L'account ${esc(utente.email)} non fa parte di questa casa. Esci e rientra: potrai crearne una o entrare con un codice invito.</p><button class="btn" id="xEsci">Esci</button></div>`;
        $("#xEsci").onclick = async () => { try { localStorage.removeItem("olw-casa"); } catch (x) {} await sb.auth.signOut(); location.reload(); };
        return;
      }
    }
  }

  const coll = (name, key, q) => (q || db.collection(name)).onSnapshot(s => { S[key] = s.docs.map(d => ({ id: d.id, ...d.data() })); if (key in S.loaded) S.loaded[key] = true; render(); }, err => { console.error(name, err); errore(err); });
  db.doc("config/casa").onSnapshot(s => {
    S.config = s.exists ? s.data() : null; S.loaded.config = true;
    if (!s.exists) db.doc("config/casa").set({ nome: (casa && casa.nome) || "Our little world", dimora: "castello", stanze: ["Bagno", "Camera", "Cucina", "Salotto", "Ingresso"] }).catch(errore);
    render();
  }, err => { console.error(err); errore(err); });
  coll("faccende", "faccende");
  db.collection("completamenti").where("ts", ">=", winStart).orderBy("ts", "desc").limit(1000).onSnapshot(s => {
    const prima = S.loaded.comp ? new Set(S.comp.map(c => c.id)) : null;
    S.comp = s.docs.map(d => ({ id: d.id, ...d.data() })); S.loaded.comp = true;
    /* Missione appena fatta (anche dall'altro telefono): chi l'ha fatta sorride per qualche secondo, raggiante se era la missione del giorno. */
    if (prima && window.OLW_SPRITE) for (const c of S.comp) if (!prima.has(c.id) && !c.annullato && Date.now() - c.ts < 60000) for (const g of c.giocatori || []) SP().emozione(g, c.bonus ? "happy2" : "happy", 7000);
    render();
  }, err => console.error("completamenti", err));
  if (window.OLW_SPRITE) { let tmE = 0; OLW_SPRITE.alFinireEmo = () => { clearTimeout(tmE); tmE = setTimeout(render, 80); }; }
  let archDone = false;
  db.collection("giocatori").onSnapshot(s => {
    S.giocatori = {}; s.docs.forEach(d => S.giocatori[d.id] = d.data()); S.loaded.giocatori = true; render();
    if (!archDone) { archDone = true; archivia(); }
  }, err => console.error(err));
  coll("premi", "premi"); coll("riscatti", "riscatti"); coll("prodotti", "prodotti"); coll("spesa", "spesa");
  db.collection("sfide").onSnapshot(s => { S.sfide = {}; s.docs.forEach(d => S.sfide[d.id] = d.data()); render(); });

  let nascostaDa = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { nascostaDa = Date.now(); return; }
    if (nascostaDa && Date.now() - nascostaDa > 20000) db.ricarica().then(render);
  });
}
avvio().catch(e => console.error(e));
})();
