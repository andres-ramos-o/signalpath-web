import { quieto } from './movimiento';

/** Carrusel circular 3D de "Lo que ya construimos". Gira solo cada 5 s. */
export function iniciarCarrusel(): void {
  const cs = [...document.querySelectorAll<HTMLElement>('.ring .caso')];
  const dots = document.getElementById('dots');
  const vivo = document.getElementById('vivo');
  const ring = document.querySelector<HTMLElement>('.ring');
  const orb = document.querySelector<HTMLElement>('.orbit');
  const pb = document.getElementById('pausa') as HTMLButtonElement | null;
  if (!cs.length || !dots || !vivo || !ring || !orb || !pb) return;
  const n = cs.length;
  let cur = 0;
  dots.innerHTML = cs.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
  const botones = [...dots.children] as HTMLButtonElement[];
  botones.forEach((b, i) => {
    b.textContent = cs[i].dataset.n ?? '';
    b.addEventListener('click', () => ir(i));
  });
  const pinta = () => {
    const R = Math.min(520, innerWidth * 0.42);
    cs.forEach((c, i) => {
      let d = (((i - cur) % n) + n) % n;
      if (d > n / 2) d -= n;
      const t = d * ((2 * Math.PI) / n);
      const x = Math.sin(t) * R;
      const z = (Math.cos(t) - 1) * R * 1.1;
      c.style.transform = `translateX(-50%) translateX(${x.toFixed(0)}px) translateZ(${z.toFixed(0)}px) rotateY(${-d * 28}deg)`;
      c.style.opacity = d === 0 ? '1' : '0.55';
      c.style.filter = d === 0 ? 'none' : 'saturate(.6)';
      c.style.zIndex = String(10 - Math.abs(d));
      c.classList.toggle('act', d === 0);
      c.setAttribute('aria-hidden', String(d !== 0));
      c.querySelectorAll('a').forEach((a) => (a.tabIndex = d === 0 ? 0 : -1));
    });
    botones.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    vivo.textContent = `${cur + 1} de ${n}: ${cs[cur].dataset.n}`;
  };
  const ir = (i: number) => {
    cur = ((i % n) + n) % n;
    pinta();
  };
  document.getElementById('prev')?.addEventListener('click', () => ir(cur - 1));
  document.getElementById('next')?.addEventListener('click', () => ir(cur + 1));
  cs.forEach((c, i) => c.addEventListener('click', () => i !== cur && ir(i)));
  ring.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') ir(cur - 1);
    if (e.key === 'ArrowRight') ir(cur + 1);
  });
  let x0: number | null = null;
  orb.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  orb.addEventListener('pointerup', (e) => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 40) ir(cur + (e.clientX < x0 ? 1 : -1));
    x0 = null;
  });
  addEventListener('resize', pinta);
  pinta();

  // giro automático: se detiene con el mouse encima, con foco, fuera de pantalla o con la pestaña oculta
  const sinMov = quieto();
  let encima = false;
  let visible = false;
  let pausado = sinMov;
  let ultimo = Date.now();
  if (sinMov) pb.hidden = true;
  const toque = () => (ultimo = Date.now());
  (['click', 'keydown', 'pointerdown'] as const).forEach((ev) => ring.addEventListener(ev, toque));
  ring.addEventListener('mouseenter', () => (encima = true));
  ring.addEventListener('mouseleave', () => (encima = false));
  ring.addEventListener('focusin', () => (encima = true));
  ring.addEventListener('focusout', () => (encima = false));
  new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0.4 }).observe(ring);
  pb.addEventListener('click', () => {
    pausado = !pausado;
    pb.setAttribute('aria-pressed', String(pausado));
    pb.textContent = pausado ? 'Reanudar giro' : 'Pausar giro';
  });
  setInterval(() => {
    if (pausado || encima || !visible || document.hidden) return;
    if (Date.now() - ultimo < 5000) return;
    ir(cur + 1);
    ultimo = Date.now();
  }, 500);
}
