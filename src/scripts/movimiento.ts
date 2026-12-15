// true cuando la persona pidió reducir el movimiento en su sistema.
export const quieto = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Aparición suave de bloques al entrar en pantalla. */
export function iniciarAparicion(grupos: string[]): void {
  if (!('IntersectionObserver' in window)) return;
  // con "reducir movimiento" no se desliza nada: solo un fundido corto
  document.documentElement.classList.add(quieto() ? 'suave' : 'anim');
  const els: HTMLElement[] = [];
  for (const g of grupos)
    document.querySelectorAll<HTMLElement>(g).forEach((el, i) => {
      el.classList.add('rv');
      el.style.setProperty('--d', Math.min(i, 4) * 0.09 + 's');
      els.push(el);
    });
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
    },
    { rootMargin: '0px 0px -5% 0px', threshold: 0.05 },
  );
  els.forEach((el) => io.observe(el));
}
