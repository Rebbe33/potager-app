// Liste des cultures du potager de Rebecca (ordre alphabétique).
// eau : 1 faible, 2 moyen, 3 fort.
// recolte = jours approximatifs entre plantation et première récolte (modifiable à l'ajout).
const L = (nom, o = {}) => ({ nom, type: 'legume', cycle: 'annuelle', eau: 2, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const F = (nom, o = {}) => ({ nom, type: 'fruit', cycle: 'vivace', eau: 2, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const A = (nom, o = {}) => ({ nom, type: 'aromatique', cycle: 'vivace', eau: 1, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });
const FL = (nom, o = {}) => ({ nom, type: 'fleur', cycle: 'annuelle', eau: 1, gel: false, tuteur: false, limaces: false, mildiou: false, recolte: null, ...o });

export const CATALOGUE = [
  L('Ail', { eau: 1, recolte: 210 }),
  L('Artichaut', { cycle: 'vivace', eau: 2, gel: true }),
  L('Aubergine', { eau: 3, gel: true, tuteur: true, recolte: 90 }),
  L('Betterave', { eau: 2, recolte: 80 }),
  L('Blette', { eau: 2, recolte: 60 }),
  L('Carotte', { eau: 2, recolte: 90 }),
  L('Céleri', { eau: 3, recolte: 100 }),
  L('Chou fleur', { eau: 2, limaces: true, recolte: 110 }),
  L('Chou chinois', { eau: 2, limaces: true, recolte: 60 }),
  L('Choux', { eau: 2, limaces: true, recolte: 100 }),
  L('Choux de bruxelles', { eau: 2, limaces: true, recolte: 180 }),
  A('Ciboulette', { eau: 2 }),
  L('Citrouille', { eau: 2, gel: true, limaces: true, recolte: 110 }),
  L('Concombre', { eau: 3, gel: true, tuteur: true, recolte: 60 }),
  L('Cornichon', { eau: 3, gel: true, tuteur: true, recolte: 55 }),
  L('Courge', { eau: 2, gel: true, limaces: true, recolte: 110 }),
  L('Courgette', { eau: 3, gel: true, limaces: true, recolte: 55 }),
  L('Cresson', { eau: 3, limaces: true, recolte: 30 }),
  L('Echalote', { eau: 1, recolte: 110 }),
  L('Epinard', { eau: 2, limaces: true, recolte: 45 }),
  L('Fenouil', { eau: 2, recolte: 90 }),
  L('Fève', { eau: 2, limaces: true, recolte: 180 }),
  F('Fraisier', { eau: 3, limaces: true }),
  L('Haricot long', { eau: 2, gel: true, tuteur: true, limaces: true, recolte: 70 }),
  L('Haricot sec', { eau: 2, gel: true, limaces: true, recolte: 110 }),
  L('Lentille', { eau: 1, recolte: 100 }),
  L('Mâche', { eau: 2, limaces: true, recolte: 70 }),
  L('Maïs', { eau: 2, gel: true, recolte: 100 }),
  L('Melon', { eau: 2, gel: true, recolte: 100 }),
  L('Moutarde', { eau: 2, limaces: true, recolte: 40 }),
  L('Navet', { eau: 2, recolte: 60 }),
  FL('Oeillet d\'inde', { eau: 1, gel: true }),
  L('Oignon', { eau: 1, recolte: 120 }),
  L('Pastèque', { eau: 2, gel: true, recolte: 100 }),
  L('Patate douce', { eau: 2, gel: true, recolte: 120 }),
  L('Patisson', { eau: 2, gel: true, limaces: true, recolte: 60 }),
  A('Persil', { cycle: 'annuelle', eau: 2 }),
  L('Petit pois', { eau: 2, tuteur: true, limaces: true, recolte: 80 }),
  L('Poireau', { eau: 2, recolte: 150 }),
  L('Pois chiche', { eau: 1, recolte: 110 }),
  L('Poivron', { eau: 3, gel: true, recolte: 90 }),
  L('Pomme de terre', { eau: 2, gel: true, mildiou: true, recolte: 100 }),
  L('Potiron', { eau: 2, gel: true, limaces: true, recolte: 110 }),
  L('Radis', { eau: 2, limaces: true, recolte: 25 }),
  L('Radis noir', { eau: 2, limaces: true, recolte: 70 }),
  L('Rutabaga', { eau: 2, recolte: 120 }),
  L('Salade', { eau: 3, limaces: true, recolte: 50 }),
  L('Soja', { eau: 2, gel: true, recolte: 100 }),
  L('Tomate', { eau: 3, gel: true, tuteur: true, mildiou: true, recolte: 75 }),
  FL('Tournesol', { eau: 2, tuteur: true }),
];

export const trouverCatalogue = (nom) =>
  CATALOGUE.find((c) => c.nom.toLowerCase() === String(nom).trim().toLowerCase());
