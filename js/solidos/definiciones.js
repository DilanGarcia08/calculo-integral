export const RANGO_CAMPO = { min: 0.1, max: 100 };
export const RANGO_DESLIZADOR = { min: 1, max: 10, paso: 0.5 };

export function numeroTex(valor) {
  const texto = new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 2,
    useGrouping: false
  }).format(valor);
  return texto.replace(",", "{,}");
}

export const solidos = {
  cubo: {
    nombre: "Cubo",
    medidas: [{ id: "a", etiqueta: "Lado", simbolo: "a" }],
    valoresIniciales: { a: 3 },
    limites: (m) => [0, m.a],
    seccion: (_x, m) => m.a ** 2,
    volumen: (m) => m.a ** 3,
    areaTotal: (m) => 6 * m.a ** 2,
    formulaVolumen: "V=a^3",
    formulaArea: "S=6a^2",
    reemplazoVolumen: (m) => `V=${numeroTex(m.a)}^3`,
    reemplazoArea: (m) => `S=6\\cdot ${numeroTex(m.a)}^2`
  },
  ortoedro: {
    nombre: "Ortoedro",
    medidas: [
      { id: "a", etiqueta: "Largo", simbolo: "a" },
      { id: "b", etiqueta: "Ancho", simbolo: "b" },
      { id: "h", etiqueta: "Alto", simbolo: "h" }
    ],
    valoresIniciales: { a: 2, b: 3, h: 4 },
    limites: (m) => [0, m.h],
    seccion: (_x, m) => m.a * m.b,
    volumen: (m) => m.a * m.b * m.h,
    areaTotal: (m) => 2 * (m.a * m.b + m.a * m.h + m.b * m.h),
    formulaVolumen: "V=abh",
    formulaArea: "S=2(ab+ah+bh)",
    reemplazoVolumen: (m) => `V=${numeroTex(m.a)}\\cdot ${numeroTex(m.b)}\\cdot ${numeroTex(m.h)}`,
    reemplazoArea: (m) => `S=2\\left(${numeroTex(m.a)}\\cdot ${numeroTex(m.b)}+${numeroTex(m.a)}\\cdot ${numeroTex(m.h)}+${numeroTex(m.b)}\\cdot ${numeroTex(m.h)}\\right)`
  },
  cilindro: {
    nombre: "Cilindro",
    medidas: [
      { id: "r", etiqueta: "Radio", simbolo: "r" },
      { id: "h", etiqueta: "Altura", simbolo: "h" }
    ],
    valoresIniciales: { r: 2, h: 5 },
    limites: (m) => [0, m.h],
    seccion: (_x, m) => Math.PI * m.r ** 2,
    volumen: (m) => Math.PI * m.r ** 2 * m.h,
    areaTotal: (m) => 2 * Math.PI * m.r * (m.r + m.h),
    formulaVolumen: "V=\\pi r^2h",
    formulaArea: "S=2\\pi r(r+h)",
    reemplazoVolumen: (m) => `V=\\pi\\cdot ${numeroTex(m.r)}^2\\cdot ${numeroTex(m.h)}`,
    reemplazoArea: (m) => `S=2\\pi\\cdot ${numeroTex(m.r)}\\,(${numeroTex(m.r)}+${numeroTex(m.h)})`
  },
  cono: {
    nombre: "Cono",
    medidas: [
      { id: "r", etiqueta: "Radio", simbolo: "r" },
      { id: "h", etiqueta: "Altura", simbolo: "h" }
    ],
    valoresIniciales: { r: 3, h: 4 },
    limites: (m) => [0, m.h],
    seccion: (x, m) => Math.PI * (m.r * x / m.h) ** 2,
    volumen: (m) => Math.PI * m.r ** 2 * m.h / 3,
    areaTotal: (m) => Math.PI * m.r * (m.r + Math.sqrt(m.r ** 2 + m.h ** 2)),
    formulaVolumen: "V=\\dfrac{\\pi r^2 h}{3}",
    formulaArea: "S=\\pi r(r+g)",
    reemplazoVolumen: (m) => `V=\\dfrac{\\pi\\cdot ${numeroTex(m.r)}^2\\cdot ${numeroTex(m.h)}}{3}`,
    reemplazoArea: (m) => {
      const generatriz = numeroTex(Math.sqrt(m.r ** 2 + m.h ** 2));
      return `S=\\pi\\cdot ${numeroTex(m.r)}\\,(${numeroTex(m.r)}+${generatriz})`;
    }
  },
  esfera: {
    nombre: "Esfera",
    medidas: [{ id: "r", etiqueta: "Radio", simbolo: "r" }],
    valoresIniciales: { r: 3 },
    limites: (m) => [-m.r, m.r],
    seccion: (x, m) => Math.PI * (m.r ** 2 - x ** 2),
    volumen: (m) => 4 * Math.PI * m.r ** 3 / 3,
    areaTotal: (m) => 4 * Math.PI * m.r ** 2,
    formulaVolumen: "V=\\dfrac{4\\pi r^3}{3}",
    formulaArea: "S=4\\pi r^2",
    reemplazoVolumen: (m) => `V=\\dfrac{4\\pi\\cdot ${numeroTex(m.r)}^3}{3}`,
    reemplazoArea: (m) => `S=4\\pi\\cdot ${numeroTex(m.r)}^2`
  },
  piramide: {
    nombre: "Pirámide cuadrangular",
    medidas: [
      { id: "a", etiqueta: "Lado de la base", simbolo: "a" },
      { id: "h", etiqueta: "Altura", simbolo: "h" }
    ],
    valoresIniciales: { a: 4, h: 3 },
    limites: (m) => [0, m.h],
    seccion: (x, m) => (m.a * x / m.h) ** 2,
    volumen: (m) => m.a ** 2 * m.h / 3,
    areaTotal: (m) => m.a ** 2 + 2 * m.a * Math.sqrt(m.h ** 2 + m.a ** 2 / 4),
    formulaVolumen: "V=\\dfrac{a^2 h}{3}",
    formulaArea: "S=a^2+2a\\ell",
    reemplazoVolumen: (m) => `V=\\dfrac{${numeroTex(m.a)}^2\\cdot ${numeroTex(m.h)}}{3}`,
    reemplazoArea: (m) => {
      const apotema = numeroTex(Math.sqrt(m.h ** 2 + m.a ** 2 / 4));
      return `S=${numeroTex(m.a)}^2+2\\cdot ${numeroTex(m.a)}\\cdot ${apotema}`;
    }
  }
};
