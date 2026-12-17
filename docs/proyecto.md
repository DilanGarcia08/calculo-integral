# Proyecto final de Cálculo Integral – Alcance y plan de trabajo

**Entrega:** página web de Cálculo Integral. **Grupo:** 4 integrantes. **Sustentación:** 18 de diciembre (según el plan de trabajo; el proyecto vale el 25 % del tercer corte).
**Quién expone qué:** las tres primeras secciones las presentan las compañeras; la aplicación práctica la explica la persona que la construye.

> **Tiempo:** si la sustentación sigue siendo el 18 de diciembre, es una carrera de un día. Por eso las partes están marcadas como **Esencial** o **Extra**, y hay una ruta mínima en la sección 6.

## 1. Secciones del enunciado

| Sección de la página | Estado | Quién | Parte |
|---|---|---|---|
| Tabla de contenido | Obligatoria | Tú | 1 |
| Línea de tiempo y legado | Obligatoria | Compañera 1 (contenido) | 2 |
| Matemáticos destacados | Obligatoria | Compañera 2 (contenido) | 3 |
| Aplicación práctica: área y volumen de sólidos | Obligatoria, es el centro | Tú | 4A a 4D |
| Calculadora de notas | Opcional | Tú, si sobra tiempo | 8 |
| Video tutorial | Opcional | El grupo, fuera de la página | 9 |

**Confirma por escrito** con el profesor que la calculadora de notas y el video son opcionales: en el texto del enunciado que revisé no aparecen marcados así. Si fueran obligatorios, suben a Esencial.
Numeración visible en la página: secuencial según lo que exista. Los identificadores internos son fijos: `#contenido`, `#linea-tiempo`, `#matematicos`, `#aplicacion`, `#notas`, `#video`.

## 2. Decisiones del proyecto (confírmalas)

- **P-1. Una sola página** (`index.html`) con secciones ancladas y menú fijo.
- **P-2. Todo local.** Sin CDN: Three.js y KaTeX viven en `libs/`. La página funciona sin internet y se publica tal cual en GitHub Pages.
- **P-3. Idea central de la aplicación:** `V = ∫ A(x) dx`, con `A(x)` el área de la sección transversal a la altura `x`. Los seis sólidos usan la misma idea (ver `docs/solidos.md`).
- **P-4. Sin sumas de Riemann.** Otros compañeros del grupo ya hacen ese visualizador; aquí se trabaja el cálculo exacto con la integral definida y su antiderivada.
- **P-5. Las áreas totales van por fórmula,** no por integral. Se dice así en la sustentación.
- **P-6. El 3D es un extra.** Primero se hace la versión 2D completa (dibujo del sólido, gráfica de `A(x)` e integral). El visor 3D se agrega si queda tiempo.
- **P-7. Contenido histórico verificado.** Los borradores pueden salir con ayuda de la IA, pero el grupo revisa fechas y datos en una fuente (y la anota) antes de publicarlos. Lo que no esté verificado se marca «PENDIENTE DE VERIFICAR».
- **P-8. Imágenes.** Retratos de dominio público (por ejemplo Wikimedia Commons), descargados a `img/`, con crédito visible.
- **P-9. Calculadora de notas (extra).** Ponderaciones del plan de trabajo: cortes 1 y 2: parcial 50 %, ejercicios 25 %, quices 25 %; corte 3: parcial 45 %, ejercicios 15 %, quices 15 %, proyecto final 25 %; semestre: corte 1 × 30 % + corte 2 × 30 % + corte 3 × 40 %. **Por confirmar:** escala 0 a 5 y nota mínima 3,0.

## 3. Estructura del proyecto

```
calculo-integral/
├─ index.html
├─ css/estilos.css
├─ js/
│  ├─ main.js
│  ├─ solidos/ definiciones.js, calculos.js, ui.js, grafica.js, pasos.js, visor3d.js
│  └─ datos/   linea-tiempo.js, matematicos.js
├─ img/        logo.png, matematicos/, linea-tiempo/
├─ libs/       three/, katex/
├─ tests/      calculos.test.js
├─ docs/       proyecto.md, solidos.md, plantilla-contenido.md
├─ .github/    copilot-instructions.md
├─ package.json  (type: module, script test)
├─ .gitignore    (node_modules/)
└─ README.md
```
`node_modules/` no se sube a GitHub, pero `libs/` sí (la necesita GitHub Pages).

## 4. Partes de trabajo

