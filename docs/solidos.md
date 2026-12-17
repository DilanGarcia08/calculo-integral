# Aplicación práctica: área y volumen de cuerpos sólidos

## 1. Idea central

El volumen de cualquier sólido se plantea con una sola integral definida:

**V = ∫ A(x) dx**, donde `A(x)` es el área de la sección transversal a la altura `x`.

Cada sólido solo necesita su función `A(x)` y sus límites. El área total (superficie) se calcula con su fórmula, no con integral. No se usan sumas de Riemann (P-4).

## 2. Sólidos y fórmulas

`π` = Math.PI. Las medidas están en cm (resultados en cm² y cm³).

| Sólido | Medidas | A(x) | Límites | Volumen V | Área total S |
|---|---|---|---|---|---|
| Cubo | a | a² | 0 a a | a³ | 6a² |
| Ortoedro | a (largo), b (ancho), h (alto) | a·b | 0 a h | a·b·h | 2(ab + ah + bh) |
| Cilindro | r, h | πr² | 0 a h | πr²h | 2πr(r + h) |
| Cono | r, h | π(rx/h)² | 0 a h | πr²h/3 | πr(r + g), con g = √(r² + h²) |
| Esfera | r | π(r² − x²) | −r a r | 4πr³/3 | 4πr² |
| Pirámide cuadrangular | a (lado de la base), h | (ax/h)² | 0 a h | a²h/3 | a² + 2a·l, con l = √(h² + a²/4) |

Notas: `g` es la generatriz del cono y `l` la apotema de la pirámide. En el cono y la pirámide, `x` se mide desde el vértice. En la esfera, desde el centro.

## 3. Valores de prueba (deben pasar en `tests/calculos.test.js`)

| Sólido | Medidas | V | S |
|---|---|---|---|
| Cubo | a = 3 | 27 | 54 |
| Ortoedro | a = 2, b = 3, h = 4 | 24 | 52 |
| Cilindro | r = 2, h = 5 | 20π ≈ 62,83 | 28π ≈ 87,96 |
| Cono | r = 3, h = 4 (g = 5) | 12π ≈ 37,70 | 24π ≈ 75,40 |
| Esfera | r = 3 | 36π ≈ 113,10 | 36π ≈ 113,10 |
| Pirámide | a = 4, h = 3 (l = √13) | 16 | ≈ 44,84 |

Prueba adicional (solo en las pruebas, no en la interfaz): para cada sólido, una integración numérica de `A(x)` (regla de Simpson con muchos pasos) debe coincidir con la fórmula de `V` con una tolerancia de 1e-6.

## 4. Integral paso a paso (texto para KaTeX)

Cada sólido muestra seis pasos: **1.** Planteamiento. **2.** Sección transversal `A(x)` con su justificación. **3.** Sustitución en la integral. **4.** Antiderivada. **5.** Evaluación de los límites. **6.** Resultado.

**Cilindro** (A constante)
1. `V=\int_0^{h} A(x)\,dx`
2. `A(x)=\pi r^2` (todas las secciones son círculos del mismo radio)
3. `V=\int_0^{h}\pi r^2\,dx`
4. `V=\left[\pi r^2 x\right]_0^{h}`
5. `V=\pi r^2 h-\pi r^2\cdot 0`
6. `V=\pi r^2 h`

**Cono** (semejanza de triángulos: el radio a la altura x es rx/h)
2. `A(x)=\pi\left(\dfrac{r x}{h}\right)^2=\dfrac{\pi r^2}{h^2}x^2`
3. `V=\int_0^{h}\dfrac{\pi r^2}{h^2}x^2\,dx`
4. `V=\dfrac{\pi r^2}{h^2}\left[\dfrac{x^3}{3}\right]_0^{h}`
5. `V=\dfrac{\pi r^2}{h^2}\cdot\dfrac{h^3}{3}`
6. `V=\dfrac{\pi r^2 h}{3}`

