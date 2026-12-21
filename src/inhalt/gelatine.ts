/** Umrechnung der Gelatine nach Bloom-Wert, Formel und Sortenwerte aus Quelle Q15. */
import type { Mengen, Zutat } from './typen.ts';

export const GELATINE_QUELLE = 'Q15';
export const BLOOM_GRENZEN = { min: 50, max: 300 } as const;
export const BLOOM_SORTEN = { titan: 120, bronze: 140, silber: 160, gold: 200, platin: 250 } as const;

/** Neue Menge = Rezeptmenge × √(Bloom im Rezept ÷ Bloom der eigenen Gelatine) */
export const umrechnungsfaktor = (rezept: number, eigen: number) => Math.sqrt(rezept / eigen);

/** Gültiger Bloom-Wert aus einer Eingabe, sonst null */
export function leseBloom(eingabe: string): number | null {
  const wert = /^\s*\d+([.,]\d+)?\s*$/.test(eingabe) ? Number(eingabe.replace(',', '.')) : NaN;
  return wert >= BLOOM_GRENZEN.min && wert <= BLOOM_GRENZEN.max ? wert : null;
}

/** Bloom-Wert, nach dem sich eine Zutat richtet: der eigene, beim Wasser jener der Gelatine derselben Gruppe. */
export function bloomFuer(zutat: Zutat, alle: Zutat[]): number | null {
  if (zutat.bloom !== null) return zutat.bloom;
  if (!zutat.gelatinewasser) return null;
  const gelatinen = alle.filter((z) => z.bloom !== null);
  return (gelatinen.find((z) => z.gruppe === zutat.gruppe) ?? gelatinen[0])?.bloom ?? null;
}

export interface Zeile { zutat: Zutat; menge: number | null; /** Bloom-Wert im Rezept, wenn umgerechnet wurde */ von: number | null }

/** Mengen für die eigene Gelatine, umgerechnete auf 0.1 g gerundet. eigen null: wie im Rezept. */
export function rechneUm(zutaten: Zutat[], spalte: keyof Mengen, eigen: number | null): Zeile[] {
  return zutaten.map((zutat) => {
    const menge = zutat[spalte];
    const bloom = bloomFuer(zutat, zutaten);
    if (menge === null || bloom === null || eigen === null || bloom === eigen) return { zutat, menge, von: null };
    return { zutat, menge: Math.round(menge * umrechnungsfaktor(bloom, eigen) * 10) / 10, von: bloom };
  });
}
