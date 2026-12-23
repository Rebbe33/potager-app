# 🌱 Potager

Appli d'entretien du potager (Next.js + Supabase + Vercel). Météo Open-Meteo heure par heure pour Le Bugue, corrigeable, et conseils d'entretien qui suivent l'heure.

## Mise en route
1. Supabase : SQL Editor → coller `supabase/schema.sql` → Run.
2. Variables d'environnement (Vercel et `.env.local`) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. `npm install` puis `npm run dev` (ou push GitHub → Vercel).

## Liaison avec l'appli bullet
- `GET /api/taches-du-jour?token=...` : tâches du jour groupées (parcelle + type) avec sous-tâches.
- `POST /api/fait?token=...` : marque des tâches comme faites (corps : le champ `fait` des sous-tâches).
- Variable Vercel à ajouter : `POTAGER_API_TOKEN` (un mot de passe long, au hasard).
