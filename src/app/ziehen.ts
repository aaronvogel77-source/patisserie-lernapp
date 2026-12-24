/**
 * Ziehen eines Listeneintrags am Griff, mit Finger, Stift oder Maus.
 * Verschoben werden die Nachbarn, nicht der gezogene Eintrag: Sonst verlöre er den Zeiger.
 */
export function ziehbar(eintrag: HTMLElement, griff: HTMLElement, fertig: () => void): void {
  griff.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    griff.setPointerCapture(e.pointerId);
    let zeiger = e.clientY;
    let anfang = e.clientY + window.scrollY;
    let bild = 0;
    const lage = () => {
      const kasten = eintrag.getBoundingClientRect();
      return { oben: kasten.top, unten: kasten.bottom };
    };
    const folge = () => {
      const setze = () => { eintrag.style.transform = `translateY(${zeiger + window.scrollY - anfang}px)`; };
      setze();
      for (;;) {
        const { oben, unten } = lage();
        const davor = eintrag.previousElementSibling as HTMLElement | null;
        const danach = eintrag.nextElementSibling as HTMLElement | null;
        const vorher = eintrag.offsetTop;
        if (davor && oben < mitte(davor)) eintrag.after(davor);
        else if (danach && unten > mitte(danach)) eintrag.before(danach);
        else break;
        anfang += eintrag.offsetTop - vorher;
        setze();
      }
    };
    // Am Bildschirmrand rollt die Seite mit.
    const rolle = () => {
      const rand = 80;
      const weg = zeiger < rand ? zeiger - rand : zeiger > window.innerHeight - rand ? zeiger - window.innerHeight + rand : 0;
      if (weg) { window.scrollBy({ top: weg / 6, behavior: 'instant' }); folge(); }
      bild = requestAnimationFrame(rolle);
    };
    const bewege = (x: PointerEvent) => { zeiger = x.clientY; folge(); };
    const ende = () => {
      cancelAnimationFrame(bild);
      griff.removeEventListener('pointermove', bewege);
      griff.removeEventListener('lostpointercapture', ende);
      eintrag.classList.remove('wird-gezogen');
      eintrag.style.transform = '';
      fertig();
    };
    eintrag.classList.add('wird-gezogen');
    griff.addEventListener('pointermove', bewege);
    griff.addEventListener('lostpointercapture', ende);
    bild = requestAnimationFrame(rolle);
  });
}

const mitte = (el: HTMLElement) => {
  const kasten = el.getBoundingClientRect();
  return kasten.top + kasten.height / 2;
};
