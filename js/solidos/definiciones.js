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
    formaPerfil: "constante",
    notaPerfil: "Cada sección es un cuadrado de lado a: A(x) = a² no depende de x. Solo cambia si cambias a.",
    medidas: [{ id: "a", etiqueta: "Lado", simbolo: "a" }],
    valoresIniciales: { a: 3 },
    limites: (m) => [0, m.a],
    seccion: (_x, m) => m.a ** 2,
    volumen: (m) => m.a ** 3,
    areaTotal: (m) => 6 * m.a ** 2,
    formulaVolumen: "V=a^3",
    formulaArea: "S=6a^2",
    reemplazoVolumen: (m) => `V=${numeroTex(m.a)}^3`,
    reemplazoArea: (m) => `S=6\\cdot ${numeroTex(m.a)}^2`,
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = 0 a x = a.",
        tex: String.raw`V=\int_0^{a} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "Todas las secciones son cuadrados de lado a: el área no depende de x.",
        tex: String.raw`A(x)=a^2`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_0^{a}a^2\,dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "Como A es constante, su antiderivada es A·x.",
        tex: String.raw`V=\left[a^2 x\right]_0^{a}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=a^2\cdot a-a^2\cdot 0`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=a^3`
      }
    ]
  },
  ortoedro: {
    nombre: "Ortoedro",
    formaPerfil: "constante",
    notaPerfil: "Cada sección es un rectángulo de a por b: A(x) = a·b no depende de x. Solo cambia si cambias a o b; la altura h solo alarga el intervalo.",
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
    reemplazoArea: (m) => `S=2\\left(${numeroTex(m.a)}\\cdot ${numeroTex(m.b)}+${numeroTex(m.a)}\\cdot ${numeroTex(m.h)}+${numeroTex(m.b)}\\cdot ${numeroTex(m.h)}\\right)`,
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = 0 a x = h.",
        tex: String.raw`V=\int_0^{h} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "Todas las secciones son rectángulos de a por b: el área no depende de x.",
        tex: String.raw`A(x)=a\,b`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_0^{h}a\,b\,dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "Como A es constante, su antiderivada es A·x.",
        tex: String.raw`V=\left[a\,b\,x\right]_0^{h}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=a\,b\,h-a\,b\cdot 0`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=a\,b\,h`
      }
    ]
  },
  cilindro: {
    nombre: "Cilindro",
    formaPerfil: "constante",
    notaPerfil: "Cada sección es un círculo de radio r: A(x) = πr² no depende de x. Solo cambia si cambias r; la altura h solo alarga el intervalo.",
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
    reemplazoArea: (m) => `S=2\\pi\\cdot ${numeroTex(m.r)}\\,(${numeroTex(m.r)}+${numeroTex(m.h)})`,
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = 0 a x = h.",
        tex: String.raw`V=\int_0^{h} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "Todas las secciones son círculos del mismo radio r: el área no depende de x.",
        tex: String.raw`A(x)=\pi r^2`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_0^{h}\pi r^2\,dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "Como A es constante, su antiderivada es A·x.",
        tex: String.raw`V=\left[\pi r^2 x\right]_0^{h}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=\pi r^2 h-\pi r^2\cdot 0`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=\pi r^2 h`
      }
    ]
  },
  cono: {
    nombre: "Cono",
    formaPerfil: "parabola-creciente",
    notaPerfil: "A(x) = π(rx/h)² crece con x: vale 0 en el vértice y llega a πr² en la base.",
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
    },
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = 0 a x = h.",
        tex: String.raw`V=\int_0^{h} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "Por semejanza de triángulos, el radio de la sección a la altura x es rx/h (x se mide desde el vértice).",
        tex: String.raw`A(x)=\pi\left(\dfrac{r x}{h}\right)^2=\dfrac{\pi r^2}{h^2}x^2`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_0^{h}\dfrac{\pi r^2}{h^2}x^2\,dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "Se saca la constante y la antiderivada de x² es x³/3.",
        tex: String.raw`V=\dfrac{\pi r^2}{h^2}\left[\dfrac{x^3}{3}\right]_0^{h}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=\dfrac{\pi r^2}{h^2}\cdot\dfrac{h^3}{3}`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=\dfrac{\pi r^2 h}{3}`
      }
    ]
  },
  esfera: {
    nombre: "Esfera",
    formaPerfil: "parabola-invertida",
    notaPerfil: "A(x) = π(r² − x²): es máxima (πr²) en el centro y vale 0 en los extremos.",
    medidas: [{ id: "r", etiqueta: "Radio", simbolo: "r" }],
    valoresIniciales: { r: 3 },
    limites: (m) => [-m.r, m.r],
    seccion: (x, m) => Math.PI * (m.r ** 2 - x ** 2),
    volumen: (m) => 4 * Math.PI * m.r ** 3 / 3,
    areaTotal: (m) => 4 * Math.PI * m.r ** 2,
    formulaVolumen: "V=\\dfrac{4\\pi r^3}{3}",
    formulaArea: "S=4\\pi r^2",
    reemplazoVolumen: (m) => `V=\\dfrac{4\\pi\\cdot ${numeroTex(m.r)}^3}{3}`,
    reemplazoArea: (m) => `S=4\\pi\\cdot ${numeroTex(m.r)}^2`,
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = −r a x = r, con x medido desde el centro.",
        tex: String.raw`V=\int_{-r}^{r} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "Por Pitágoras, el radio de la sección a distancia x del centro es √(r² − x²).",
        tex: String.raw`A(x)=\pi\left(r^2-x^2\right)`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_{-r}^{r}\pi\left(r^2-x^2\right)dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "La antiderivada de r² − x² es r²x − x³/3.",
        tex: String.raw`V=\pi\left[r^2x-\dfrac{x^3}{3}\right]_{-r}^{r}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=\pi\left[\left(r^3-\dfrac{r^3}{3}\right)-\left(-r^3+\dfrac{r^3}{3}\right)\right]`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=\dfrac{4\pi r^3}{3}`
      }
    ]
  },
  piramide: {
    nombre: "Pirámide cuadrangular",
    formaPerfil: "parabola-creciente",
    notaPerfil: "A(x) = (ax/h)² crece con x: vale 0 en el vértice y llega a a² en la base.",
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
    },
    pasos: [
      {
        titulo: "1. Planteamiento",
        texto: "El volumen es la integral de las áreas de las secciones transversales a lo largo del eje x. Va de x = 0 a x = h.",
        tex: String.raw`V=\int_0^{h} A(x)\,dx`
      },
      {
        titulo: "2. Sección transversal A(x)",
        texto: "El lado de la sección a la altura x es ax/h (x se mide desde el vértice).",
        tex: String.raw`A(x)=\left(\dfrac{a x}{h}\right)^2=\dfrac{a^2}{h^2}x^2`
      },
      {
        titulo: "3. Sustitución en la integral",
        texto: "Se reemplaza A(x) dentro de la integral.",
        tex: String.raw`V=\int_0^{h}\dfrac{a^2}{h^2}x^2\,dx`
      },
      {
        titulo: "4. Antiderivada",
        texto: "Se saca la constante y la antiderivada de x² es x³/3.",
        tex: String.raw`V=\dfrac{a^2}{h^2}\left[\dfrac{x^3}{3}\right]_0^{h}`
      },
      {
        titulo: "5. Evaluación de los límites",
        texto: "Se evalúa la antiderivada en el límite superior y se resta su valor en el límite inferior (teorema fundamental del cálculo).",
        tex: String.raw`V=\dfrac{a^2}{h^2}\cdot\dfrac{h^3}{3}`
      },
      {
        titulo: "6. Resultado",
        texto: "El resultado coincide con la fórmula conocida del volumen.",
        tex: String.raw`V=\dfrac{a^2 h}{3}`
      }
    ]
  }
};
