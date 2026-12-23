import { hourKey, quand } from './meteo.js';
import { entretiensPour } from './entretien.js';

const JOUR = 86400000;
const HEURE = 3600000;

// Intervalle d'arrosage de base (jours) selon le besoin en eau
const BASE = { 1: 7, 2: 4, 3: 2 };
// Multiplicateur par mois (jan → déc) : en hiver on arrose beaucoup moins
const SAISON = [3, 3, 2, 1.3, 1, 0.9, 0.8, 0.8, 1, 1.4, 2.5, 3];
// Durée pendant laquelle une plante est "jeune" (jours depuis plantation)
const JEUNE = { annuelle: 30, vivace: 120, arbre: 365 };
// Après "Fait", on masque l'alerte météo pendant X heures
const MASQUE_H = { protection: 48, chaleur: 12, vent: 12, limaces: 24, mildiou: 24, pluie: 24 };

const heure = (key) => (key ? key.slice(11, 13) + 'h' : '');
const r1 = (x) => Math.round(x * 10) / 10;
const somme = (a) => a.reduce((s, h) => s + (h.rain || 0), 0);

// Résumé de la météo autour de l'heure actuelle
export function resumeMeteo(hours, now) {
  const k = hourKey(now);
  const i = hours.findIndex((h) => h.key === k);
  if (i < 0) return null;
  const cur = hours[i];
  const fut = (n) => hours.slice(i + 1, i + 1 + n);
  const pas = (n) => hours.slice(Math.max(0, i - n + 1), i + 1);
  const f12 = [cur, ...fut(11)];
  const f24 = [cur, ...fut(23)];
  const minH = f12.reduce((b, h) => (h.temp < b.temp ? h : b), f12[0]);
  const maxH = f24.reduce((b, h) => (h.temp > b.temp ? h : b), f24[0]);
  const gustH = f12.reduce((b, h) => (h.gust > b.gust ? h : b), f12[0]);
  const f48 = [cur, ...fut(47)];
  const min48 = f48.reduce((b, h) => (h.temp < b.temp ? h : b), f48[0]);
  const pluie = fut(12).find((h) => (h.rain || 0) >= 0.3);
  return {
    i,
    cur,
    rainNext6: somme(fut(6)),
    rainNext12: somme(fut(12)),
    rainNext24: somme(fut(24)),
    pluieKey: pluie ? pluie.key : null,
    f48,
    min48T: min48.temp,
    min48Key: min48.key,
    minT: minH.temp,
    minKey: minH.key,
    maxT: maxH.temp,
    gust: gustH.gust,
    gustKey: gustH.key,
    rainPast24: somme(pas(24)),
    rainPast48: somme(pas(48)),
  };
}

// Pluie minimale (mm sur la journée) pour compter comme un arrosage :
// l'hiver (peu d'évaporation) une petite pluie suffit, l'été il en faut plus.
function seuilPluie(jour) {
  const mo = Number(jour.slice(5, 7)) - 1;
  if ([10, 11, 0, 1].includes(mo)) return 1;
  if ([2, 9].includes(mo)) return 2;
  return 3;
}

// Dernière pluie "qui compte", au moment de la dernière goutte de cette journée
function dernierePluie(hours, i) {
  const jours = {};
  hours.slice(0, i + 1).forEach((h) => {
    const d = h.key.slice(0, 10);
    jours[d] = jours[d] || { sum: 0, last: null };
    jours[d].sum += h.rain || 0;
    if ((h.rain || 0) > 0.1) jours[d].last = h.key;
  });
  let best = null;
  Object.entries(jours).forEach(([jour, j]) => {
    if (j.sum >= seuilPluie(jour) && j.last) {
      const t = new Date(j.last);
      if (!best || t > best) best = t;
    }
  });
  return best;
}

function momentArrosage(m, now) {
  const h = now.getHours();
  if (m.minT <= 1) {
    return h < 16
      ? 'Arrose en début d’après-midi (gel prévu cette nuit, pas le soir)'
      : 'Gel prévu cette nuit : attends demain en milieu de journée';
  }
  if (m.maxT >= 25) {
    if (h < 10) return 'Arrose maintenant, il fait encore frais';
    if (h < 19) return 'Arrose ce soir après 19h (trop chaud maintenant)';
    return 'Arrose maintenant, en soirée';
  }
  if ([10, 11, 0, 1, 2].includes(now.getMonth())) return 'Arrose en milieu de journée, au plus doux';
  return h < 19 ? 'Arrose dans la journée, de préférence le matin' : 'Arrose maintenant ou demain matin';
}

