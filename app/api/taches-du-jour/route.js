import { createClient } from '@supabase/supabase-js';
import { fetchMeteo, applyCorrections, hourKey, dateKey, quand } from '../../../lib/meteo.js';
import { genererTaches } from '../../../lib/regles.js';
import { TYPES } from '../../../lib/types.js';
import { parisWall } from '../../../lib/paris.js';
import { CORS, json, verifierToken } from '../../../lib/api.js';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

const PRIORITE = (n) => (n >= 2 ? 'haute' : n === 1 ? 'normale' : 'basse');
const RANG = { haute: 2, normale: 1, basse: 0 };

// GET /api/taches-du-jour?token=...
// Renvoie les tâches du jour, groupées par (parcelle, type), avec leurs sous-tâches.
export async function GET(request) {
  const auth = verifierToken(request);
  if (!auth.ok) return json({ erreur: auth.erreur }, auth.status);

  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const now = parisWall(new Date());
    const il21 = new Date(now.getTime() - 21 * 86400000);

    const [p, c, f, mh] = await Promise.all([
      sb.from('potager_parcelles').select('*').order('ordre').order('nom'),
      sb.from('potager_cultures').select('*').eq('actif', true).order('nom'),
      sb.from('potager_taches').select('*').order('done_at', { ascending: false }).limit(500),
      sb.from('potager_meteo_hours').select('*').gte('hour_key', hourKey(il21)).order('hour_key'),
    ]);
    const err = [p, c, f, mh].find((r) => r.error);
    if (err) return json({ erreur: err.error.message }, 500);

    // Les dates enregistrées sont de vrais instants : on les met à l'heure du mur de Paris
    const faits = (f.data || []).map((x) => ({ ...x, done_at: parisWall(new Date(x.done_at)).toISOString() }));
    const hours = applyCorrections(await fetchMeteo(), mh.data || []);

    const { m, taches, reportees } = genererTaches({
      cultures: c.data || [],
      parcelles: p.data || [],
      hours,
      faits,
      now,
    });
    if (!m) return json({ erreur: 'Météo indisponible pour l’heure actuelle' }, 502);

    const date = dateKey(now);
    const groupes = new Map();
    taches.forEach((t) => {
      const cleGroupe = `${t.parcelleId || 'x'}|${t.type}`;
      if (!groupes.has(cleGroupe)) {
        const [ico, label] = TYPES[t.type];
        groupes.set(cleGroupe, {
          id: `potager|${date}|${cleGroupe}`,
          titre: `${ico} ${label} — ${t.parcelle.nom}`,
          type: t.type,
          parcelle: t.parcelle.nom,
          priorite: 'basse',
          sous_taches: [],
        });
      }
      const g = groupes.get(cleGroupe);
      const prio = PRIORITE(t.prio);
      if (RANG[prio] > RANG[g.priorite]) g.priorite = prio;
      g.sous_taches.push({
        id: `${date}|${t.parcelleId || 'x'}|${t.cle}|${t.culture ? t.culture.id : 'parcelle'}`,
        titre: t.culture ? t.culture.nom : 'Toute la parcelle',
        detail: t.detail,
        priorite: prio,
        // À renvoyer tel quel à POST /api/fait quand la tâche est cochée
        fait: { culture_id: t.culture ? t.culture.id : null, parcelle_id: t.parcelleId || null, type: t.type, cle: t.cle },
      });
    });

    const liste = [...groupes.values()].sort((a, b) => RANG[b.priorite] - RANG[a.priorite]);
    const gel = m.min48T <= 2 ? `${Math.round(m.min48T)}°C ${quand(m.min48Key, now)}` : null;

    return json({
      date,
      genere_a: new Date().toISOString(),
      meteo: {
        temperature: Math.round(m.cur.temp),
        min_48h: Math.round(m.min48T),
        gel_prevu: gel,
        max_24h: Math.round(m.maxT),
        rafales_kmh: Math.round(m.gust),
        pluie_6h_mm: Math.round(m.rainNext6 * 10) / 10,
        pluie_24h_passees_mm: Math.round(m.rainPast24 * 10) / 10,
      },
      nb_groupes: liste.length,
      nb_sous_taches: taches.length,
      groupes: liste,
      reportees: reportees.map((t) => ({
        titre: `${t.culture.nom} — ${t.parcelle.nom}`,
        detail: t.detail,
      })),
    });
  } catch (e) {
    return json({ erreur: e.message || 'Erreur inattendue' }, 500);
  }
}
