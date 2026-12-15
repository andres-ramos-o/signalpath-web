/** Marca en el menú la sección que se está viendo (aria-current). */
export function iniciarSeccionActual(): void {
  const enlaces = [...document.querySelectorAll<HTMLAnchorElement>('header nav a[href^="#"]')];
  const pares = enlaces
    .map((a) => ({ a, s: document.getElementById(a.hash.slice(1)) }))
    .filter((p): p is { a: HTMLAnchorElement; s: HTMLElement } => !!p.s);
  if (!pares.length) return;
  const marca = () => {
    const linea = innerHeight * 0.35; // la sección que cruza este punto es la actual
    let actual: HTMLAnchorElement | null = null;
    for (const { a, s } of pares) {
      const r = s.getBoundingClientRect();
      if (r.top <= linea && r.bottom > linea) actual = a;
    }
    for (const { a } of pares) {
      if (a === actual) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  let pend = false;
  addEventListener(
    'scroll',
    () => {
      if (pend) return;
      pend = true;
      requestAnimationFrame(() => {
        pend = false;
        marca();
      });
    },
    { passive: true },
  );
  addEventListener('resize', marca);
  marca();
}
