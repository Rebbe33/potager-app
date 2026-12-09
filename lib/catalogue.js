// Cultures prêtes à l'emploi. eau : 1 faible, 2 moyen, 3 fort.
// recolte = jours approximatifs entre plantation et première récolte (modifiable à l'ajout).
const L = (nom, o = {}) => ({ nom, type: 'legume', cycle: 'annuelle', eau: 2, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const F = (nom, o = {}) => ({ nom, type: 'fruit', cycle: 'vivace', eau: 2, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const A = (nom, o = {}) => ({ nom, type: 'aromatique', cycle: 'vivace', eau: 1, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const FL = (nom, o = {}) => ({ nom, type: 'fleur', cycle: 'annuelle', eau: 1, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });

export const CATALOGUE = [
  // Légumes
  L('Tomate', { eau: 3, gel: true, tuteur: true, mildiou: true, recolte: 75 }),
  L('Courgette', { eau: 3, gel: true, limaces: true, recolte: 55 }),
  L('Concombre', { eau: 3, gel: true, tuteur: true, recolte: 60 }),
  L('Aubergine', { eau: 3, gel: true, tuteur: true, recolte: 90 }),
  L('Poivron', { eau: 3, gel: true, recolte: 90 }),
  L('Piment', { eau: 2, gel: true, recolte: 90 }),
  L('Courge / Potiron', { eau: 2, gel: true, limaces: true, recolte: 110 }),
  L('Haricot nain', { eau: 2, gel: true, limaces: true, recolte: 60 }),
  L('Haricot à rames', { eau: 2, gel: true, tuteur: true, limaces: true, recolte: 70 }),
  L('Petit pois', { eau: 2, tuteur: true, limaces: true, recolte: 80 }),
  L('Fève', { eau: 2, limaces: true, recolte: 180 }),
  L('Pomme de terre', { eau: 2, gel: true, mildiou: true, recolte: 100 }),
  L('Carotte', { eau: 2, recolte: 90 }),
  L('Radis', { eau: 2, limaces: true, recolte: 25 }),
  L('Salade', { eau: 3, limaces: true, recolte: 50 }),
  L('Épinard', { eau: 2, limaces: true, recolte: 45 }),
  L('Poireau', { eau: 2, recolte: 150 }),
  L('Oignon', { eau: 1, recolte: 120 }),
  L('Échalote', { eau: 1, recolte: 110 }),
  L('Ail', { eau: 1, recolte: 210 }),
  L('Betterave', { eau: 2, recolte: 80 }),
  L('Navet', { eau: 2, recolte: 60 }),
  L('Chou', { eau: 2, limaces: true, recolte: 100 }),
  L('Brocoli', { eau: 2, limaces: true, recolte: 90 }),
  L('Fenouil', { eau: 2, recolte: 90 }),
  L('Céleri', { eau: 3, recolte: 100 }),
  L('Blette', { eau: 2, recolte: 60 }),
  L('Maïs doux', { eau: 2, gel: true, recolte: 100 }),
  L('Melon', { eau: 2, gel: true, recolte: 100 }),
  L('Pastèque', { eau: 2, gel: true, recolte: 100 }),
  // Fruits
  F('Fraisier', { eau: 3, limaces: true }),
  F('Framboisier'),
  F('Groseillier'),
  F('Cassissier'),
  F('Myrtille', { eau: 3 }),
  F('Vigne', { eau: 1 }),
  F('Kiwi'),
  F('Figuier', { cycle: 'arbre', eau: 1 }),
  F('Pommier', { cycle: 'arbre' }),
  F('Poirier', { cycle: 'arbre' }),
  F('Cerisier', { cycle: 'arbre' }),
  F('Prunier', { cycle: 'arbre' }),
  F('Pêcher', { cycle: 'arbre' }),
  // Aromatiques
  A('Basilic', { cycle: 'annuelle', eau: 2, gel: true, limaces: true }),
  A('Persil', { cycle: 'annuelle', eau: 2 }),
  A('Coriandre', { cycle: 'annuelle', eau: 2 }),
  A('Ciboulette', { eau: 2 }),
  A('Menthe', { eau: 3 }),
  A('Thym'),
  A('Romarin'),
  A('Sauge'),
  // Fleurs
  FL('Capucine', { eau: 2, gel: true, limaces: true }),
  FL('Tournesol', { eau: 2, tuteur: true }),
  FL('Souci (calendula)'),
  FL('Œillet d’Inde', { gel: true }),
  FL('Cosmos', { gel: true }),
  FL('Zinnia', { eau: 2, gel: true }),
  FL('Bourrache'),
  FL('Lavande', { cycle: 'vivace' }),
];

export const trouverCatalogue = (nom) =>
  CATALOGUE.find((c) => c.nom.toLowerCase() === String(nom).trim().toLowerCase());
