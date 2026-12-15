import { gsap } from 'gsap';
import { quieto } from './movimiento';

const GIRO_MS = 8000; // pausa entre giros automáticos
const UMBRAL = 10; // px antes de decidir que es un arrastre (histéresis)

/**
 * Carrusel circular 3D de "Lo que ya construimos".
 * La posición es continua (`pos`): se arrastra 1:1 con el dedo o el mouse y, al soltar,
 * la inercia proyecta dónde caería y se acomoda en la tarjeta más cercana.
 * Todo giro sale del valor actual en pantalla, así que se puede interrumpir en cualquier momento.
 */
export function iniciarCarrusel(): void {
  const cs = [...document.querySelectorAll<HTMLElement>('.ring .caso')];
  const dots = document.getElementById('dots');
  const vivo = document.getElementById('vivo');
  const ring = document.querySelector<HTMLElement>('.ring');
  const orb = document.querySelector<HTMLElement>('.orbit');
  const pb = document.getElementById('pausa') as HTMLButtonElement | null;
  if (!cs.length || !dots || !vivo || !ring || !orb || !pb) return;
  const n = cs.length;
  const sinMov = quieto();
  const estado = { pos: 0 };
  let cur = 0;

  dots.innerHTML = cs.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
  const botones = [...dots.children] as HTMLButtonElement[];
  botones.forEach((b, i) => {
    b.textContent = cs[i].dataset.n ?? '';
    b.addEventListener('click', () => ir(i));
  });

  const radio = () => Math.min(520, innerWidth * 0.42);
  // px de arrastre que equivalen a pasar una tarjeta
  const paso = () => Math.max(160, radio() * Math.sin((2 * Math.PI) / n));

  const pinta = () => {
    const R = radio();
    const activo = (((Math.round(estado.pos) % n) + n) % n) as number;
    cs.forEach((c, i) => {
      let d = (((i - estado.pos) % n) + n) % n;
      if (d > n / 2) d -= n;
      const t = d * ((2 * Math.PI) / n);
      const x = Math.sin(t) * R;
      const z = (Math.cos(t) - 1) * R * 1.1;
      const cerca = Math.max(0, 1 - Math.abs(d)); // 1 al frente, 0 a una tarjeta de distancia
      c.style.transform = `translateX(-50%) translateX(${x.toFixed(1)}px) translateZ(${z.toFixed(1)}px) rotateY(${(-d * 28).toFixed(2)}deg)`;
      c.style.opacity = (0.55 + 0.45 * cerca).toFixed(3);
      c.style.filter = cerca > 0.98 ? 'none' : `saturate(${(0.6 + 0.4 * cerca).toFixed(2)})`;
      c.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
      const esActivo = i === activo;
      c.classList.toggle('act', esActivo);
      c.setAttribute('aria-hidden', String(!esActivo));
      c.querySelectorAll('a').forEach((a) => (a.tabIndex = esActivo ? 0 : -1));
    });
    if (activo !== cur) {
      cur = activo;
      anuncia();
    }
    botones.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
  };
  const anuncia = () => (vivo.textContent = `${cur + 1} de ${n}: ${cs[cur].dataset.n}`);

  let tween: gsap.core.Tween | null = null;
  /** Gira hasta `destino` (posición continua) desde donde esté ahora. */
  const giraA = (destino: number, velocidad = 0) => {
    tween?.kill();
    if (sinMov) {
      estado.pos = destino;
      pinta();
      return;
    }
    const dist = Math.abs(destino - estado.pos);
    // con impulso (velocidad) llega antes; sin rebote, asentado suave
    const dur = gsap.utils.clamp(0.35, 0.8, 0.45 + dist * 0.25 - Math.min(0.2, Math.abs(velocidad) * 0.05));
    tween = gsap.to(estado, { pos: destino, duration: dur, ease: 'power3.out', onUpdate: pinta });
  };
  /** Va a la tarjeta i por el camino más corto. */
  const ir = (i: number) => {
    const actual = Math.round(estado.pos);
    let delta = (((i - actual) % n) + n) % n;
    if (delta > n / 2) delta -= n;
    giraA(actual + delta);
    toque();
  };

  document.getElementById('prev')?.addEventListener('click', () => giraA(Math.round(estado.pos) - 1));
  document.getElementById('next')?.addEventListener('click', () => giraA(Math.round(estado.pos) + 1));
  cs.forEach((c, i) =>
    c.addEventListener('click', (e) => {
      if (arrastro) return e.preventDefault();
      if (i !== cur) ir(i);
    }),
  );
  ring.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') giraA(Math.round(estado.pos) - 1);
    if (e.key === 'ArrowRight') giraA(Math.round(estado.pos) + 1);
  });

  // ---- arrastre 1:1 con inercia ----
  let inicioX = 0;
  let inicioY = 0;
  let inicioPos = 0;
  let siguiendo = false; // hay un puntero abajo
  let arrastro = false; // ya pasó el umbral horizontal
  let historia: { x: number; t: number }[] = [];
  orb.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    siguiendo = true;
    arrastro = false;
    inicioX = e.clientX;
    inicioY = e.clientY;
    inicioPos = estado.pos;
    historia = [{ x: e.clientX, t: e.timeStamp }];
  });
  orb.addEventListener('pointermove', (e) => {
    if (!siguiendo) return;
    const dx = e.clientX - inicioX;
    const dy = e.clientY - inicioY;
    if (!arrastro) {
      if (Math.abs(dy) > UMBRAL && Math.abs(dy) > Math.abs(dx)) return void (siguiendo = false); // es scroll vertical
      if (Math.abs(dx) < UMBRAL) return;
      arrastro = true;
      tween?.kill();
      orb.setPointerCapture(e.pointerId);
      orb.classList.add('arrastrando');
      inicioX = e.clientX; // sin salto al cruzar el umbral
      inicioPos = estado.pos;
    }
    estado.pos = inicioPos - (e.clientX - inicioX) / paso();
    historia.push({ x: e.clientX, t: e.timeStamp });
    if (historia.length > 6) historia.shift();
    pinta();
  });
  const suelta = () => {
    if (!siguiendo) return;
    siguiendo = false;
    orb.classList.remove('arrastrando');
    if (!arrastro) return;
    toque();
    // velocidad al soltar (px/s) con los últimos movimientos
    const a = historia[0];
    const b = historia[historia.length - 1];
    const vx = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
    // proyección de Apple: dónde caería con la inercia
    const d = 0.998;
    const proyeccion = ((vx / 1000) * d) / (1 - d);
    const destino = Math.round(estado.pos - proyeccion / paso());
    // como mucho una tarjeta más allá de donde empezó
    giraA(gsap.utils.clamp(Math.round(inicioPos) - 1, Math.round(inicioPos) + 1, destino), vx / paso());
    setTimeout(() => (arrastro = false), 0);
  };
  orb.addEventListener('pointerup', suelta);
  orb.addEventListener('pointercancel', suelta);

  addEventListener('resize', pinta);
  pinta();
  anuncia();

  // ---- giro automático: cada 8 s y solo una vuelta ----
  let encima = false;
  let visible = false;
  let pausado = sinMov;
  let ultimo = Date.now();
  let giros = 0;
  if (sinMov) pb.hidden = true;
  function toque() {
    ultimo = Date.now();
  }
  (['keydown', 'pointerdown'] as const).forEach((ev) => ring.addEventListener(ev, toque));
  ring.addEventListener('mouseenter', () => (encima = true));
  ring.addEventListener('mouseleave', () => (encima = false));
  ring.addEventListener('focusin', () => (encima = true));
  ring.addEventListener('focusout', () => (encima = false));
  new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0.4 }).observe(ring);
  const ponPausa = (v: boolean) => {
    pausado = v;
    pb.setAttribute('aria-pressed', String(v));
    pb.textContent = v ? 'Reanudar giro' : 'Pausar giro';
  };
  pb.addEventListener('click', () => {
    if (pausado) giros = 0; // reanudar da otra vuelta
    ponPausa(!pausado);
  });
  setInterval(() => {
    if (pausado || encima || siguiendo || !visible || document.hidden) return;
    if (Date.now() - ultimo < GIRO_MS) return;
    giraA(Math.round(estado.pos) + 1);
    ultimo = Date.now();
    if (++giros >= n) ponPausa(true); // una vuelta completa y se detiene
  }, 500);
}
