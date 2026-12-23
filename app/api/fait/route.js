import { createClient } from '@supabase/supabase-js';
import { TYPES } from '../../../lib/types.js';
import { CORS, json, verifierToken } from '../../../lib/api.js';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

// POST /api/fait?token=...
// Corps : un objet ou une liste d'objets { culture_id, parcelle_id, type, cle }
// (c'est le champ "fait" de chaque sous-tâche renvoyée par /api/taches-du-jour).
// Équivaut à appuyer sur « Fait ✓ » dans l'appli potager.
export async function POST(request) {
  const auth = verifierToken(request);
  if (!auth.ok) return json({ erreur: auth.erreur }, auth.status);

  let corps;
  try {
    corps = await request.json();
  } catch {
    return json({ erreur: 'Corps JSON invalide' }, 400);
  }
  const liste = Array.isArray(corps) ? corps : [corps];
  const rows = [];
  for (const x of liste) {
    if (!x || !TYPES[x.type]) return json({ erreur: `Type de tâche inconnu : ${x && x.type}` }, 400);
    rows.push({
      culture_id: x.culture_id || null,
      parcelle_id: x.parcelle_id || null,
      type: x.type,
      note: x.cle && x.cle !== x.type ? String(x.cle) : null,
    });
  }
  if (rows.length === 0) return json({ erreur: 'Rien à enregistrer' }, 400);

  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { error } = await sb.from('potager_taches').insert(rows);
  if (error) return json({ erreur: error.message }, 500);
  return json({ ok: true, enregistrees: rows.length });
}
