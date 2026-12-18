# Proyecto final de Cálculo Integral – Alcance y plan de trabajo

**Entrega:** página web de Cálculo Integral. **Grupo:** 4 integrantes. **Sustentación:** 18 de diciembre (según el plan de trabajo; el proyecto vale el 25 % del tercer corte).
**Quién expone qué:** las tres primeras secciones las presentan las compañeras; la aplicación práctica la explica la persona que la construye.

> **Actualización (17 de diciembre):** el profesor pidió una sección de **calculadora de nota final** (cortes, porcentajes, estado Aprobado/Reprobado). Pasa de «opcional» a **obligatoria**. Sus reglas están en P-9 y en la Parte 8. Lo que decía antes P-9 (escala 0 a 5, nota mínima 3,0, parcial/ejercicios/quices) ya no se usa.

> **Tiempo:** si la sustentación sigue siendo el 18 de diciembre, es una carrera de un día. Por eso las partes están marcadas como **Esencial** o **Extra**, y hay una ruta mínima en la sección 6.

## 1. Secciones del enunciado

| Sección de la página | Estado | Quién | Parte |
|---|---|---|---|
| Tabla de contenido | Obligatoria | Tú | 1 |
| Línea de tiempo y legado | Obligatoria | Compañera 1 (contenido) | 2 |
| Matemáticos destacados | Obligatoria | Compañera 2 (contenido) | 3 |
| Aplicación práctica: área y volumen de sólidos | Obligatoria, es el centro | Tú | 4A a 4D |
| Calculadora de nota final | **Obligatoria (pedida por el profesor)** | Tú | 8 |
| Video tutorial | Opcional | El grupo, fuera de la página | 9 |

**Confirma por escrito** con el profesor que el video es opcional: en el texto del enunciado que revisé no aparece marcado así. Si fuera obligatorio, sube a Esencial.
Numeración visible en la página: secuencial según lo que exista (con la calculadora, la numeración llega hasta 5). Los identificadores internos son fijos: `#contenido`, `#linea-tiempo`, `#matematicos`, `#aplicacion`, `#notas`, `#video`.

## 2. Decisiones del proyecto (confírmalas)

- **P-1. Una sola página** (`index.html`) con secciones ancladas y menú fijo.
- **P-2. Todo local.** Sin CDN: Three.js y KaTeX viven en `libs/`. La página funciona sin internet y se publica tal cual en GitHub Pages.
- **P-3. Idea central de la aplicación:** `V = ∫ A(x) dx`, con `A(x)` el área de la sección transversal a la altura `x`. Los seis sólidos usan la misma idea (ver `docs/solidos.md`).
- **P-4. Sin sumas de Riemann.** Otros compañeros del grupo ya hacen ese visualizador; aquí se trabaja el cálculo exacto con la integral definida y su antiderivada.
- **P-5. Las áreas totales van por fórmula,** no por integral. Se dice así en la sustentación.
- **P-6. El 3D es un extra.** Primero se hace la versión 2D completa (dibujo del sólido, gráfica de `A(x)` e integral). El visor 3D se agrega si queda tiempo.
- **P-7. Contenido histórico verificado.** Los borradores pueden salir con ayuda de la IA, pero el grupo revisa fechas y datos en una fuente (y la anota) antes de publicarlos. Lo que no esté verificado se marca «PENDIENTE DE VERIFICAR».
- **P-8. Imágenes.** Retratos de dominio público (por ejemplo Wikimedia Commons), descargados a `img/`, con crédito visible.
- **P-9. Calculadora de nota final (obligatoria, pedida por el profesor).** Sección `#notas`.
  - **Entradas:** tres cortes (Corte 1, Corte 2, Corte 3). Cada corte tiene una o más calificaciones, y cada calificación lleva un nombre (opcional), una nota y un porcentaje.
  - **Nota de cada corte:** suma de `nota × porcentaje / 100` de sus calificaciones. Los porcentajes de un corte deben sumar 100 %.
  - **Nota final:** `nota_final = (corte_1 * 0.30) + (corte_2 * 0.30) + (corte_3 * 0.40)`.
  - **Estado:** «Aprobado» si `nota_final >= 60`; «Reprobado» si `nota_final < 60`.
  - **Escala:** de 0 a 100.
  - **Validaciones:** cada nota entre 0 y 100; cada porcentaje mayor que 0 y como máximo 100; los porcentajes de cada corte suman 100 % (tolerancia de 0,000001 por los decimales); al menos una calificación por corte; valores que no sean números se rechazan. Se acepta coma o punto decimal.
  - **Supuesto actual (confírmalo):** la nota final solo se muestra cuando los tres cortes son válidos. Cada corte muestra su nota en cuanto es válido.
  - **Comparación con 60:** se usa el valor calculado (redondeado a 10 decimales para evitar errores de coma flotante), no el valor mostrado con 2 decimales.
  - Esta decisión reemplaza las ponderaciones anteriores (parcial, ejercicios, quices, escala 0 a 5, mínimo 3,0), que ya no se usan.

