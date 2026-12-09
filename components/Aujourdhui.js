'use client';

import { emojiMeteo } from '../lib/meteo';

const TYPES = {
  arrosage: ['💧', 'Arroser'],
  protection: ['❄️', 'Protéger du gel'],
  chaleur: ['🔥', 'Forte chaleur'],
  vent: ['💨', 'Vent fort'],
  limaces: ['🐌', 'Limaces'],
  mildiou: ['🍄', 'Mildiou'],
  recolte: ['🧺', 'Récolte'],
};

function grouper(taches) {
  const map = new Map();
  taches.forEach((t) => {
    const k = `${t.parcelleId || 'none'}|${t.type}`;
    if (!map.has(k)) map.set(k, { key: k, type: t.type, parcelle: t.parcelle, prio: t.prio, items: [] });
    const g = map.get(k);
    g.prio = Math.max(g.prio, t.prio);
    g.items.push(t);
  });
  return [...map.values()].sort((a, b) => b.prio - a.prio);
}

export default function Aujourdhui({ m, hours, taches, reportees, nbCultures, chargement, onFait, goCultures }) {
  if (!m) {
    return <p className="muted center">Chargement de la météo…</p>;
  }
  const strip = hours.slice(m.i, m.i + 24);
  const groupes = grouper(taches);

  return (
    <div>
      <section className="card meteo-now">
        <div className="big">
          <span className="ico">{emojiMeteo(m.cur.code)}</span>
          <span className="temp">{Math.round(m.cur.temp)}°</span>
          <span className="muted">
            vent {Math.round(m.cur.wind)} km/h{m.cur.corrected ? ' · corrigé ✎' : ''}
          </span>
        </div>
        <div className="chips">
          <span className="chip">Pluie 6 h : {m.rainNext6.toFixed(1)} mm</span>
          <span className="chip">
            Min 12 h : {Math.round(m.minT)}° ({m.minKey.slice(11, 13)}h)
          </span>
          <span className="chip">Max 24 h : {Math.round(m.maxT)}°</span>
          <span className="chip">Rafales : {Math.round(m.gust)} km/h</span>
          <span className="chip">Pluie 24 h passées : {m.rainPast24.toFixed(1)} mm</span>
        </div>
        <div className="strip">
          {strip.map((h) => (
            <div key={h.key} className={'hr' + (h.corrected ? ' corr' : '')}>
              <small>{h.key.slice(11, 13)}h</small>
              <span>{emojiMeteo(h.code)}</span>
              <b>{Math.round(h.temp)}°</b>
              <small className={h.rain >= 0.1 ? 'rain' : ''}>{h.rain >= 0.1 ? h.rain.toFixed(1) : '–'}</small>
            </div>
          ))}
        </div>
      </section>

      <h2>À faire maintenant</h2>
      {chargement ? (
        <p className="muted">Chargement…</p>
      ) : nbCultures === 0 ? (
        <div className="card center">
          <p>Aucune culture pour l’instant.</p>
          <button className="btn" onClick={goCultures}>Ajouter mes cultures</button>
        </div>
      ) : groupes.length === 0 ? (
        <div className="card center">
          <p>🌿 Rien à faire pour l’instant, tout va bien.</p>
        </div>
      ) : (
        groupes.map((g) => {
          const [ico, label] = TYPES[g.type];
          return (
            <section key={g.key} className={'card tache p' + g.prio}>
              <div className="tache-head">
                <div>
                  <b>
                    {ico} {label}
                  </b>
                  <div className="muted">{g.parcelle.nom}</div>
                </div>
                {g.items.length > 1 && (
                  <button className="btn small" onClick={() => onFait(g.items)}>
                    Tout fait ✓
                  </button>
                )}
              </div>
              {g.items.map((t) => (
                <div key={t.id} className="ligne">
                  <div>
                    <b>{t.culture.nom}</b>
                    <div className="muted">{t.detail}</div>
                  </div>
                  <button className="btn small" onClick={() => onFait([t])}>
                    Fait ✓
                  </button>
                </div>
              ))}
            </section>
          );
        })
      )}

      {reportees.length > 0 && (
        <>
          <h2>À reporter</h2>
          <section className="card reporte">
            {reportees.map((t) => (
              <div key={t.id} className="ligne">
                <div>
                  <b>
                    💧 {t.culture.nom} <span className="muted">· {t.parcelle.nom}</span>
                  </b>
                  <div className="muted">{t.detail}</div>
                </div>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
