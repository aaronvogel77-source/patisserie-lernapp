const EINHEIT = '(?:°[CF]|°Brix|%|k?g|mg|[ckmµn]?m[²³]?|ml|dl|l|min|h|s|Std\\.|U/mg|Bloom|Minuten?|minutes?|Stunden?|hours?|Tagen?|Tage|days?)';
const MIT_EINHEIT = new RegExp(`(\\d|[½¼¾⅓⅔]) (?=${EINHEIT}(?![\\p{L}\\p{N}]))`, 'gu');

/** Setzt geschützte Leerzeichen zwischen Zahl und Einheit, damit «28 °C» nicht getrennt wird. */
export const haltZusammen = (text: string) => text.replace(MIT_EINHEIT, '$1\u00a0');

/** Quellen-IDs, die in keinem der Texte schon genannt sind. */
export const nichtGenannt = (ids: string[], ...texte: string[]) => {
  const genannt = new Set(texte.join(' ').match(/\bQ\d+[a-z]*\b/g));
  return ids.filter((id) => !genannt.has(id));
};