## 3. Estructura del proyecto

```
calculo-integral/
├─ index.html
├─ css/estilos.css
├─ js/
│  ├─ main.js
│  ├─ solidos/ definiciones.js, calculos.js, ui.js, grafica.js, pasos.js, visor3d.js
│  ├─ notas/   calculos.js, ui.js
│  └─ datos/   linea-tiempo.js, matematicos.js
├─ img/        logo.png, matematicos/, linea-tiempo/
├─ libs/       three/, katex/
├─ tests/      calculos.test.js, contenido.test.js, notas.test.js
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
| 8 | Calculadora de nota final: 3 cortes, calificaciones con porcentaje, nota final y estado (P-9) | **Esencial** | Ejemplo de control: Corte 1 = 70 (80 al 50 % y 60 al 50 %), Corte 2 = 50, Corte 3 = 78 (90 al 40 % y 70 al 60 %) → nota final 67,20 y «Aprobado». Con 60, 60 y 60 → 60,00 «Aprobado». Con 59 en los tres cortes → «Reprobado». Rechaza notas fuera de 0 a 100 y cortes que no suman 100 % | 1 h |
| 5 | Pulido, accesibilidad, revisión en varios navegadores y publicación en GitHub Pages | Esencial | Enlace público funcionando | 45 min |
| 6 | Guion de sustentación (qué decir y qué mostrar) | Esencial | Una página por expositor, con tiempos | 30 min |
| 7 | Visor 3D con Three.js (los sólidos giran con el mouse) | Extra fuerte | Al menos cubo y cilindro con sus medidas | 1 a 2 h |
| 9 | Sección de video | Extra | Video incrustado | 15 min |

## 5. Reparto sugerido

- **Tú:** partes 0, 1, 4A a 4D, 5, 6 y 8 (y 7 si hay tiempo).
- **Compañera 1:** contenido de la línea de tiempo y el legado (`docs/plantilla-contenido.md`).
- **Compañera 2:** contenido de los matemáticos destacados (misma plantilla).
- **Compañera 3:** revisar textos y datos con las otras, conseguir las imágenes con su crédito, y ensayar la exposición de las tres primeras secciones. Puede además probar la calculadora de notas con casos propios.
- **Todas:** leer toda la página una vez. Quien expone una sección debe poder explicar cada dato sin leer.

## 6. Ruta mínima si el tiempo aprieta

1. Partes 0, 1 y 4A primero (lo que no se puede improvisar: base y fórmulas correctas).
2. En paralelo, las compañeras escriben los textos de las partes 2 y 3 en la plantilla.
3. Partes 4B, 4C y 4D en ese orden. Si solo da para una versión sin gráfica, entrega 4B + 4D y deja 4C para después.
4. Pasar el contenido de las compañeras a la página (partes 2 y 3).
5. **Parte 8 (calculadora de nota final):** es requisito del profesor, así que va antes de publicar.
6. Parte 5 (publicar) y Parte 6 (guion). Con esto el trabajo está completo.
7. Si todavía queda tiempo: visor 3D y video, en ese orden.

## 7. Riesgos

- **El 3D consume tiempo.** Por eso es la parte 7. Plan B: dibujos 2D de cada sólido con sus medidas, con la misma calculadora, gráfica e integral.
- **Datos históricos errados.** Se revisan en una fuente y se anotan (P-7).
- **Fórmulas mal copiadas.** Las pruebas de `docs/solidos.md` las verifican.
- **Sin internet en la sustentación.** Todo local, probado con el Wi-Fi apagado.
- **Un solo expositor técnico.** Dejar una persona de respaldo que sepa abrir la página y mostrar el enlace publicado.
- **Errores de decimales en la calculadora de notas.** Sumas como 33,33 + 33,33 + 33,34 o una nota que da 59,99999999 en lugar de 60 pueden dar un estado equivocado. Se resuelve con tolerancia en la suma de porcentajes y redondeo a 10 decimales antes de comparar con 60, y las pruebas lo cubren.
- **Requisito del profesor mal entendido.** Confirmar por escrito que la escala es de 0 a 100, que se aprueba con 60 y que los pesos de los cortes son 30 %, 30 % y 40 %.

## 8. Antes de sustentar

- [ ] La página abre con Live Server y con el enlace de GitHub Pages.
- [ ] `npm test` pasa.
- [ ] Probado con el Wi-Fi apagado.
- [ ] Probado en el computador de la sustentación o con uno parecido.
- [ ] Todas las imágenes tienen crédito y no queda ningún «PENDIENTE DE VERIFICAR».
- [ ] La calculadora de nota final da 67,20 y «Aprobado» con el ejemplo de control de la Parte 8.
- [ ] Cada integrante puede explicar su sección.
- [ ] Enunciado confirmado por escrito (video opcional, formato, integrantes, escala de la calculadora).
