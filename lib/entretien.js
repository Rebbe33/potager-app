// Entretiens par culture, déclenchés par le calendrier et l'âge de la plante.
// mois : 0 = janvier … 11 = décembre.
// Une entrée : { type, cle, debut (âge en jours), tous (jours entre 2 fois), mois, max, fenetre, meteo, prio, detail }
const M = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const GOURMANDS = new Set([
  'Tomate', 'Courgette', 'Courge', 'Citrouille', 'Potiron', 'Patisson', 'Concombre', 'Cornichon',
  'Aubergine', 'Poivron', 'Melon', 'Pastèque', 'Maïs', 'Chou fleur', 'Choux', 'Choux de bruxelles',
  'Chou chinois', 'Céleri', 'Poireau', 'Fraisier', 'Artichaut', 'Fenouil', 'Patate douce',
]);

// Cultures à pailler épais en hiver
const HIVER = new Set(['Artichaut', 'Fraisier', 'Ail', 'Echalote', 'Fève', 'Ciboulette', 'Persil']);

const CFG = {};
const pour = (noms, cfg) => noms.forEach((n) => (CFG[n] = { ...(CFG[n] || {}), ...cfg }));

// --- Palissage ---
pour(['Tomate'], { palissage: { debut: 14, tous: 14, mois: M(4, 8), detail: 'Attache la tige au tuteur (lien souple, sous une feuille), un lien à chaque nouveau bouquet' } });
pour(['Concombre', 'Cornichon'], { palissage: { debut: 14, tous: 10, mois: M(4, 8), detail: 'Guide les tiges sur le support et attache-les' } });
pour(['Aubergine'], { palissage: { debut: 30, tous: 21, mois: M(4, 8), detail: 'Attache la tige au tuteur, surtout quand les fruits grossissent' } });
pour(['Haricot long'], { palissage: { debut: 12, tous: 14, mois: M(4, 8), detail: 'Guide les jeunes tiges vers le tuteur' } });
pour(['Petit pois'], { palissage: { debut: 14, tous: 14, mois: M(2, 6), detail: 'Guide les vrilles vers le grillage ou les branches' } });
pour(['Tournesol'], { palissage: { debut: 40, tous: 30, mois: M(5, 8), detail: 'Attache la tige au tuteur si elle plie' } });

// --- Taille / pincement ---
pour(['Tomate'], {
  taille: [
    { cle: 'pincage', debut: 28, tous: 10, mois: M(5, 8), meteo: (m) => m.cur.rain < 0.3, detail: 'Supprime les gourmands (pousses entre la tige et une feuille) et effeuille le bas du plant' },
    { cle: 'etetage', debut: 60, max: 1, mois: [7, 8], detail: 'Étête : coupe la tête 2 feuilles au-dessus du dernier bouquet pour que les fruits mûrissent' },
  ],
});
pour(['Melon'], { taille: [{ cle: 'pincage', debut: 25, tous: 21, max: 2, mois: M(4, 7), detail: 'Pince la tige principale au-dessus de la 4e-5e feuille, puis limite à 3-4 fruits par pied' }] });
pour(['Pastèque'], { taille: [{ cle: 'pincage', debut: 25, tous: 21, max: 2, mois: M(4, 7), detail: 'Pince la tige principale, puis garde 2-3 fruits par pied' }] });
pour(['Courge', 'Citrouille', 'Potiron'], { taille: [{ cle: 'limitation', debut: 50, max: 1, mois: M(5, 8), detail: 'Limite à 2-3 fruits par pied et pince les tiges 2-3 feuilles après le dernier fruit' }] });
pour(['Fraisier'], { taille: [{ cle: 'stolons', debut: 60, tous: 21, mois: M(5, 8), detail: 'Coupe les stolons (filets) sauf ceux que tu gardes pour renouveler les plants' }] });
pour(['Ciboulette'], { taille: [{ cle: 'coupe', debut: 45, tous: 30, mois: M(3, 8), detail: 'Coupe les feuilles à ~5 cm du sol pour relancer la repousse, retire les boutons à fleurs' }] });
pour(['Courgette'], { taille: [{ cle: 'effeuillage', debut: 50, tous: 21, mois: M(5, 8), detail: 'Retire les feuilles basses jaunies ou abîmées pour aérer le pied' }] });
pour(['Aubergine'], { taille: [{ cle: 'pincage', debut: 40, max: 1, mois: M(4, 7), detail: 'Pince la tête de la tige principale pour qu’elle se ramifie, garde 4-5 fruits par pied' }] });

