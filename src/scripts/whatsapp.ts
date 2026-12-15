import { WHATSAPP_VISIBLE, waLink } from '../config';

/** Convierte cada .js-wa en enlace de WhatsApp con su mensaje (data-msg) y muestra el número en .js-num. */
export function iniciarWhatsApp(): void {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.js-wa')) {
    a.href = waLink(a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
  }
  for (const s of document.querySelectorAll('.js-num')) s.textContent = WHATSAPP_VISIBLE;
}
