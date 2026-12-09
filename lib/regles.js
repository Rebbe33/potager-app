import { hourKey } from './meteo.js';

const JOUR = 86400000;
const HEURE = 3600000;

// Intervalle d'arrosage de base (jours) selon le besoin en eau
const BASE = { 1: 7, 2: 4, 3: 2 };
// Multiplicateur par mois (jan → déc) : en hiver on arrose beaucoup moins
const SAISON = [3, 3, 2, 1.3, 1, 0.9, 0.8, 0.8, 1, 1.4, 2.5, 3];
// Durée pendant laquelle une plante est "jeune" (jours depuis plantation)
const JEUNE = { annuelle: 30, vivace: 120, arbre: 365 };
// Après "Fait", on masque l'alerte pendant X heures
const MASQUE_H = { protection: 12, chaleur: 12, vent: 12, limaces: 24, mildiou: 24, recolte: 72 };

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
  const pluie = fut(12).find((h) => (h.rain || 0) >= 0.3);
  return {
    i,
    cur,
    rainNext6: somme(fut(6)),
    rainNext12: somme(fut(12)),
    rainNext24: somme(fut(24)),
    pluieKey: pluie ? pluie.key : null,
    minT: minH.temp,
    minKey: minH.key,
    maxT: maxH.temp,
    gust: gustH.gust,
    gustKey: gustH.key,
    rainPast24: somme(pas(24)),
    rainPast48: somme(pas(48)),
  };
}

// Dernière pluie "qui compte" (≥ 3 mm sur la journée), au moment de la dernière goutte
function dernierePluie(hours, i) {
  const jours = {};
  hours.slice(0, i + 1).forEach((h) => {
    const d = h.key.slice(0, 10);
    jours[d] = jours[d] || { sum: 0, last: null };
    jours[d].sum += h.rain || 0;
    if ((h.rain || 0) > 0.1) jours[d].last = h.key;
  });
  let best = null;
  Object.values(jours).forEach((j) => {
    if (j.sum >= 3 && j.last) {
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
    const age = (now - new Date(c.date_plantation + 'T12:00')) / JOUR;
    if (age < 0) continue; // pas encore plantée
    const cycle = c.cycle || 'annuelle';
    const jeune = age < (JEUNE[cycle] ?? 30);

    const add = (type, prio, detail, liste = taches) =>
      liste.push({ id: `${c.id}-${type}`, type, prio, detail, culture: c, parcelle: p, parcelleId: c.parcelle_id });
    const recent = (type) =>
      faits.some((f) => f.culture_id === c.id && f.type === type && now - new Date(f.done_at) < MASQUE_H[type] * HEURE);

    // --- Arrosage ---
    if (m.maxT >= 4) {
      let intervalle = BASE[c.besoin_eau || 2] * SAISON[mois];
      if (jeune) intervalle *= 0.5;
      if (p.exposition === 'soleil') intervalle *= 0.85;
      else if (p.exposition === 'ombre') intervalle *= 1.4;
      if (m.maxT >= 30) intervalle *= 0.6;
      else if (m.maxT >= 26) intervalle *= 0.8;
      intervalle = Math.max(1, intervalle);

      const refs = [new Date(c.date_plantation + 'T12:00').getTime()];
      faits
        .filter((f) => f.culture_id === c.id && f.type === 'arrosage')
        .forEach((f) => refs.push(new Date(f.done_at).getTime()));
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

    // --- Gel ---
    const seuilGel = c.gel_sensible ? 2 : -4;
    if (m.minT <= seuilGel && (c.gel_sensible || jeune) && !recent('protection')) {
      add(
        'protection',
        2,
        `${r1(m.minT)}°C prévu vers ${heure(m.minKey)} — ` +
          (c.gel_sensible ? 'pose un voile d’hivernage ou rentre les pots avant ce soir' : 'pailler les pieds / voile pour les jeunes plants')
      );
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

    // --- Limaces ---
    if (c.limaces && jeune && m.rainPast24 >= 4 && m.cur.temp >= 6 && !recent('limaces')) {
      add('limaces', 0, 'Temps humide : surveille les limaces, ce soir ou tôt demain');
    }

    // --- Mildiou ---
    if (c.mildiou && saisonMildiou && heuresMildiou >= 18 && !recent('mildiou')) {
      add('mildiou', 1, 'Humidité prolongée : évite de mouiller les feuilles, aère, retire les feuilles atteintes');
    }

    // --- Récolte ---
    if (c.jours_recolte && cycle === 'annuelle' && age >= c.jours_recolte && !recent('recolte')) {
      add('recolte', 0, `Plantée il y a ${Math.round(age)} j : regarde si c’est prêt à récolter`);
    }
  }

  taches.sort((a, b) => b.prio - a.prio);
  return { m, taches, reportees };
}
