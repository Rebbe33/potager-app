'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fetchMeteo, applyCorrections, hourKey } from '../lib/meteo';
import { genererTaches } from '../lib/regles';
import Aujourdhui from '../components/Aujourdhui';
import MeteoTab from '../components/MeteoTab';
import Cultures from '../components/Cultures';
import Historique from '../components/Historique';

const TABS = [
  ['jour', '🌿', 'Aujourd’hui'],
  ['meteo', '🌦️', 'Météo'],
  ['cultures', '🥕', 'Cultures'],
  ['histo', '📋', 'Historique'],
];

export default function Page() {
  const [tab, setTab] = useState('jour');
  const [now, setNow] = useState(() => new Date());
  const [parcelles, setParcelles] = useState([]);
  const [cultures, setCultures] = useState([]);
  const [faits, setFaits] = useState([]);
  const [corrections, setCorrections] = useState([]);
  const [hoursRaw, setHoursRaw] = useState([]);
  const [meteoMaj, setMeteoMaj] = useState(null);
  const [erreur, setErreur] = useState('');
  const [erreurMeteo, setErreurMeteo] = useState('');
  const [chargement, setChargement] = useState(true);

  const chargerDonnees = useCallback(async () => {
    const il7j = new Date(Date.now() - 21 * 86400000);
    const [p, c, f, m] = await Promise.all([
      supabase.from('potager_parcelles').select('*').order('ordre').order('nom'),
      supabase.from('potager_cultures').select('*').eq('actif', true).order('nom'),
      supabase.from('potager_taches').select('*').order('done_at', { ascending: false }).limit(500),
      supabase.from('potager_meteo_hours').select('*').gte('hour_key', hourKey(il7j)).order('hour_key'),
    ]);
    const err = [p, c, f, m].find((r) => r.error);
    if (err) {
      setErreur(err.error.message);
    } else {
      setErreur('');
      setParcelles(p.data || []);
      setCultures(c.data || []);
      setFaits(f.data || []);
      setCorrections(m.data || []);
    }
    setChargement(false);
  }, []);

  const chargerMeteo = useCallback(async () => {
    try {
      const h = await fetchMeteo();
      setHoursRaw(h);
      setMeteoMaj(new Date());
      setErreurMeteo('');
    } catch (e) {
      setErreurMeteo(e.message || 'Météo indisponible');
    }
  }, []);

  useEffect(() => {
    chargerDonnees();
    chargerMeteo();
  }, [chargerDonnees, chargerMeteo]);

  // L'heure avance : les conseils suivent. La météo est rechargée toutes les 30 min
  // et quand on revient sur l'appli.
  useEffect(() => {
    const t1 = setInterval(() => setNow(new Date()), 60000);
    const t2 = setInterval(chargerMeteo, 30 * 60000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
        if (!meteoMaj || Date.now() - meteoMaj.getTime() > 10 * 60000) chargerMeteo();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(t1);
      clearInterval(t2);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [chargerMeteo, meteoMaj]);

  const hours = useMemo(() => applyCorrections(hoursRaw, corrections), [hoursRaw, corrections]);

  const { m, taches, reportees } = useMemo(
    () => genererTaches({ cultures, parcelles, hours, faits, now }),
    [cultures, parcelles, hours, faits, now]
  );

  // --- Actions ---
  const marquerFaits = async (liste) => {
    const rows = liste.map((t) => ({
      culture_id: t.culture ? t.culture.id : null,
      parcelle_id: t.parcelleId,
      type: t.type,
      note: t.cle && t.cle !== t.type ? t.cle : null,
    }));
    const { error } = await supabase.from('potager_taches').insert(rows);
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const annulerFait = async (id) => {
    const { error } = await supabase.from('potager_taches').delete().eq('id', id);
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const ajouterCulture = async (obj) => {
    const { error } = await supabase.from('potager_cultures').insert(obj);
    if (error) setErreur(error.message);
    await chargerDonnees();
    return !error;
  };

  const retirerCulture = async (id) => {
    const { error } = await supabase.from('potager_cultures').update({ actif: false }).eq('id', id);
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const ajouterParcelle = async (nom, exposition) => {
    const { error } = await supabase
      .from('potager_parcelles')
      .insert({ nom, exposition, ordre: parcelles.length + 1 });
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const enregistrerCorrections = async (rows) => {
    const { error } = await supabase.from('potager_meteo_hours').upsert(rows, { onConflict: 'hour_key' });
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const supprimerCorrection = async (key) => {
    const { error } = await supabase.from('potager_meteo_hours').delete().eq('hour_key', key);
    if (error) setErreur(error.message);
    await chargerDonnees();
  };

  const maj = meteoMaj
    ? meteoMaj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    : '—';

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>🌱 Potager</h1>
          <p className="sub">
            Le Bugue · {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} ·{' '}
            {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <button
          className="btn ghost"
          onClick={() => {
            setNow(new Date());
            chargerMeteo();
            chargerDonnees();
          }}
          title={`Météo mise à jour à ${maj}`}
        >
          ↻ {maj}
        </button>
      </header>

      {erreur && <div className="alert err">Erreur base de données : {erreur}</div>}
      {erreurMeteo && <div className="alert err">Météo : {erreurMeteo}. Réessaie avec ↻.</div>}

      <main>
        {tab === 'jour' && (
          <Aujourdhui
            m={m}
            now={now}
            hours={hours}
            taches={taches}
            reportees={reportees}
            nbCultures={cultures.length}
            chargement={chargement}
            onFait={marquerFaits}
            goCultures={() => setTab('cultures')}
          />
        )}
        {tab === 'meteo' && (
          <MeteoTab
            hours={hours}
            now={now}
            onSave={enregistrerCorrections}
            onDelete={supprimerCorrection}
          />
        )}
        {tab === 'cultures' && (
          <Cultures
            parcelles={parcelles}
            cultures={cultures}
            onAdd={ajouterCulture}
            onRetirer={retirerCulture}
            onAddParcelle={ajouterParcelle}
          />
        )}
        {tab === 'histo' && <Historique faits={faits} cultures={cultures} parcelles={parcelles} onAnnuler={annulerFait} />}
      </main>

      <nav className="tabs">
        {TABS.map(([id, ico, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            <span>{ico}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
