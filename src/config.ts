// Datos del negocio que se usan en todo el sitio.
export const WHATSAPP = '525518612602'; // 52 + 10 dígitos
export const WHATSAPP_VISIBLE = WHATSAPP.slice(2).replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
export const waLink = (msg = '') => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