| Parte | Qué se hace | Prioridad | Criterio de aceptación | Estimado |
|---|---|---|---|---|
| 0 | Carpeta, Git, librerías en `libs/`, instrucciones de Copilot | Esencial | `npm test` corre y Live Server abre una página vacía sin errores | 20 min |
| 1 | Diseño base, encabezado con logo, menú, tabla de contenido y esqueleto de las secciones | Esencial | Se ve bien en celular y escritorio; el índice lleva a cada sección | 45 min |
| 2 | Línea de tiempo y legado (contenido de la compañera 1) | Esencial | Todas las etapas con texto, imagen y crédito | 45 min |
| 3 | Matemáticos destacados (contenido de la compañera 2) | Esencial | Todas las tarjetas con foto, fechas, aporte y biografía | 45 min |
| 4A | Cálculos de los 6 sólidos (lógica y pruebas, sin pantalla) | Esencial | `npm test` pasa con los valores conocidos | 45 min |
| 4B | Interfaz: selector de sólido, medidas, volumen y área con fórmula | Esencial | Cambiar una medida actualiza el resultado al instante | 1 h |
| 4C | Plano cartesiano con `A(x)` y el área sombreada | Esencial | La gráfica cambia con las medidas de cada sólido | 45 min |
| 4D | Integral paso a paso con KaTeX | Esencial | Los seis sólidos tienen su planteamiento y resolución | 45 min |
| 5 | Pulido, accesibilidad, revisión en varios navegadores y publicación en GitHub Pages | Esencial | Enlace público funcionando | 45 min |
| 6 | Guion de sustentación (qué decir y qué mostrar) | Esencial | Una página por expositor, con tiempos | 30 min |
| 7 | Visor 3D con Three.js (los sólidos giran con el mouse) | Extra fuerte | Al menos cubo y cilindro con sus medidas | 1 a 2 h |
| 8 | Calculadora de notas | Extra | Cálculo correcto y con pruebas | 45 min |
| 9 | Sección de video | Extra | Video incrustado | 15 min |

## 5. Reparto sugerido

- **Tú:** partes 0, 1, 4A a 4D, 5 y 6 (y 7 si hay tiempo).
- **Compañera 1:** contenido de la línea de tiempo y el legado (`docs/plantilla-contenido.md`).
- **Compañera 2:** contenido de los matemáticos destacados (misma plantilla).
- **Compañera 3:** revisar textos y datos con las otras, conseguir las imágenes con su crédito, y ensayar la exposición de las tres primeras secciones.
- **Todas:** leer toda la página una vez. Quien expone una sección debe poder explicar cada dato sin leer.

## 6. Ruta mínima si el tiempo aprieta

1. Partes 0, 1 y 4A primero (lo que no se puede improvisar: base y fórmulas correctas).
2. En paralelo, las compañeras escriben los textos de las partes 2 y 3 en la plantilla.
3. Partes 4B, 4C y 4D en ese orden. Si solo da para una versión sin gráfica, entrega 4B + 4D y deja 4C para después.
4. Pasar el contenido de las compañeras a la página (partes 2 y 3).
5. Parte 5 (publicar) y Parte 6 (guion). Con esto el trabajo está completo.
6. Si todavía queda tiempo: visor 3D, calculadora de notas y video, en ese orden.

## 7. Riesgos

- **El 3D consume tiempo.** Por eso es la parte 7. Plan B: dibujos 2D de cada sólido con sus medidas, con la misma calculadora, gráfica e integral.
- **Datos históricos errados.** Se revisan en una fuente y se anotan (P-7).
- **Fórmulas mal copiadas.** Las pruebas de `docs/solidos.md` las verifican.
- **Sin internet en la sustentación.** Todo local, probado con el Wi-Fi apagado.
- **Un solo expositor técnico.** Dejar una persona de respaldo que sepa abrir la página y mostrar el enlace publicado.

## 8. Antes de sustentar

- [ ] La página abre con Live Server y con el enlace de GitHub Pages.
- [ ] `npm test` pasa.
- [ ] Probado con el Wi-Fi apagado.
- [ ] Probado en el computador de la sustentación o con uno parecido.
- [ ] Todas las imágenes tienen crédito y no queda ningún «PENDIENTE DE VERIFICAR».
- [ ] Cada integrante puede explicar su sección.
- [ ] Enunciado confirmado por escrito (secciones opcionales, formato, integrantes).
