/** Línea de ruta lateral que se dibuja con el scroll, y barra amarilla en pantallas menores. */
export function iniciarRuta(): void {
  const rs = document.getElementById('rs') as SVGSVGElement | null;
  const rh = document.getElementById('rh') as SVGPathElement | null;
  const ruta = document.querySelector<HTMLElement>('.ruta');
  const barra = document.querySelector<HTMLElement>('.progreso');
  if (!rs || !rh || !ruta || !barra) return;
  let pend = false;
  let largo = 0;
  const traza = () => {
    const H = rs.clientHeight || 0;
    if (!H) return;
    const y = (f: number) => (H * f).toFixed(1);
    const d = `M15 0 C27 ${y(0.1)},3 ${y(0.23)},15 ${y(0.33)} S27 ${y(0.56)},15 ${y(0.66)} S3 ${y(0.9)},15 ${H}`;
    rs.setAttribute('viewBox', `0 0 30 ${H}`);
    for (const p of rs.querySelectorAll('path')) p.setAttribute('d', d);
    largo = rh.getTotalLength();
    rh.style.strokeDasharray = `${largo} ${largo}`;
  };
  const avance = () => {
    pend = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    if (largo) rh.style.strokeDashoffset = (largo * (1 - p)).toFixed(1);
    barra.style.transform = `scaleX(${p.toFixed(4)})`;
    ruta.classList.toggle('meta', p > 0.985);
  };
  addEventListener(
    'scroll',
    () => {
      if (!pend) {
        pend = true;
        requestAnimationFrame(avance);
      }
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    traza();
    avance();
  });
  traza();
  avance();
}
