import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { quieto } from './movimiento';
import { GROSORES } from '../lib/capas';

gsap.registerPlugin(ScrollTrigger);
const ENCABEZADO = 68;
const ETAPAS = ['01 · Idea', '02 · Análisis', '03 · Desarrollo', '04 · Solución'];

/** Portada de Aplicaciones: las 3 capas se juntan con el scroll y la S se vuelve amarilla. */
export function iniciarPortadaApps(): void {
  const iso = document.getElementById('iso');
  const p2 = document.getElementById('p2');
  const p3 = document.getElementById('p3');
  const todo = document.getElementById('todo');
  const l2 = document.getElementById('l2');
  const rb = document.getElementById('rb');
  const ri = document.getElementById('ri');
  const et = document.getElementById('et');
  const hint = document.getElementById('hint');
  if (!iso || !p2 || !p3 || !todo || !l2 || !rb || !ri || !et || !hint) return;
  const TH = GROSORES;
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  let ultima = -1;
  const pinta = (bruto: number) => {
    const p = Math.min(1, Math.max(0, bruto));
    const k = ease(Math.min(1, p / 0.88));
    const o2 = lerp(120, TH[0], k);
    const o3 = lerp(230, TH[0] + TH[1], k);
    p2.setAttribute('transform', `translate(0 ${o2.toFixed(1)})`);
    p3.setAttribute('transform', `translate(0 ${o3.toFixed(1)})`);
    const alto = 300 + o3 + TH[2];
    todo.setAttribute('transform', `translate(0 ${((560 - alto) / 2 - 20).toFixed(1)})`);
    const e = p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.9 ? 2 : 3;
    if (e !== ultima) {
      ultima = e;
      et.textContent = ETAPAS[e];
      l2.classList.toggle('oculta', e === 0);
      l2.classList.toggle('lista', e === 3);
      iso.classList.toggle('meta', e === 3);
      hint.textContent = e === 3 ? 'Explora los servicios ↓' : 'Desliza hacia abajo ↓';
    }
    rb.style.width = `${(p * 100).toFixed(2)}%`;
    ri.style.left = `${(p * 100).toFixed(2)}%`;
  };
  if (quieto()) {
    pinta(1);
    return;
  }
  document.documentElement.classList.add('anim');
  pinta(0);

  const fijar = (viaje: number) => () => {
    ScrollTrigger.create({
      trigger: '.hero',
      pin: true,
      start: `top ${ENCABEZADO}px`,
      end: `+=${viaje}`,
      anticipatePin: 1,
      onUpdate: (s) => pinta(s.progress / 0.85),
      onRefresh: (s) => pinta(s.progress / 0.85),
    });
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 921px) and (min-height: 620px)', fijar(1168));
  mm.add('(max-width: 920px) and (min-height: 640px)', fijar(828));
  mm.add('(min-width: 921px) and (max-height: 619px), (max-width: 920px) and (max-height: 639px)', () => {
    ScrollTrigger.create({
      start: 0,
      end: () => Math.max(260, innerHeight * 0.6),
      invalidateOnRefresh: true,
      onUpdate: (s) => pinta(s.progress),
      onRefresh: (s) => pinta(s.progress),
    });
  });
}
