'use client';

import { TYPES } from '../lib/types';

export default function Historique({ faits, cultures, parcelles, onAnnuler }) {
  const cMap = Object.fromEntries(cultures.map((c) => [c.id, c]));
  const pMap = Object.fromEntries(parcelles.map((p) => [p.id, p]));

  if (faits.length === 0) return <p className="muted center">Aucune tâche enregistrée pour l’instant.</p>;

  return (
    <section className="card">
      {faits.slice(0, 80).map((f) => {
        const d = new Date(f.done_at);
        const t = TYPES[f.type];
        return (
          <div key={f.id} className="ligne">
            <div>
              <b>
                {t ? `${t[0]} ${t[1]}` : f.type} · {f.culture_id ? cMap[f.culture_id]?.nom || 'culture retirée' : 'Toute la parcelle'}
              </b>
              <div className="muted">
                {pMap[f.parcelle_id]?.nom ? pMap[f.parcelle_id].nom + ' · ' : ''}
                {d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} à{' '}
                {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <button className="btn small ghost" onClick={() => onAnnuler(f.id)}>
              Annuler
            </button>
          </div>
        );
      })}
    </section>
  );
}
