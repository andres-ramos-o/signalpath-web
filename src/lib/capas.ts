/** Grosor de cada capa (arriba, en medio, base). */
export const GROSORES = [26, 12, 34];

/** Dibuja las 3 capas isométricas de la portada de Aplicaciones (se genera al compilar). */
export function capasIso(): string {
  const N = '#0A1A38';
  const W = 3;
  // cara superior: rombo centrado en x=280
  const T = [280, 20];
  const R = [540, 170];
  const B = [280, 320];
  const L = [20, 170];
  const pt = (p: number[], dy: number) => `${p[0]},${p[1] + dy}`;
  const placa = (id: string, top: string, side: string, th: number, extra = '') => `
    <g id="${id}" class="p">
      <polygon points="${pt(L, 0)} ${pt(B, 0)} ${pt(B, th)} ${pt(L, th)}" fill="${side}" stroke="${N}" stroke-width="${W}" stroke-linejoin="round"/>
      <polygon points="${pt(B, 0)} ${pt(R, 0)} ${pt(R, th)} ${pt(B, th)}" fill="${side}" stroke="${N}" stroke-width="${W}" stroke-linejoin="round"/>
      <polygon points="${pt(T, 0)} ${pt(R, 0)} ${pt(B, 0)} ${pt(L, 0)}" fill="${top}" stroke="${N}" stroke-width="${W}" stroke-linejoin="round"/>
      ${extra}
    </g>`;
  const TH = GROSORES;
  // puntos amarillos en la cara derecha de la base
  const puntos = [0.72, 0.78, 0.84]
    .map((t) => {
      const x = B[0] + (R[0] - B[0]) * t;
      const y = B[1] + (R[1] - B[1]) * t + TH[2] * 0.55;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#FFC20D"/>`;
    })
    .join('');
  // S de la marca sobre la cara superior: cuadrado 200x200 proyectado al rombo
  const S =
    'M140.8 45.6 C140.8 18.4 59.2 11.6 59.2 52.4 C59.2 93.2 140.8 86.4 140.8 134 C140.8 181.6 59.2 174.8 59.2 147.6';
  const ese = `<g transform="matrix(1.3 .75 -1.3 .75 280 20)">
      <g transform="rotate(-90 100 100)">
        <path class="s-ruta" d="${S}" fill="none" stroke="${N}" stroke-width="22" stroke-linecap="round"/>
        <circle class="s-ini" cx="140.8" cy="45.6" r="14" fill="#fff" stroke="${N}" stroke-width="9"/>
        <circle class="s-nodo" cx="59.2" cy="147.6" r="24" fill="${N}"/>
      </g></g>`;
  return `<g id="todo">${placa('p3', N, N, TH[2], puntos)}${placa('p2', '#ADC7E9', '#ADC7E9', TH[1])}${placa('p1', '#fff', N, TH[0], ese)}</g>`;
}
