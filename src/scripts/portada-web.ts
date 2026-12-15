import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { quieto } from './movimiento';

gsap.registerPlugin(ScrollTrigger);
const ENCABEZADO = 68;

/**
 * Portada de la página Web: la S se traza con el scroll y aparecen las 4 paradas.
 * Computadora: se fija toda la portada. Celular: se fija solo el recuadro de la S.
 */
export function iniciarPortadaWeb(): void {
  const art = document.querySelector<HTMLElement>('.art');
  const hs = document.getElementById('hs');
  if (!art || !hs) return;
  const stops = [...art.querySelectorAll<HTMLElement>('.stop')];
  const umbrales = [0, 0.3, 0.62, 0.97];
  const pinta = (bruto: number) => {
    const p = Math.min(1, Math.max(0, bruto));
    hs.setAttribute('stroke-dashoffset', (1 - p).toFixed(4));
    stops.forEach((st, i) => st.classList.toggle('on', p >= umbrales[i]));
    art.classList.toggle('meta', p >= 0.97);
  };
  if (quieto()) {
    pinta(1);
    return;
  }
  document.documentElement.classList.add('anim');
  pinta(0);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 921px) and (min-height: 600px)', () => {
    ScrollTrigger.create({
      trigger: '.hero',
      pin: true,
      start: `top ${ENCABEZADO}px`,
      end: '+=588',
      anticipatePin: 1,
      onUpdate: (s) => pinta(s.progress / 0.8),
      onRefresh: (s) => pinta(s.progress / 0.8),
    });
  });
  mm.add('(max-width: 920px) and (min-height: 560px)', () => {
    ScrollTrigger.create({
      trigger: art,
      pin: true,
      start: () => `top ${ENCABEZADO + Math.max(16, (innerHeight - ENCABEZADO - art.offsetHeight) / 2 - 10)}px`,
      end: '+=520',
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (s) => pinta(s.progress / 0.85),
      onRefresh: (s) => pinta(s.progress / 0.85),
    });
  });
  // pantallas muy bajitas: sin fijar, se dibuja al pasar
  mm.add('(min-width: 921px) and (max-height: 599px), (max-width: 920px) and (max-height: 559px)', () => {
    ScrollTrigger.create({
      trigger: art,
      start: 'top 80%',
      end: () => `+=${Math.max(280, art.offsetHeight * 0.7)}`,
      invalidateOnRefresh: true,
      onUpdate: (s) => pinta(s.progress),
      onRefresh: (s) => pinta(s.progress),
    });
  });
}
