// Types de tâches : [emoji, libellé]. L'ordre ici = l'ordre d'affichage à priorité égale.
export const TYPES = {
  arrosage: ['💧', 'Arroser'],
  protection: ['❄️', 'Protéger du gel'],
  voile: ['🧣', 'Retirer le voile'],
  chaleur: ['🔥', 'Forte chaleur'],
  vent: ['💨', 'Vent fort'],
  pluie: ['🌧️', 'Forte pluie'],
  palissage: ['🪢', 'Attacher / palisser'],
  taille: ['✂️', 'Tailler / pincer'],
  buttage: ['⛰️', 'Butter'],
  eclaircissage: ['🥕', 'Éclaircir'],
  desherbage: ['🌿', 'Désherber / biner'],
  paillage: ['🍂', 'Pailler'],
  engrais: ['🌱', 'Nourrir le sol'],
  surveillance: ['🔎', 'Surveiller'],
  limaces: ['🐌', 'Limaces'],
  mildiou: ['🍄', 'Mildiou'],
  recolte: ['🧺', 'Récolter'],
  fin: ['🏁', 'Fin de culture'],
};

export const ORDRE = Object.keys(TYPES);