// --- Buttage ---
pour(['Pomme de terre'], { buttage: [{ debut: 28, tous: 21, max: 2, mois: M(2, 6), detail: 'Butte les pieds : ramène la terre sur les tiges (15-20 cm) pour éviter le verdissement des tubercules' }] });
pour(['Poireau'], { buttage: [{ debut: 60, tous: 30, max: 2, mois: M(5, 9), detail: 'Butte le pied pour blanchir le fût (ramène de la terre le long des poireaux)' }] });
pour(['Maïs'], { buttage: [{ debut: 35, max: 1, mois: M(4, 7), detail: 'Butte légèrement les pieds pour les stabiliser' }] });
pour(['Fenouil'], { buttage: [{ debut: 50, max: 1, mois: M(4, 9), detail: 'Butte le bulbe pour l’attendrir et le blanchir' }] });
pour(['Haricot long', 'Haricot sec'], { buttage: [{ debut: 18, max: 1, mois: M(3, 7), detail: 'Butte légèrement les pieds' }] });
pour(['Choux', 'Choux de bruxelles'], { buttage: [{ debut: 35, max: 1, mois: M(4, 9), detail: 'Butte les pieds pour mieux les ancrer (les choux sont lourds et prennent le vent)' }] });

// --- Éclaircissage (une seule fois, fenêtre de 25 jours) ---
const ecl = (noms, debut, dist) => pour(noms, { eclaircir: { debut, dist } });
ecl(['Carotte'], 14, 'à ~4 cm entre les plants');
ecl(['Radis'], 10, 'à ~3 cm');
ecl(['Radis noir'], 14, 'à 10-15 cm');
ecl(['Betterave', 'Navet'], 14, 'à ~10 cm');
ecl(['Rutabaga'], 21, 'à ~20 cm');
ecl(['Oignon'], 21, 'à 5-8 cm');
ecl(['Epinard'], 14, 'à ~10 cm');
ecl(['Salade'], 14, 'à 25-30 cm');
ecl(['Fenouil'], 21, 'à 20-25 cm');
ecl(['Mâche'], 21, 'à ~5 cm');
ecl(['Blette'], 21, 'à 25-30 cm');

// --- Surveillance (ravageurs et maladies propres à la culture) ---
const sv = (noms, tous, mois, detail, debut = 14) => pour(noms, { surveillance: { tous, mois, detail, debut } });
sv(['Pomme de terre'], 7, M(4, 8), 'Cherche les doryphores et leurs œufs orange sous les feuilles', 21);
sv(['Aubergine'], 7, M(4, 8), 'Cherche doryphores, pucerons et acariens (feuilles ponctuées de jaune)', 21);
sv(['Tomate'], 10, M(4, 9), 'Cherche pucerons, noctuelles (fruits percés) et pourriture apicale (fond des fruits noir)');
sv(['Poivron'], 10, M(4, 8), 'Cherche pucerons et acariens (feuilles ponctuées de jaune)');
sv(['Choux', 'Chou fleur', 'Choux de bruxelles', 'Chou chinois'], 7, M(3, 9), 'Cherche chenilles, œufs jaunes de piéride sous les feuilles et pucerons ; vérifie le filet');
sv(['Radis', 'Radis noir', 'Navet', 'Rutabaga', 'Moutarde', 'Cresson'], 10, M(2, 8), 'Cherche les altises (petits trous ronds dans les feuilles) : garde le sol frais, arrose, filet si besoin', 10);
sv(['Fève'], 10, M(2, 6), 'Contrôle les pucerons noirs sur les jeunes pousses (pince les têtes en cas d’attaque)');
sv(['Petit pois'], 10, M(2, 6), 'Cherche pucerons et charançons (feuilles grignotées en bordure)');
sv(['Haricot long', 'Haricot sec'], 10, M(4, 8), 'Cherche pucerons noirs et limaces sur les jeunes plants');
sv(['Carotte'], 14, M(3, 9), 'Cherche la mouche de la carotte (feuilles qui rougissent, galeries) ; vérifie le filet anti-insectes', 21);
sv(['Poireau'], 14, M(5, 10), 'Cherche la teigne et la rouille (taches orangées)');
sv(['Oignon', 'Ail', 'Echalote'], 14, M(3, 6), 'Cherche la rouille (pustules orange) et la mouche (feuilles qui jaunissent)');
sv(['Céleri'], 14, M(4, 9), 'Cherche la rouille et la mouche du céleri (feuilles à galeries)');
sv(['Courgette', 'Concombre', 'Cornichon', 'Courge', 'Citrouille', 'Potiron', 'Patisson', 'Melon', 'Pastèque'], 10, M(4, 9), 'Cherche l’oïdium (feuilles blanches poudreuses) et les pucerons');
sv(['Fraisier'], 7, M(2, 8), 'Cherche limaces, pucerons et fruits pourris à retirer (botrytis)');
sv(['Salade', 'Mâche', 'Epinard', 'Blette'], 10, M(2, 9), 'Cherche limaces et pucerons');
sv(['Artichaut'], 14, M(3, 8), 'Cherche les pucerons noirs sur les jeunes capitules');

