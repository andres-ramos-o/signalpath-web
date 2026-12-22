// Datos del negocio que se usan en todo el sitio.
export const WHATSAPP = '525518612602'; // 52 + 10 dígitos
export const WHATSAPP_VISIBLE = WHATSAPP.slice(2).replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
export const waLink = (msg = '') => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

export const NEGOCIO = {
  nombre: 'Signalpath',
  lema: 'De la idea a la solución',
  descripcion: 'Estudio de software en Ecatepec: sitios web, agendas en línea y aplicativos a medida.',
  telefono: '+52 55 1861 2602',
  ciudad: 'Ecatepec de Morelos',
  estado: 'Estado de México',
  zonas: ['Ecatepec', 'Coacalco', 'Tecámac', 'Nezahualcóyotl', 'Ciudad de México'],
};

/**
 * Indexación en buscadores. Apagada a propósito mientras el sitio vive en
 * github.io: se enciende (true) cuando tengamos dominio propio y hosting final.
 * Apagada pone noindex en todas las páginas y quita el sitemap de robots.txt.
 */
export const INDEXAR = false;

/**
 * Analítica sin cookies. Mientras `proveedor` sea null no se carga nada.
 * - umami: id = Website ID de Umami Cloud
 * - plausible: id = dominio registrado en Plausible
 * - cloudflare: id = token de Cloudflare Web Analytics (no cuenta eventos)
 */
export const ANALITICA: { proveedor: 'umami' | 'plausible' | 'cloudflare' | null; id: string } = {
  proveedor: null,
  id: '',
};
