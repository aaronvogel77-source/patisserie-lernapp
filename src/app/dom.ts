import { haltZusammen } from '../inhalt/text.ts';
import { t } from '../sprache/index.ts';

export type Kind = Node | string | number | null | undefined | false | Kind[];
type Attribute = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;

/** Baut ein Element. «onclick» usw. nimmt Funktionen, true ergibt ein leeres Attribut, false und null fallen weg. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attribute: Attribute = {}, ...kinder: Kind[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, wert] of Object.entries(attribute)) {
    if (typeof wert === 'function') el.addEventListener(name.slice(2), wert);
    else if (wert === true) el.setAttribute(name, '');
    else if (wert !== false && wert !== null && wert !== undefined) el.setAttribute(name, String(wert));
  }
  haenge(el, kinder);
  return el;
}

export function haenge(el: Element, kinder: Kind[]): void {
  for (const k of kinder) {
    if (Array.isArray(k)) haenge(el, k);
    else if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : haltZusammen(String(k)));
  }
}

/** Nur für HTML, das beim Bauen aus den eigenen Markdown-Dateien entstanden ist. */
export function ausHtml(html: string): DocumentFragment {
  const vorlage = document.createElement('template');
  vorlage.innerHTML = html;
  return vorlage.content;
}

export function quellenVerweis(ids: string[], kapitel: string): Kind {
  if (!ids.length) return null;
  return h('span', { class: 'quellen-verweis' }, '[',
    ids.map((id, i) => [i ? ', ' : '', h('a', { href: `#/kapitel/${kapitel}/quellen/${id}`, 'aria-label': `${t.quelle} ${id}` }, id)]), ']');
}

/** Text aus YAML mit **fett**, *kursiv* und [Q1]. */
export function zeile(text: string, kapitel: string): Kind[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[Q\d+[a-z]*(?:\s*,\s*Q\d+[a-z]*)*\])/).filter(Boolean).map((t) => {
    if (/^\*\*[^*]+\*\*$/.test(t)) return h('strong', {}, t.slice(2, -2));
    if (/^\*[^*]+\*$/.test(t)) return h('em', {}, t.slice(1, -1));
    if (/^\[Q\d/.test(t)) return quellenVerweis(t.slice(1, -1).split(/\s*,\s*/), kapitel);
    return t;
  });
}
export const ohneFormat = (text: string) => text.replace(/\*\*?([^*]+)\*\*?/g, '$1');

/** Wie zeile(), mit je einem Absatz pro Leerzeile. */
export const absaetze = (text: string, kapitel: string): Kind[] =>
  text.split(/\n+/).filter((t) => t.trim()).map((t) => h('p', {}, zeile(t.trim(), kapitel)));
