// Sur le serveur (Vercel, fuseau UTC) on a besoin de "l'heure du mur" à Paris :
// une Date dont les champs locaux (getHours, getDate…) valent l'heure de Paris.
// Toute la logique (règles, clés d'heure de la météo) raisonne ainsi.
export function parisWall(d = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(d)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, p.value])
  );
  return new Date(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
}
