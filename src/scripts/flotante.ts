/** El botón flotante de WhatsApp aparece cuando termina la portada. */
export function iniciarFlotante(): void {
  const fl = document.querySelector<HTMLElement>('.flota');
  if (!fl) return;
  const hero = document.querySelector<HTMLElement>('.hero');
  const v = () => {
    // con GSAP la portada fijada vive dentro de un .pin-spacer; se mide su final
    const caja = hero?.closest<HTMLElement>('.pin-spacer') ?? hero?.closest<HTMLElement>('.pin') ?? hero;
    const fin = caja ? caja.getBoundingClientRect().bottom : innerHeight;
    fl.classList.toggle('oculta', fin > innerHeight * 0.35);
  };
  addEventListener('scroll', v, { passive: true });
  addEventListener('resize', v);
  v();
}
