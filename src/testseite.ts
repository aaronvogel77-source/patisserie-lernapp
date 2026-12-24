/**
 * Mit «--mode testseite» entsteht die Fassung für eine private Seite in claude.ai.
 * Dort sind fremde Einbettungen, Service Worker und gewöhnliche Downloads gesperrt.
 */
export const TESTSEITE = import.meta.env.MODE === 'testseite';

interface Downloads { save(datei: { filename: string; data: Blob | string }): Promise<unknown> }
interface Plattform { use(name: 'downloads'): Promise<Downloads | null> }

/** Bietet die Datei über die Plattform an. Wirft, wenn das nicht geht oder abgelehnt wird. */
export async function sichereUeberPlattform(filename: string, data: Blob): Promise<void> {
  const plattform = (window as { claude?: Plattform }).claude;
  const downloads = await plattform?.use('downloads');
  if (!downloads) throw new Error('downloads');
  await downloads.save({ filename, data });
}
