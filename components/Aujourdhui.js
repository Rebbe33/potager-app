'use client';

import { useEffect, useState } from 'react';
import { emojiMeteo, quand } from '../lib/meteo';
import { TYPES, ORDRE } from '../lib/types';

function grouper(taches) {
  const map = new Map();
  taches.forEach((t) => {
    const k = `${t.parcelleId || 'none'}|${t.type}`;
    if (!map.has(k)) map.set(k, { key: k, type: t.type, parcelle: t.parcelle, prio: t.prio, items: [] });
    const g = map.get(k);
    g.prio = Math.max(g.prio, t.prio);
    g.items.push(t);
  });
  return [...map.values()].sort((a, b) => b.prio - a.prio || ORDRE.indexOf(a.type) - ORDRE.indexOf(b.type));
}

export default function Aujourdhui({ m, now, hours, taches, reportees, nbCultures, chargement, onFait, goCultures }) {
  // Types de tâches masqués (mémorisés sur ce téléphone)
  const [masques, setMasques] = useState([]);
  useEffect(() => {
    try {
      const s = localStorage.getItem('potager_masques');
      if (s) setMasques(JSON.parse(s));
    } catch {}
  }, []);
  const bascule = (type) => {
    const n = masques.includes(type) ? masques.filter((x) => x !== type) : [...masques, type];
    setMasques(n);
    try {
      localStorage.setItem('potager_masques', JSON.stringify(n));
    } catch {}
  };

  if (!m) {
    return <p className="muted center">Chargement de la météo…</p>;
  }
  const strip = hours.slice(m.i, m.i + 24);
  const visibles = taches.filter((t) => !masques.includes(t.type));
  const groupes = grouper(visibles);
  const nbCaches = taches.length - visibles.length;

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
            Min 48 h : {Math.round(m.min48T)}° ({quand(m.min48Key, now)})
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

      <details className="card filtre">
        <summary className="muted">
          Types de tâches affichés{masques.length ? ` · ${masques.length} masqué${masques.length > 1 ? 's' : ''}` : ''}
        </summary>
        <div className="chips">
          {ORDRE.map((t) => (
            <button
              key={t}
              type="button"
              className={'chip btnchip' + (masques.includes(t) ? ' off' : '')}
              onClick={() => bascule(t)}
            >
              {TYPES[t][0]} {TYPES[t][1]}
            </button>
          ))}
        </div>
      </details>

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
          {nbCaches > 0 && <p className="muted">{nbCaches} tâche{nbCaches > 1 ? 's' : ''} masquée{nbCaches > 1 ? 's' : ''} par ton filtre.</p>}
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
                    <b>{t.culture ? t.culture.nom : 'Toute la parcelle'}</b>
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
