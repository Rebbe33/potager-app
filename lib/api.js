// Petits outils communs aux routes /api (liaison avec l'appli bullet)
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS },
  });

// Le token se règle dans Vercel : POTAGER_API_TOKEN. Sans token configuré, l'API reste fermée.
export function verifierToken(request) {
  const attendu = process.env.POTAGER_API_TOKEN;
  if (!attendu) return { ok: false, status: 500, erreur: 'POTAGER_API_TOKEN non configuré côté potager' };
  const url = new URL(request.url);
  const auth = request.headers.get('authorization') || '';
  if (url.searchParams.get('token') === attendu || auth === `Bearer ${attendu}`) return { ok: true };
  return { ok: false, status: 401, erreur: 'Token manquant ou incorrect' };
}
