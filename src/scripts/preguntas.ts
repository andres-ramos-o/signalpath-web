import { gsap } from 'gsap';
import { quieto } from './movimiento';

/** Las preguntas frecuentes se abren y cierran con un movimiento suave de altura, interrumpible. */
export function iniciarPreguntas(): void {
  if (quieto()) return; // con "reducir movimiento" se abren al instante
  for (const d of document.querySelectorAll<HTMLDetailsElement>('details')) {
    const s = d.querySelector('summary');
    if (!s) continue;
    s.addEventListener('click', (e) => {
      e.preventDefault();
      const desde = d.getBoundingClientRect().height;
      const abrir = !d.open || d.dataset.cerrando === '1';
      gsap.killTweensOf(d);
      d.classList.add('animando');
      if (abrir) {
        delete d.dataset.cerrando;
        d.open = true;
        const hasta = d.scrollHeight;
        gsap.fromTo(
          d,
          { height: desde },
          { height: hasta, duration: 0.32, ease: 'power3.out', onComplete: () => fin(d) },
        );
      } else {
        d.dataset.cerrando = '1';
        const hasta = s.getBoundingClientRect().height;
        gsap.fromTo(
          d,
          { height: desde },
          {
            height: hasta,
            duration: 0.26,
            ease: 'power3.out',
            onComplete: () => {
              d.open = false;
              delete d.dataset.cerrando;
              fin(d);
            },
          },
        );
      }
    });
  }
  function fin(d: HTMLElement) {
    d.classList.remove('animando');
    gsap.set(d, { clearProps: 'height' });
  }
}
