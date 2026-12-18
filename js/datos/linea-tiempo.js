export const etapas = [
  {
    numero: 1,
    titulo: "Antigüedad griega (siglos V a.C. a III a.C.)",
    queSeTenia: "Surge el problema de calcular áreas y volúmenes de figuras curvas. Se empleaba el método de exhauración, que aproxima una figura curva con polígonos conocidos cada vez más precisos. Euclides lo recoge en el libro XII de sus *Elementos* y posteriormente se logran resultados exactos como el área de un segmento de parábola.",
    protagonistas: ["Eudoxo de Cnido", "Euclides", "Arquímedes de Siracusa"],
    imagen: "img/linea-tiempo/etapa1-exhauracion.jpg",
    alt: "Infografía del método de exhauración: un círculo con polígonos inscritos de 6, 12 y 24 lados que se acercan cada vez más a la circunferencia.",
    pie: "Método de exhauración: el área del círculo se aproxima con polígonos inscritos.",
    credito: ""
  },
  {
    numero: 2,
    titulo: "Siglos XVI y XVII, antecedentes inmediatos",
    queSeTenia: "Se desarrollan técnicas previas clave que preparan el terreno para el cálculo: los indivisibles para comparar áreas y volúmenes, métodos para tangentes y áreas bajo curvas, la aritmética del infinito y un resultado geométrico equivalente al teorema fundamental del cálculo.",
    protagonistas: ["Bonaventura Cavalieri", "Pierre de Fermat", "John Wallis", "Isaac Barrow"],
    imagen: "img/linea-tiempo/etapa2-indivisibles.jpg",
    alt: "Infografía del método de los indivisibles de Cavalieri: dos figuras con secciones de igual área a la misma altura tienen igual área o igual volumen, en el plano y en el espacio.",
    pie: "Principio de Cavalieri: figuras con secciones de igual área a la misma altura tienen igual área o volumen.",
    credito: ""
  },
  {
    numero: 3,
    titulo: "Nacimiento del cálculo (1665 a 1686)",
    queSeTenia: String.raw`Se formula de manera independiente que hallar tangentes y calcular áreas son procesos inversos (Teorema Fundamental del Cálculo). Además, se introduce la notación moderna con el símbolo $\int$ (una «S» alargada, de *summa*) y $dx$, que sigue usándose en la actualidad.`,
    protagonistas: ["Isaac Newton", "Gottfried Wilhelm Leibniz"],
    imagen: "img/linea-tiempo/etapa3-notacion.jpg",
    alt: "Infografía del nacimiento del cálculo: el enfoque de Newton con tangente y movimiento, el teorema fundamental que une derivada e integral, y el enfoque de Leibniz con la notación ∫ y dx.",
    pie: "Notación y publicaciones fundacionales del cálculo en el siglo XVII.",
    credito: ""
  },
  {
    numero: 4,
    titulo: "Siglo XVIII, expansión",
    queSeTenia: "El cálculo se sistematiza y se extiende ampliamente hacia la mecánica, la astronomía y las ecuaciones diferenciales, ampliando el repertorio de técnicas de integración y aplicaciones físicas.",
    protagonistas: ["Leonhard Euler", "Joseph-Louis Lagrange", "familia Bernoulli"],
    imagen: "img/linea-tiempo/etapa4-expansion.jpg",
    alt: "Infografía del siglo XVIII: aplicaciones del cálculo de Euler, Lagrange y los Bernoulli a las funciones, la mecánica y la astronomía, y el inicio del rigor matemático.",
    pie: "Expansión analítica y aplicación del cálculo a problemas de física y curvas.",
    credito: ""
  },
  {
    numero: 5,
    titulo: "Siglos XIX y XX, rigor e integral moderna",
    queSeTenia: "En el siglo XIX Cauchy define la integral como un límite de sumas y Riemann (1854) la generaliza: es la integral que se estudia hoy en los cursos básicos. Hacia 1902 Lebesgue formula una definición basada en la teoría de la medida, que permite integrar funciones mucho más generales que las que abarca la integral clásica.",
    protagonistas: ["Augustin-Louis Cauchy", "Bernhard Riemann", "Henri Lebesgue"],
    imagen: "img/linea-tiempo/etapa5-lebesgue.jpg",
    alt: "Infografía de la integral moderna: la integral de Riemann divide el eje x en rectángulos y la de Lebesgue divide el eje y; incluye el cálculo numérico por computador.",
    pie: "Integral de Riemann (partición del eje x) frente a la integral de Lebesgue (partición del eje y).",
    credito: ""
  }
];

export const resumen = [
  { fecha: "c. 370 a.C.", hito: "Método de exhauración", protagonista: "Eudoxo de Cnido" },
  { fecha: "250 a.C.", hito: "Cuadratura de la parábola y perfeccionamiento de la exhauración", protagonista: "Arquímedes" },
  { fecha: "1635", hito: "Método de los indivisibles", protagonista: "Cavalieri" },
  { fecha: "1665 a 1666", hito: "Fundamentos del cálculo", protagonista: "Newton" },
  { fecha: "1673 a 1686", hito: String.raw`Notación $\int$ y $dx$, publicación del cálculo`, protagonista: "Leibniz" },
  { fecha: "Siglo XVIII", hito: "Expansión y aplicaciones", protagonista: "Euler, Lagrange, Bernoulli" },
  { fecha: "1821", hito: "Definición rigurosa de límite y de la integral definida como límite de sumas", protagonista: "Cauchy" },
  { fecha: "1854", hito: "Integral de Riemann", protagonista: "Riemann" },
  { fecha: "1902", hito: "Integral de Lebesgue", protagonista: "Lebesgue" }
];

export const legado = [
  {
    area: "Física",
    texto: String.raw`La posición se obtiene integrando la velocidad. Por ejemplo, si $v(t) = 3t^2\text{ m/s}$, el desplazamiento entre $t = 0\text{ s}$ y $t = 2\text{ s}$ es:

$$
\int_{0}^{2} 3t^2\,dt = \left[t^3\right]_{0}^{2} = 8\text{ m}
$$`
  },
  {
    area: "Geometría",
    texto: String.raw`Cálculo exacto de áreas y volúmenes. Por ejemplo, el área bajo la curva $y = x^2$ entre $x = 0$ y $x = 3$ es:

$$
\int_{0}^{3} x^2\,dx = \left[\frac{x^3}{3}\right]_{0}^{3} = 9\text{ u}^2
$$`
  },
  {
    area: "Ingeniería",
    texto: "Determinación de trabajo mecánico, centros de masa, flujo de fluidos y análisis de señales eléctricas."
  },
  {
    area: "Economía y estadística",
    texto: "Cálculo de probabilidades como el área bajo una curva de densidad y determinación del excedente del consumidor."
  }
];

export const videos = [
  {
    titulo: "3Blue1Brown — «The essence of calculus», cap. 1",
    descripcion: "Introduce la intuición de derivadas e integrales a partir del área del círculo.",
    url: "https://www.youtube.com/watch?v=WUvTyaaNkzM"
  },
  {
    titulo: "3Blue1Brown — «Integration and the fundamental theorem of calculus», cap. 8",
    descripcion: "Explica la intuición de la integral y por qué es el proceso inverso de la derivada.",
    url: "https://youtu.be/rfG8ce4nNh0"
  },
  {
    titulo: "Serie completa «Essence of calculus» (12 lecciones)",
    descripcion: "Serie completa «Essence of calculus» (12 lecciones)",
    url: "https://3blue1brown.com/topics/calculus"
  }
];
