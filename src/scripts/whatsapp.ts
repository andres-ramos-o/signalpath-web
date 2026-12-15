import { WHATSAPP_VISIBLE, waLink } from '../config';
import { evento } from './analitica';

/**
 * Convierte cada .js-wa en enlace de WhatsApp con su mensaje (data-msg), muestra el número en .js-num
 * y registra cada clic como conversión ("WhatsApp") con la página y el botón de origen.
 */
export function iniciarWhatsApp(): void {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.js-wa')) {
    a.href = waLink(a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.addEventListener('click', () => {
      const origen = a.classList.contains('flota')
        ? 'flotante'
        : a.closest('header')
          ? 'encabezado'
          : (a.closest('section')?.id ?? 'otro');
      evento('WhatsApp', { pagina: location.pathname, origen, mensaje: a.dataset.msg ?? '' });
    });
  }
  for (const s of document.querySelectorAll('.js-num')) s.textContent = WHATSAPP_VISIBLE;
}