// --- Récolte (fréquence et durée de la période de récolte) ---
const rec = (noms, tous, fenetre, detail) => pour(noms, { recolte: { tous, fenetre, detail } });
rec(['Courgette', 'Concombre', 'Cornichon', 'Haricot long', 'Petit pois'], 3, 90, 'Cueille les fruits prêts, souvent (tous les 2-3 jours) : ça relance la production');
rec(['Patisson'], 4, 80, 'Cueille les fruits jeunes, souvent : ça relance la production');
rec(['Tomate', 'Aubergine', 'Poivron'], 4, 100, 'Cueille les fruits mûrs, régulièrement : ça relance la production');
rec(['Salade', 'Blette', 'Epinard', 'Mâche', 'Cresson'], 4, 60, 'Cueille les feuilles extérieures et laisse le cœur repousser');
rec(['Courge', 'Citrouille', 'Potiron', 'Melon', 'Pastèque'], 7, 60, 'Regarde si les fruits sont mûrs (pédoncule sec, son creux, couleur)');

export function entretiensPour(c) {
  const cfg = CFG[c.nom] || {};
  const cycle = c.cycle || 'annuelle';
  const E = [];
  const e = (type, o) => E.push({ cle: type, prio: 0, ...o, type });

  // Paillage : été pour les annuelles, hiver pour les vivaces fragiles et l'ail
  if (cycle === 'annuelle') {
    e('paillage', { cle: 'paillage-ete', debut: 10, tous: 90, mois: M(3, 8), detail: 'Étale paille, tonte sèche ou feuilles au pied : garde l’humidité et limite les mauvaises herbes' });
  }
  if (HIVER.has(c.nom)) {
    e('paillage', { cle: 'paillage-hiver', debut: 0, tous: 150, mois: [10, 11, 0, 1], detail: 'Paille épais autour du pied pour le protéger du froid et de l’humidité' });
  }

  // Engrais des cultures gourmandes
  if (GOURMANDS.has(c.nom)) {
    e('engrais', {
      debut: 21, tous: c.nom === 'Tomate' ? 14 : 21, mois: M(3, 7), meteo: (m) => m.minT > 2,
      detail: c.nom === 'Tomate'
        ? 'Purin d’ortie ou engrais tomates au pied, après arrosage'
        : 'Apporte du compost mûr ou un engrais organique au pied, puis arrose (culture gourmande)',
    });
  }

  // Palissage
  if (cfg.palissage) e('palissage', { prio: 1, ...cfg.palissage });
  else if (c.tuteur) e('palissage', { prio: 1, debut: 14, tous: 14, mois: M(3, 8), detail: 'Vérifie que les tiges sont bien attachées au tuteur' });

  (cfg.taille || []).forEach((t) => e('taille', { prio: 1, ...t }));
  (cfg.buttage || []).forEach((b) => e('buttage', { prio: 1, ...b }));

  if (cfg.eclaircir) {
    e('eclaircissage', { prio: 1, debut: cfg.eclaircir.debut, max: 1, fenetre: 25, detail: `Éclaircis les semis ${cfg.eclaircir.dist}` });
  }

  // Surveillance (par défaut : inspection générale)
  const s = cfg.surveillance || {};
  e('surveillance', {
    debut: s.debut ?? 14,
    tous: s.tous ?? 14,
    mois: s.mois ?? M(3, 9),
    detail: s.detail ?? 'Inspecte les plants : pucerons, trous dans les feuilles, taches suspectes',
  });

  // Récolte puis fin de culture
  if (c.jours_recolte && cycle === 'annuelle') {
    const r = cfg.recolte || {};
    const fenetre = r.fenetre ?? 45;
    e('recolte', {
      debut: c.jours_recolte, tous: r.tous ?? 5, fenetre,
      detail: r.detail ?? ((cu, age) => `Plantée il y a ${age} j : regarde si c’est prêt à récolter`),
    });
    e('fin', {
      debut: c.jours_recolte + fenetre, tous: 7,
      detail: 'Culture sans doute terminée : arrache les pieds, retire-la ici (bouton « Retirer ») et couvre le sol (paillage ou engrais vert)',
    });
  }
  return E;
}
