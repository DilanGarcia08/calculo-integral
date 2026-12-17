# Plantilla de contenido – Línea de tiempo, legado y matemáticos

Para las compañeras que llenan las secciones 2 y 3. **Escriban con sus palabras, textos cortos, y lean todo lo que escriban:** quien lo expone tiene que poder explicarlo sin leer.

## Reglas para todos

1. **Cada dato con fuente.** Anota de dónde sacaste cada fecha y dato (libro, enciclopedia, sitio universitario). Evita copiar y pegar de una sola página.
2. **Si no estás segura, no lo escribas;** pon «PENDIENTE DE VERIFICAR» y se revisa en grupo. Los borradores hechos con ayuda de la IA también se verifican (las fechas y las atribuciones son lo que más se equivoca).
3. **Imágenes:** retratos de dominio público (Wikimedia Commons, por ejemplo). Guarda el archivo con un nombre simple (`newton.jpg`) y anota el autor, la licencia y el enlace.
4. **Largo:** resumen de 3 líneas y biografía de 5 o 6 líneas como máximo. Frases cortas.
5. **Confirmen con el enunciado** cuántas etapas y cuántos matemáticos se piden: yo no lo tengo a la vista.

## Línea de tiempo (sección 2)

### Etapas sugeridas (temas a investigar; las fechas las completan ustedes)

| # | Etapa | Tema a investigar |
|---|---|---|
| 1 | Antigüedad | Áreas y volúmenes en Egipto y Grecia; el método de exhaución |
| 2 | Siglo XVII | Los indivisibles, el cálculo de áreas y volúmenes, la invención del cálculo (Newton y Leibniz) y el teorema fundamental |
| 3 | Siglo XVIII | Desarrollo y aplicaciones del cálculo (Euler y otros) |
| 4 | Siglo XIX | Rigor del cálculo y la integral definida (Cauchy, Riemann) |
| 5 | Siglo XX en adelante | Nuevas formas de integrar (Lebesgue) y cálculo en computadores |

Ajusten las etapas a lo que pida el enunciado y a lo que dicte el curso.

### Ficha de cada etapa (una por etapa)

```
Etapa:                  (nombre)
Período:                (años; PENDIENTE DE VERIFICAR si no estás segura)
Resumen (3 líneas):
Personajes clave:
Aporte a la integral:
Ejemplo o ilustración:  (un caso concreto, de 1 o 2 líneas)
Imagen:                 (archivo)  Crédito: (autor, licencia, enlace)
Fuente:
```

### Legado (qué le dejó el cálculo integral al mundo)

Una tarjeta por área, con título, 2 o 3 líneas y **un ejemplo concreto**.

| Área | Idea para desarrollar |
|---|---|
| Física | Trabajo, movimiento, centro de masa |
| Ingeniería | Volúmenes, materiales, flujo de fluidos |
| Computación | Gráficos, simulación, integración numérica |
| Economía | Acumulación, excedente del consumidor |
| Biología y medicina | Modelos de crecimiento y dosis acumulada |

```
Área:
Qué aporta la integral (2 o 3 líneas):
Ejemplo concreto:
Fuente:
```

## Matemáticos destacados (sección 3)

### Lista sugerida (elijan los que pida el enunciado)

Eudoxo, Arquímedes, Cavalieri, Newton, Leibniz, Euler, Cauchy, Riemann, Lebesgue.
Prioricen a quienes se relacionan con áreas, volúmenes y la integral definida: es lo que conecta con la aplicación práctica.

### Ficha de cada matemático (una por persona)

```
Nombre:
Vida:                   (nacimiento – muerte; PENDIENTE DE VERIFICAR si no estás segura)
País:
Aporte principal:       (una frase)
Biografía (5 o 6 líneas):
Dato curioso:           (opcional)
Relación con la integral: (una frase)
Imagen:                 (archivo, p. ej. newton.jpg)
Crédito de la imagen:   (autor, licencia, enlace)
Fuente:
```

## Cómo se pasa a la página

Cuando las fichas estén listas, se convierten en datos para la página. Ejemplo del formato (lo hace Copilot con `docs/plantilla-contenido.md`):

```js
// js/datos/matematicos.js
export const matematicos = [
  {
    id: 'ejemplo',
    nombre: 'Nombre y apellido',
    vida: 'AAAA – AAAA',
    pais: 'País',
    aporte: 'Una frase.',
    biografia: 'Cinco o seis líneas.',
    relacion: 'Una frase.',
    imagen: 'img/matematicos/ejemplo.jpg',
    credito: 'Autor, licencia, enlace',
    fuente: 'Libro o sitio'
  }
];
```

```js
// js/datos/linea-tiempo.js
export const etapas = [
  { id: 'antiguedad', etapa: 'Antigüedad', periodo: '…', resumen: '…', personajes: ['…'], aporte: '…', ejemplo: '…', imagen: 'img/linea-tiempo/…', credito: '…', fuente: '…' }
];
export const legado = [
  { area: 'Física', aporte: '…', ejemplo: '…', fuente: '…' }
];
```

## Antes de pasar el contenido a la página

- [ ] Todas las fichas completas y sin «PENDIENTE DE VERIFICAR».
- [ ] Cada imagen con su crédito.
- [ ] Una segunda persona leyó los textos.
- [ ] Quien expone cada sección practicó explicarla sin leer.