export function genererTaches({ cultures, parcelles, hours, faits, now }) {
  const m = hours && hours.length ? resumeMeteo(hours, now) : null;
  if (!m) return { m: null, taches: [], reportees: [] };

  const pMap = Object.fromEntries(parcelles.map((p) => [p.id, p]));
  const lastWet = dernierePluie(hours, m.i);
  const mois = now.getMonth();
  const taches = [];
  const reportees = [];

  // Humidité prolongée (mildiou) : 48 h passées + 12 h à venir
  const fenetre = hours.slice(Math.max(0, m.i - 47), m.i + 13);
  const heuresMildiou = fenetre.filter((h) => h.hum >= 90 && h.temp >= 10 && h.temp <= 25).length;
  const saisonMildiou = mois >= 3 && mois <= 9;

  for (const c of cultures) {
    const p = pMap[c.parcelle_id] || { nom: 'Sans parcelle', exposition: 'soleil' };
    const plantation = new Date(c.date_plantation + 'T12:00').getTime();
    const age = (now.getTime() - plantation) / JOUR;
    if (age < 0) continue; // pas encore plantée
    const cycle = c.cycle || 'annuelle';
    const jeune = age < (JEUNE[cycle] ?? 30);

    const add = (type, prio, detail, liste = taches) =>
      liste.push({ id: `${c.id}-${type}`, type, cle: type, prio, detail, culture: c, parcelle: p, parcelleId: c.parcelle_id });
    const faitsCulture = (type) => faits.filter((f) => f.culture_id === c.id && f.type === type);
    const recent = (type) =>
      faitsCulture(type).some((f) => now - new Date(f.done_at) < MASQUE_H[type] * HEURE);

    // --- Arrosage ---
    if (m.maxT >= 4) {
      let intervalle = BASE[c.besoin_eau || 2] * SAISON[mois];
      // Un jeune plant est plus gourmand, sauf en hiver (sol froid, peu d'évaporation)
      if (jeune && ![10, 11, 0, 1, 2].includes(mois)) intervalle *= 0.5;
      if (p.exposition === 'soleil') intervalle *= 0.85;
      else if (p.exposition === 'ombre') intervalle *= 1.4;
      if (m.maxT >= 30) intervalle *= 0.6;
      else if (m.maxT >= 26) intervalle *= 0.8;
      intervalle = Math.max(1, intervalle);

      const refs = [plantation];
      faitsCulture('arrosage').forEach((f) => refs.push(new Date(f.done_at).getTime()));
      if (lastWet) refs.push(lastWet.getTime());
      const jours = (now.getTime() - Math.max(...refs)) / JOUR;

      if (jours >= intervalle) {
        const depuis = jours > 30 ? 'plus de 30 j' : `${Math.round(jours)} j`;
        const info = `dernier arrosage ou pluie : il y a ${depuis} (seuil ~${Math.round(intervalle)} j)`;
        const pluieProche = m.rainNext6 >= 2 || m.rainNext12 >= 4;
        const gelCeSoir = m.minT <= 1 && now.getHours() >= 16;
        if (pluieProche) {
          add('arrosage', 0, `Inutile : pluie prévue vers ${heure(m.pluieKey)} (~${r1(m.rainNext12)} mm). ${info}`, reportees);
        } else if (gelCeSoir) {
          add('arrosage', 0, `Pas ce soir (gel prévu à ${heure(m.minKey)}) : arrose demain en milieu de journée. ${info}`, reportees);
        } else {
          add('arrosage', jours >= intervalle * 1.5 ? 2 : 1, `${momentArrosage(m, now)} — ${info}`);
        }
      }
    }

    // --- Gel : on regarde 48 h devant pour prévenir à l'avance ---
    const seuilGel = c.gel_sensible ? 2 : -4;
    const hGel = m.f48.find((h) => h.temp <= seuilGel);
    if (hGel && (c.gel_sensible || jeune) && !recent('protection')) {
      const idx = m.f48.indexOf(hGel);
      const froid = Math.min(...m.f48.slice(idx, idx + 12).map((h) => h.temp));
      const proche = idx <= 12;
      const conseil = proche
        ? c.gel_sensible
          ? 'pose un voile d’hivernage ou rentre les pots avant la nuit'
          : 'paille les pieds / voile pour les jeunes plants'
        : 'à prévoir : prépare le voile (ou rentre les pots), pose-le la veille au soir';
      add('protection', proche ? 2 : 1, `Gel ${quand(hGel.key, now)} : jusqu’à ${r1(froid)}°C — ${conseil}`);
    }

    // --- Retirer le voile quand le gel est passé ---
    const prot = faitsCulture('protection').map((f) => new Date(f.done_at).getTime());
    if (prot.length) {
      const dernierProt = Math.max(...prot);
      const ecoule = now.getTime() - dernierProt;
      if (ecoule > 6 * HEURE && ecoule < 5 * JOUR && m.minT > 3 && m.min48T > 3 && m.cur.temp >= 8) {
        const retire = faitsCulture('voile').some((f) => new Date(f.done_at).getTime() > dernierProt);
        if (!retire) add('voile', 1, 'Plus de gel annoncé : retire le voile en journée pour aérer ; tu le remettras si le froid revient');
      }
    }

    // --- Forte chaleur ---
    if (m.maxT >= 30 && (c.besoin_eau === 3 || jeune) && !recent('chaleur')) {
      add('chaleur', 1, `${r1(m.maxT)}°C prévu : paille les pieds ou ombre les plants aux heures chaudes`);
    }

    // --- Vent ---
    if (!recent('vent')) {
      if (m.gust >= 55 && c.tuteur) add('vent', 1, `Rafales jusqu’à ${Math.round(m.gust)} km/h vers ${heure(m.gustKey)} : vérifie tuteurs et attaches`);
      else if (m.gust >= 80 && jeune) add('vent', 1, `Rafales jusqu’à ${Math.round(m.gust)} km/h : protège les jeunes plants`);
    }

    // --- Forte pluie ---
    if (m.rainPast24 >= 20 && jeune && !recent('pluie')) {
      add('pluie', 0, `${Math.round(m.rainPast24)} mm en 24 h : vérifie que l’eau ne stagne pas et rechausse les pieds déchaussés`);
    }

    // --- Limaces ---
    if (c.limaces && jeune && m.rainPast24 >= 4 && m.cur.temp >= 6 && !recent('limaces')) {
      add('limaces', 0, 'Temps humide : surveille les limaces, ce soir ou tôt demain');
    }

    // --- Mildiou ---
    if (c.mildiou && saisonMildiou && heuresMildiou >= 18 && !recent('mildiou')) {
      add('mildiou', 1, 'Humidité prolongée : évite de mouiller les feuilles, aère, retire les feuilles atteintes');
    }

    // --- Entretiens par culture : calendrier + âge (voir lib/entretien.js) ---
    entretiensPour(c).forEach((e) => {
      if (e.mois && !e.mois.includes(mois)) return;
      if (age < e.debut) return;
      if (e.fenetre != null && age > e.debut + e.fenetre) return;
      if (e.meteo && !e.meteo(m)) return;
      const faites = faits.filter(
        (f) => f.culture_id === c.id && f.type === e.type && (f.note == null ? e.cle === e.type : f.note === e.cle)
      );
      if (e.max != null && faites.length >= e.max) return;
      const dernier = faites.length ? Math.max(...faites.map((f) => new Date(f.done_at).getTime())) : null;
      const du = dernier != null ? dernier + e.tous * JOUR : plantation + e.debut * JOUR;
      if (now.getTime() < du) return;
      const detail = typeof e.detail === 'function' ? e.detail(c, Math.round(age)) : e.detail;
      taches.push({ id: `${c.id}-${e.cle}`, type: e.type, cle: e.cle, prio: e.prio, detail, culture: c, parcelle: p, parcelleId: c.parcelle_id });
    });
  }

  // --- Désherbage / binage : une tâche par parcelle (mars → octobre, sol ressuyé) ---
  const solOk = m.cur.rain < 0.3 && m.minT > 0 && m.rainPast24 < 10;
  if (mois >= 2 && mois <= 9 && solOk) {
    parcelles.forEach((p) => {
      const cp = cultures.filter((c) => c.parcelle_id === p.id && (c.cycle || 'annuelle') !== 'arbre');
      if (!cp.length) return;
      const premiere = Math.min(...cp.map((c) => new Date(c.date_plantation + 'T12:00').getTime()));
      const faites = faits.filter((f) => f.type === 'desherbage' && f.parcelle_id === p.id && f.culture_id == null);
      const dernier = faites.length ? Math.max(...faites.map((f) => new Date(f.done_at).getTime())) : null;
      const du = dernier != null ? dernier + 14 * JOUR : premiere + 10 * JOUR;
      if (now.getTime() < du) return;
      taches.push({
        id: `${p.id}-desherbage`, type: 'desherbage', cle: 'desherbage', prio: 0, culture: null, parcelle: p, parcelleId: p.id,
        detail: 'Désherbe et bine : un binage vaut deux arrosages. Mieux quand le sol est ressuyé',
      });
    });
  }

  taches.sort((a, b) => b.prio - a.prio);
  return { m, taches, reportees };
}
