# Instrucciones para Copilot – Página de Cálculo Integral

## Proyecto
Página web educativa de Cálculo Integral (proyecto final, Universidad del Pacífico). Contiene: tabla de contenido, línea de tiempo y legado, matemáticos destacados y una aplicación práctica de área y volumen de cuerpos sólidos. Sección obligatoria adicional: calculadora de nota final (escala 0 a 100, 3 cortes con calificaciones y porcentajes, nota_final = c1*0.30 + c2*0.30 + c3*0.40, Aprobado si nota_final >= 60). Sección opcional: video tutorial.
Es un proyecto académico: simple, claro y que funcione sin internet. Los detalles están en `docs/proyecto.md` (alcance y partes), `docs/solidos.md` (la aplicación) y `docs/plantilla-contenido.md` (contenido de las secciones históricas).

## Stack
- HTML, CSS y JavaScript con módulos ES. Sin frameworks, sin base de datos, sin login y sin Node en tiempo de ejecución.
- Three.js (3D) y KaTeX (fórmulas) copiados en `libs/`. Nunca desde un CDN. No agregues otra librería sin avisarme.
- Node solo para las pruebas (`node:test`) y para copiar las librerías.
- La página se abre con Live Server (http://127.0.0.1:5500), no con doble clic: los módulos ES no funcionan desde `file://`.

## Estructura
```
index.html
css/estilos.css
js/main.js                  arranque, menú, índice
js/solidos/definiciones.js  datos de cada sólido: parámetros, rangos, fórmulas, A(x), pasos de la integral
js/solidos/calculos.js      funciones puras (sin DOM): volumen, área total, A(x), valores del plano
js/solidos/ui.js            selector de sólido, medidas, resultados
js/solidos/grafica.js       plano cartesiano de A(x) con el área sombreada
js/solidos/pasos.js         integral paso a paso con KaTeX
js/solidos/visor3d.js       Three.js (parte extra)
js/datos/linea-tiempo.js    contenido de la línea de tiempo y el legado
js/datos/matematicos.js     contenido de los matemáticos
img/                        logo e imágenes (con crédito)
libs/three, libs/katex      librerías locales
tests/calculos.test.js
docs/  .github/
```

## Reglas
- Responde y comenta en español. Nombra archivos y carpetas como arriba.
- Haz solo la parte que te pida, una a la vez, y espera la siguiente instrucción. No inventes funcionalidades.
- **Una sola idea de cálculo:** el volumen de todo sólido es `V = ∫ A(x) dx`, donde `A(x)` es el área de la sección transversal. No implementes sumas de Riemann, rebanadas aproximadas ni cálculo de error de aproximación (otra parte del grupo lo hace).
- Las áreas totales se calculan con su fórmula, no con integral. Dilo así en la interfaz.
- Las fórmulas viven solo en `definiciones.js` y `calculos.js`, como funciones puras. La interfaz nunca calcula por su cuenta.
- Verifica las fórmulas con las pruebas de `docs/solidos.md` (por ejemplo, cono r=3, h=4 → V = 12π ≈ 37,70).
- **Contenido histórico** (fechas, biografías, citas, datos): no lo inventes. Usa solo lo que esté en `js/datos/*.js` o en `docs/plantilla-contenido.md`. Si falta un dato, escribe «PENDIENTE DE VERIFICAR» visible en la página.
- Imágenes: solo las que existan en `img/`, con texto alternativo y crédito visible.
- Los números se muestran con coma decimal (es-CO) y los campos aceptan coma o punto.
- Valida las medidas (positivas, dentro del rango). Con un dato inválido muestra un mensaje claro junto al campo y no calcules.
- Código simple y legible, con nombres claros.

## Diseño
- Colores como variables CSS: primario `#1F4E8C`, azul marino `#1B2A5E`, amarillo `#FDC82F`, verde `#2E8B57`, alerta `#B26A00`, error `#B3261E`, fondo `#F5F7FA`, texto `#1B1F24`, bordes `#D0D7DE`. Texto sobre amarillo siempre en `#1B1F24`.
- Tipografía Inter si está en `fonts/`; si no, la del sistema (`system-ui`). Nada de Google Fonts.
- Logo de la universidad en `img/logo.png` dentro de un componente de encabezado fácil de cambiar.
- Responsive (celular, tableta y escritorio), contraste WCAG 2.1 AA, etiquetas visibles en los campos, foco visible, `lang="es"` y respeto de `prefers-reduced-motion`.
- Pestañas e interactivos accesibles con teclado (roles y `aria-*` correctos).
