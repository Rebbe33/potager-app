'use client';

import { useMemo, useState } from 'react';
import { emojiMeteo, hourKey } from '../lib/meteo';

const pad = (n) => String(n).padStart(2, '0');
const toInput = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;

export default function MeteoTab({ hours, now, onSave, onDelete }) {
  const [debut, setDebut] = useState(() => toInput(new Date(Date.now() - 3 * 3600000)));
  const [fin, setFin] = useState(() => toInput(new Date()));
  const [pluie, setPluie] = useState('');
  const [temp, setTemp] = useState('');
  const [vent, setVent] = useState('');
  const [msg, setMsg] = useState('');

  const k = hourKey(now);
  const i = hours.findIndex((h) => h.key === k);
  const liste = useMemo(() => (i < 0 ? [] : hours.slice(Math.max(0, i - 24), i + 37)), [hours, i]);

  const valider = async (e) => {
    e.preventDefault();
    setMsg('');
    const d = new Date(debut);
    const f = new Date(fin);
    if (isNaN(d) || isNaN(f) || f < d) return setMsg('Dates invalides : la fin doit être après le début.');
    const n = Math.round((f - d) / 3600000) + 1;
    if (n > 72) return setMsg('72 heures maximum à la fois.');
    if (pluie === '' && temp === '' && vent === '') return setMsg('Renseigne au moins la pluie, la température ou le vent.');
    const rows = [];
    for (let j = 0; j < n; j++) {
      const t = new Date(d.getTime() + j * 3600000);
      rows.push({
        hour_key: hourKey(t),
        rain_mm: pluie === '' ? null : Math.round((Number(pluie) / n) * 100) / 100,
        temp: temp === '' ? null : Number(temp),
        wind: vent === '' ? null : Number(vent),
      });
    }
    await onSave(rows);
    setMsg(`✓ ${n} heure${n > 1 ? 's' : ''} corrigée${n > 1 ? 's' : ''}.`);
    setPluie('');
    setTemp('');
    setVent('');
  };

  return (
    <div>
      <section className="card">
        <h2 className="in">Corriger la météo</h2>
        <p className="muted">
          La prévision s’est trompée ? Indique ce qui est vraiment tombé sur une période : ça remplace la prévision
          heure par heure et les conseils s’adaptent.
        </p>
        <form onSubmit={valider} className="form">
          <label>
            Début
            <input type="datetime-local" step="3600" value={debut} onChange={(e) => setDebut(e.target.value)} />
          </label>
          <label>
            Fin
            <input type="datetime-local" step="3600" value={fin} onChange={(e) => setFin(e.target.value)} />
          </label>
          <label>
            Pluie totale (mm)
            <input type="number" inputMode="decimal" step="0.1" min="0" placeholder="0 = pas plu" value={pluie} onChange={(e) => setPluie(e.target.value)} />
          </label>
          <label>
            Température (°C)
            <input type="number" inputMode="decimal" step="0.5" placeholder="optionnel" value={temp} onChange={(e) => setTemp(e.target.value)} />
          </label>
          <label>
            Vent (km/h)
            <input type="number" inputMode="decimal" step="1" min="0" placeholder="optionnel" value={vent} onChange={(e) => setVent(e.target.value)} />
          </label>
          <button className="btn" type="submit">Enregistrer la correction</button>
          {msg && <p className="muted">{msg}</p>}
        </form>
      </section>

      <h2>Heure par heure</h2>
      <section className="card table">
        {liste.map((h) => (
          <div key={h.key} className={'row' + (h.key === k ? ' now' : '') + (h.key < k ? ' past' : '')}>
            <span className="c1">
              {h.key.slice(8, 10)}/{h.key.slice(5, 7)} {h.key.slice(11, 13)}h
            </span>
            <span className="c2">
              {emojiMeteo(h.code)} {Math.round(h.temp)}°
            </span>
            <span className={'c3' + (h.rain >= 0.1 ? ' rain' : '')}>
              {h.rain >= 0.1 ? h.rain.toFixed(1) + ' mm' : '–'}
              {h.key >= k && h.prob != null && !h.corrected ? <small> {h.prob}%</small> : null}
            </span>
            <span className="c4">{Math.round(h.gust)} km/h</span>
            <span className="c5">
              {h.corrected ? (
                <button className="x" title="Annuler la correction" onClick={() => onDelete(h.key)}>
                  ✎ ✕
                </button>
              ) : null}
            </span>
          </div>
        ))}
      </section>
      <p className="muted center">
        Source : Open-Meteo (Le Bugue). Les heures passées viennent du modèle, pas d’un pluviomètre : corrige-les si besoin.
      </p>
    </div>
  );
}