**Esfera** (Pitágoras: el radio de la sección a la distancia x del centro es √(r² − x²))
2. `A(x)=\pi\left(r^2-x^2\right)`
3. `V=\int_{-r}^{r}\pi\left(r^2-x^2\right)dx`
4. `V=\pi\left[r^2x-\dfrac{x^3}{3}\right]_{-r}^{r}`
5. `V=\pi\left[\left(r^3-\dfrac{r^3}{3}\right)-\left(-r^3+\dfrac{r^3}{3}\right)\right]`
6. `V=\dfrac{4\pi r^3}{3}`

**Pirámide cuadrangular** (el lado de la sección a la altura x es ax/h)
2. `A(x)=\left(\dfrac{a x}{h}\right)^2=\dfrac{a^2}{h^2}x^2`
3. `V=\int_0^{h}\dfrac{a^2}{h^2}x^2\,dx`
4. `V=\dfrac{a^2}{h^2}\left[\dfrac{x^3}{3}\right]_0^{h}`
5. `V=\dfrac{a^2}{h^2}\cdot\dfrac{h^3}{3}`
6. `V=\dfrac{a^2 h}{3}`

**Cubo y ortoedro** (A constante, igual al cilindro con A = a·b; el cubo es el caso a = b = h)
2. `A(x)=a\,b`
3. `V=\int_0^{h}a\,b\,dx`
4. `V=\left[a\,b\,x\right]_0^{h}`
5. `V=a\,b\,h-a\,b\cdot 0`
6. `V=a\,b\,h`

Después de los seis pasos se muestra el resultado numérico con las medidas del usuario (`V ≈ 37,70 cm³`) y una nota: «El área total se obtiene con la fórmula S = …, no con integral».

## 5. Cómo se ve y qué hace la aplicación

**Entrada**
- Selector de sólido (seis botones con nombre).
- Un campo numérico y un deslizador por medida, sincronizados. Rango de los deslizadores: de 1 a 10 con paso 0,5. El campo acepta de 0,1 a 100, con coma o punto. Un valor inválido (vacío, cero, negativo o texto) muestra un mensaje junto al campo y no calcula.

**Resultados (siempre visibles)**
- Volumen: fórmula, reemplazo de los números y resultado con 2 decimales y unidad (cm³).
- Área total: fórmula, reemplazo de los números y resultado (cm²).
- Los resultados se actualizan al instante al cambiar una medida.

**Tres vistas** (pestañas accesibles con teclado)
1. **Sólido.** En la versión 2D, un dibujo del sólido con sus medidas rotuladas (h, r, a…). En la versión 3D (parte 7), el sólido en Three.js que se gira con el mouse, con las medidas actualizándose en vivo.
2. **Perfil A(x).** Plano cartesiano con la curva `A(x)` en el intervalo del sólido, ejes con números, el área bajo la curva sombreada y la etiqueta «V = área bajo la curva». Texto de apoyo: «El volumen es el área bajo la curva de las secciones».
3. **Integral.** Los seis pasos de la sección 4, con las medidas del usuario sustituidas en el paso final.

**Extra barato (solo si sobra tiempo):** un deslizador «corte» que marca un punto x sobre la curva y muestra `A(x)` para ese valor.

## 6. Qué dice la aplicación en la sustentación

- «El volumen es la integral del área de las secciones: V = ∫ A(x) dx.»
- «Cada sólido solo cambia su A(x): constante en cilindro y prismas, una parábola en cono y pirámide, y π(r² − x²) en la esfera.»
- «El área total la calculamos con su fórmula, porque la integral que vimos es para volumen.»
- «Verificamos las fórmulas con valores conocidos, como el cono r = 3, h = 4, que da 12π.»

## 7. Accesibilidad y calidad

- Etiquetas visibles en todos los campos; errores anunciados con `role="alert"`.
- La gráfica tiene un texto alternativo que describe la curva y el área; los pasos de la integral son texto real (no imagen).
- Contraste AA, foco visible, funciona solo con teclado.
- Las pruebas cubren los cálculos; la interfaz se revisa a mano con la lista de la parte 5.
