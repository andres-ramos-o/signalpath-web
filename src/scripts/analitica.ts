// Envía un evento a la herramienta de analítica que esté cargada (si hay alguna).
type Datos = Record<string, string>;
declare global {
  interface Window {
    umami?: { track: (nombre: string, datos?: Datos) => void };
    plausible?: (nombre: string, opciones?: { props?: Datos }) => void;
  }
}

export function evento(nombre: string, datos: Datos = {}): void {
  try {
    if (window.umami) window.umami.track(nombre, datos);
    else if (window.plausible) window.plausible(nombre, { props: datos });
  } catch {
    // la analítica nunca debe romper el sitio
  }
}
