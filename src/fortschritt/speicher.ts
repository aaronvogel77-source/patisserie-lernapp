import type { Eintraege, Eintrag, EintragArt, EintragNachArt } from './modell.ts';
import { neuere, schluessel } from './modell.ts';

export interface TimerStand { id: string; name: string; ende: number; pfad: string }

const DB_NAME = 'patisserie-lernapp';
const DB_VERSION = 1;

/** Fortschritt im Arbeitsspeicher, jede Änderung wird sofort einzeln in IndexedDB geschrieben. */
export class Speicher {
  eintraege: Eintraege = {};
  timer = new Map<string, TimerStand>();
  /** Gesetzt, wenn der Browser das Speichern verweigert. Die App läuft dann weiter, verliert den Stand aber beim Schliessen. */
  stoerung: string | null = null;
  beiStoerung: () => void = () => {};
  private db: IDBDatabase | null = null;

  async oeffne(): Promise<void> {
    try {
      this.db = await new Promise<IDBDatabase>((fertig, fehler) => {
        const anfrage = indexedDB.open(DB_NAME, DB_VERSION);
        anfrage.onupgradeneeded = () => {
          for (const name of ['fortschritt', 'timer']) {
            if (!anfrage.result.objectStoreNames.contains(name)) anfrage.result.createObjectStore(name);
          }
        };
        anfrage.onsuccess = () => fertig(anfrage.result);
        anfrage.onerror = () => fehler(anfrage.error);
        anfrage.onblocked = () => fehler(new Error('Die App ist in einem anderen Fenster offen.'));
      });
      // Eine spätere App-Version in einem anderen Fenster darf die Datenbank aktualisieren.
      this.db.onversionchange = () => this.db?.close();
      this.eintraege = Object.fromEntries(await this.alle<Eintrag>('fortschritt'));
      this.timer = new Map(await this.alle<TimerStand>('timer'));
    } catch (e) {
      this.melde(e);
    }
  }

  private alle<T>(name: string): Promise<[string, T][]> {
    return new Promise((fertig, fehler) => {
      const laden = this.db!.transaction(name).objectStore(name);
      const namen = laden.getAllKeys();
      const werte = laden.getAll();
      werte.onsuccess = () => fertig(namen.result.map((k, i) => [String(k), werte.result[i] as T]));
      werte.onerror = () => fehler(werte.error);
    });
  }

  private melde(e: unknown) {
    this.stoerung = e instanceof Error ? e.message : String(e);
    this.beiStoerung();
  }

  private schreibe(name: string, aenderung: (laden: IDBObjectStore) => void): Promise<void> {
    if (!this.db) return Promise.resolve();
    return new Promise((fertig) => {
      try {
        const vorgang = this.db!.transaction(name, 'readwrite');
        aenderung(vorgang.objectStore(name));
        vorgang.oncomplete = () => fertig();
        vorgang.onabort = () => { this.melde(vorgang.error); fertig(); };
      } catch (e) { this.melde(e); fertig(); }
    });
  }

  setze<A extends EintragArt>(art: A, kapitel: string, id: string, wert: EintragNachArt[A]): Promise<void> {
    const name = schluessel(art, kapitel, id);
    this.eintraege[name] = wert;
    return this.schreibe('fortschritt', (laden) => laden.put(wert, name));
  }

  /** Übernimmt neuere Einträge und liefert deren Anzahl. */
  async uebernehme(importiert: Eintraege): Promise<number> {
    const neu = Object.entries(neuere(this.eintraege, importiert));
    for (const [name, wert] of neu) this.eintraege[name] = wert;
    await this.schreibe('fortschritt', (laden) => { for (const [name, wert] of neu) laden.put(wert, name); });
    return neu.length;
  }

  setzeTimer(stand: TimerStand) {
    this.timer.set(stand.id, stand);
    return this.schreibe('timer', (laden) => laden.put(stand, stand.id));
  }
  entferneTimer(id: string) {
    this.timer.delete(id);
    return this.schreibe('timer', (laden) => laden.delete(id));
  }
}
