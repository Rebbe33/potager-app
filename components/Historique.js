'use client';

const TYPES = {
  arrosage: '💧 Arrosage',
  protection: '❄️ Protection gel',
  chaleur: '🔥 Chaleur',
  vent: '💨 Vent',
  limaces: '🐌 Limaces',
  mildiou: '🍄 Mildiou',
  recolte: '🧺 Récolte',
};

export default function Historique({ faits, cultures, parcelles, onAnnuler }) {
  const cMap = Object.fromEntries(cultures.map((c) => [c.id, c]));
  const pMap = Object.fromEntries(parcelles.map((p) => [p.id, p]));

  if (faits.length === 0) return <p className="muted center">Aucune tâche enregistrée pour l’instant.</p>;

  return (
    <section className="card">
      {faits.slice(0, 80).map((f) => {
        const d = new Date(f.done_at);
        return (
          <div key={f.id} className="ligne">
            <div>
              <b>
                {TYPES[f.type] || f.type} · {cMap[f.culture_id]?.nom || 'culture retirée'}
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
