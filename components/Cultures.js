'use client';

import { useState } from 'react';
import { CATALOGUE, trouverCatalogue } from '../lib/catalogue';
import { dateKey } from '../lib/meteo';

const EAU = { 1: 'peu d’eau', 2: 'eau moyenne', 3: 'beaucoup d’eau' };
const ICO = { legume: '🥕', fruit: '🍓', fleur: '🌼', aromatique: '🌿' };

const vide = () => ({
  nom: '',
  type: 'legume',
  cycle: 'annuelle',
  besoin_eau: 2,
  gel_sensible: false,
  tuteur: false,
  limaces: false,
  mildiou: false,
  jours_recolte: '',
  parcelle_id: '',
  date_plantation: dateKey(new Date()),
  quantite: '',
  notes: '',
});

export default function Cultures({ parcelles, cultures, onAdd, onRetirer, onAddParcelle }) {
  const [f, setF] = useState(vide());
  const [ouvert, setOuvert] = useState(false);
  const [np, setNp] = useState({ nom: '', exposition: 'soleil' });

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const changerNom = (nom) => {
    const c = trouverCatalogue(nom);
    if (c) {
      setF((x) => ({
        ...x,
        nom: c.nom,
        type: c.type,
        cycle: c.cycle,
        besoin_eau: c.eau,
        gel_sensible: c.gel,
        tuteur: c.tuteur,
        limaces: c.limaces,
        mildiou: c.mildiou,
        jours_recolte: c.recolte ?? '',
      }));
    } else set('nom', nom);
  };

  const envoyer = async (e) => {
    e.preventDefault();
    if (!f.nom.trim()) return;
    const ok = await onAdd({
      nom: f.nom.trim(),
      type: f.type,
      cycle: f.cycle,
      besoin_eau: Number(f.besoin_eau),
      gel_sensible: f.gel_sensible,
      tuteur: f.tuteur,
      limaces: f.limaces,
      mildiou: f.mildiou,
      jours_recolte: f.jours_recolte === '' ? null : Number(f.jours_recolte),
      parcelle_id: f.parcelle_id || null,
      date_plantation: f.date_plantation,
      quantite: f.quantite.trim() || null,
      notes: f.notes.trim() || null,
    });
    if (ok) setF((x) => ({ ...vide(), parcelle_id: x.parcelle_id, date_plantation: x.date_plantation }));
  };

  const groupes = [
    ...parcelles.map((p) => ({ p, liste: cultures.filter((c) => c.parcelle_id === p.id) })),
    { p: { id: 'none', nom: 'Sans parcelle', exposition: '' }, liste: cultures.filter((c) => !parcelles.some((p) => p.id === c.parcelle_id)) },
  ].filter((g) => g.liste.length > 0 || g.p.id !== 'none');

  const age = (d) => Math.max(0, Math.round((Date.now() - new Date(d + 'T12:00')) / 86400000));

  return (
    <div>
      <details className="card" open={ouvert} onToggle={(e) => setOuvert(e.currentTarget.open)}>
        <summary className="btn block">＋ Ajouter une culture</summary>
        <form onSubmit={envoyer} className="form">
          <label>
            Culture
            <input list="catalogue" value={f.nom} onChange={(e) => changerNom(e.target.value)} placeholder="Tomate, Fraisier…" required />
            <datalist id="catalogue">
              {CATALOGUE.map((c) => (
                <option key={c.nom} value={c.nom} />
              ))}
            </datalist>
          </label>
          <label>
            Parcelle
            <select value={f.parcelle_id} onChange={(e) => set('parcelle_id', e.target.value)}>
              <option value="">— choisir —</option>
              {parcelles.map((p) => (
                <option key={p.id} value={p.id}>{p.nom}</option>
              ))}
            </select>
          </label>
          <label>
            Date de plantation
            <input type="date" value={f.date_plantation} onChange={(e) => set('date_plantation', e.target.value)} required />
          </label>
          <label>
            Quantité (optionnel)
            <input value={f.quantite} onChange={(e) => set('quantite', e.target.value)} placeholder="6 pieds, 2 rangs…" />
          </label>
          <details className="avance">
            <summary>Réglages de la culture</summary>
            <label>
              Type
              <select value={f.type} onChange={(e) => set('type', e.target.value)}>
                <option value="legume">Légume</option>
                <option value="fruit">Fruit</option>
                <option value="fleur">Fleur</option>
                <option value="aromatique">Aromatique</option>
              </select>
            </label>
            <label>
              Cycle
              <select value={f.cycle} onChange={(e) => set('cycle', e.target.value)}>
                <option value="annuelle">Annuelle</option>
                <option value="vivace">Vivace</option>
                <option value="arbre">Arbre / arbuste</option>
              </select>
            </label>
            <label>
              Besoin en eau
              <select value={f.besoin_eau} onChange={(e) => set('besoin_eau', e.target.value)}>
                <option value={1}>Faible</option>
                <option value={2}>Moyen</option>
                <option value={3}>Fort</option>
              </select>
            </label>
            <label>
              Jours avant première récolte
              <input type="number" inputMode="numeric" min="0" value={f.jours_recolte} onChange={(e) => set('jours_recolte', e.target.value)} placeholder="optionnel" />
            </label>
            <label className="check"><input type="checkbox" checked={f.gel_sensible} onChange={(e) => set('gel_sensible', e.target.checked)} /> Sensible au gel</label>
            <label className="check"><input type="checkbox" checked={f.tuteur} onChange={(e) => set('tuteur', e.target.checked)} /> Besoin d’un tuteur</label>
            <label className="check"><input type="checkbox" checked={f.limaces} onChange={(e) => set('limaces', e.target.checked)} /> Attire les limaces</label>
            <label className="check"><input type="checkbox" checked={f.mildiou} onChange={(e) => set('mildiou', e.target.checked)} /> Sensible au mildiou</label>
          </details>
          <label>
            Notes (optionnel)
            <input value={f.notes} onChange={(e) => set('notes', e.target.value)} />
          </label>
          <button className="btn" type="submit">Ajouter</button>
        </form>
      </details>

      {groupes.map(({ p, liste }) => (
        <section key={p.id} className="card">
          <h2 className="in">
            {p.nom} {p.exposition && <span className="muted">· {p.exposition}</span>}
          </h2>
          {liste.length === 0 && <p className="muted">Rien de planté ici pour l’instant.</p>}
          {liste.map((c) => (
            <div key={c.id} className="ligne">
              <div>
                <b>
                  {ICO[c.type] || '🌱'} {c.nom}
                  {c.quantite ? <span className="muted"> · {c.quantite}</span> : null}
                </b>
                <div className="muted">
                  planté il y a {age(c.date_plantation)} j · {EAU[c.besoin_eau]}
                  {c.gel_sensible ? ' · ❄️ gel' : ''}
                  {c.notes ? ` · ${c.notes}` : ''}
                </div>
              </div>
              <button
                className="btn small ghost"
                onClick={() => {
                  if (confirm(`Retirer « ${c.nom} » du potager (récolté, fini ou mort) ?`)) onRetirer(c.id);
                }}
              >
                Retirer
              </button>
            </div>
          ))}
        </section>
      ))}

      <details className="card">
        <summary className="muted">Ajouter une parcelle</summary>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!np.nom.trim()) return;
            onAddParcelle(np.nom.trim(), np.exposition);
            setNp({ nom: '', exposition: 'soleil' });
          }}
        >
          <label>
            Nom
            <input value={np.nom} onChange={(e) => setNp({ ...np, nom: e.target.value })} placeholder="Bac 1, Serre…" />
          </label>
          <label>
            Exposition
            <select value={np.exposition} onChange={(e) => setNp({ ...np, exposition: e.target.value })}>
              <option value="soleil">Soleil</option>
              <option value="mi-ombre">Mi-ombre</option>
              <option value="ombre">Ombre</option>
            </select>
          </label>
          <button className="btn" type="submit">Ajouter la parcelle</button>
        </form>
      </details>
    </div>
  );
}
