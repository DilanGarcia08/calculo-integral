import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import { solidos } from "../js/solidos/definiciones.js";
import {
  areaTotalSolido,
  formatearMarca,
  formatearNumero,
  marcasEje,
  maximoPerfil,
  numeroTex,
  parsearNumero,
  puntosPerfil,
  validarMedidas,
  volumenSolido
} from "../js/solidos/calculos.js";

const valoresConocidos = [
  { id: "cubo", medidas: { a: 3 }, volumen: 27, area: 54 },
  { id: "ortoedro", medidas: { a: 2, b: 3, h: 4 }, volumen: 24, area: 52 },
  { id: "cilindro", medidas: { r: 2, h: 5 }, volumen: 20 * Math.PI, area: 28 * Math.PI },
  { id: "cono", medidas: { r: 3, h: 4 }, volumen: 12 * Math.PI, area: 24 * Math.PI },
  { id: "esfera", medidas: { r: 3 }, volumen: 36 * Math.PI, area: 36 * Math.PI },
  { id: "piramide", medidas: { a: 4, h: 3 }, volumen: 16, area: 16 + 8 * Math.sqrt(13) }
];

const casosSimpson = [
  { id: "cubo", medidas: { a: 2.5 } },
  { id: "ortoedro", medidas: { a: 1.75, b: 2.25, h: 3.5 } },
  { id: "cilindro", medidas: { r: 1.5, h: 2.75 } },
  { id: "cono", medidas: { r: 2.4, h: 3.1 } },
  { id: "esfera", medidas: { r: 2.3 } },
  { id: "piramide", medidas: { a: 2.6, h: 4.2 } }
];

function integrarSimpson(funcion, inferior, superior, pasos) {
  const ancho = (superior - inferior) / pasos;
  let suma = funcion(inferior) + funcion(superior);

  for (let indice = 1; indice < pasos; indice += 1) {
    const peso = indice % 2 === 0 ? 2 : 4;
    suma += peso * funcion(inferior + indice * ancho);
  }

  return suma * ancho / 3;
}

for (const caso of valoresConocidos) {
  test(`fórmulas de volumen y área total: ${solidos[caso.id].nombre}`, () => {
    assert.ok(
      Math.abs(volumenSolido(caso.id, caso.medidas) - caso.volumen) <= 1e-9,
      `volumen incorrecto para ${caso.id}`
    );
    assert.ok(
      Math.abs(areaTotalSolido(caso.id, caso.medidas) - caso.area) <= 1e-9,
      `área total incorrecta para ${caso.id}`
    );
  });
}

for (const caso of casosSimpson) {
  test(`la integral de A(x) coincide con el volumen: ${solidos[caso.id].nombre}`, () => {
    const [inferior, superior] = solidos[caso.id].limites(caso.medidas);
    const volumenIntegrado = integrarSimpson(
      (x) => solidos[caso.id].seccion(x, caso.medidas),
      inferior,
      superior,
      2000
    );

    assert.ok(
      Math.abs(volumenIntegrado - solidos[caso.id].volumen(caso.medidas)) <= 1e-6,
      `la integral de A(x) no coincide para ${caso.id}`
    );
  });
}

test("puntosPerfil genera n + 1 puntos con los extremos y valores de sección esperados", () => {
  const perfilCilindro = puntosPerfil("cilindro", { r: 2, h: 5 }, 20);
  assert.equal(perfilCilindro.length, 21);

  const perfilCono = puntosPerfil("cono", { r: 3, h: 4 }, 10);
  assert.equal(perfilCono.length, 11);
  assert.deepEqual(perfilCono[0], { x: 0, y: 0 });
  assert.ok(Math.abs(perfilCono.at(-1).y - Math.PI * 3 ** 2) <= 1e-12);

  const perfilEsfera = puntosPerfil("esfera", { r: 3 }, 4);
  assert.equal(perfilEsfera.length, 5);
  assert.deepEqual(perfilEsfera[0], { x: -3, y: 0 });
  assert.deepEqual(perfilEsfera[2], { x: 0, y: Math.PI * 3 ** 2 });
  assert.deepEqual(perfilEsfera.at(-1), { x: 3, y: 0 });
});

test("parsearNumero acepta decimales con coma o punto y rechaza entradas inválidas", () => {
  assert.equal(parsearNumero("3,5"), 3.5);
  assert.equal(parsearNumero("3.5"), 3.5);
  assert.equal(parsearNumero(" 4 "), 4);
  assert.ok(Number.isNaN(parsearNumero("")));
  assert.ok(Number.isNaN(parsearNumero("abc")));
  assert.equal(parsearNumero("-2"), -2);
  assert.ok(Number.isNaN(parsearNumero("1,2,3")));
});

test("validarMedidas informa la medida y el rango que no se cumple", () => {
  assert.deepEqual(validarMedidas("cono", { r: 3, h: 4 }), {
    valido: true,
    errores: {}
  });

  const casos = [
    { valor: "", mensaje: "Escribe un número" },
    { valor: 0, mensaje: "Debe ser mayor o igual que 0,1" },
    { valor: -2, mensaje: "Debe ser mayor o igual que 0,1" },
    { valor: "abc", mensaje: "Escribe un número" },
    { valor: 101, mensaje: "Debe ser menor o igual que 100" },
    { valor: 0.05, mensaje: "Debe ser mayor o igual que 0,1" }
  ];

  for (const caso of casos) {
    const resultado = validarMedidas("cubo", { a: caso.valor });
    assert.equal(resultado.valido, false);
    assert.deepEqual(resultado.errores, { a: caso.mensaje });
  }
});

test("formatearNumero usa coma decimal y dos decimales por defecto", () => {
  assert.equal(formatearNumero(37.699), "37,70");
  assert.equal(formatearNumero(0.5), "0,50");
});

test("formatearMarca usa coma decimal sin ceros sobrantes", () => {
  assert.equal(formatearMarca(0), "0");
  assert.equal(formatearMarca(300), "300");
  assert.equal(formatearMarca(2.5), "2,5");
  assert.equal(formatearMarca(7.07), "7,07");
  assert.equal(formatearMarca(-3), "-3");
  assert.equal(formatearMarca(0.30000000000000004), "0,3");
});

test("cada sólido tiene una nota explicativa de su perfil", () => {
  for (const solido of Object.values(solidos)) {
    assert.ok(solido.notaPerfil.trim().length > 0, `${solido.nombre} no tiene notaPerfil`);
  }
});

test("marcasEje usa incrementos legibles y cubre los intervalos solicitados", () => {
  assert.deepEqual(marcasEje(0, 10, 5), [0, 2, 4, 6, 8, 10]);
  assert.deepEqual(marcasEje(0, 4, 4), [0, 1, 2, 3, 4]);
  assert.deepEqual(marcasEje(-3, 3, 6), [-3, -2, -1, 0, 1, 2, 3]);
  assert.deepEqual(marcasEje(0, 28.27, 5), [0, 10, 20]);
  assert.deepEqual(marcasEje(4, 4), [4]);
});

test("maximoPerfil obtiene máximos de cilindro y esfera y cero para perfil vacío", () => {
  const perfilCilindro = puntosPerfil("cilindro", { r: 2, h: 5 });
  const perfilEsfera = puntosPerfil("esfera", { r: 3 });
  assert.ok(Math.abs(maximoPerfil(perfilCilindro) - 4 * Math.PI) <= 1e-9);
  assert.ok(Math.abs(maximoPerfil(perfilEsfera) - 9 * Math.PI) <= 1e-9);
  assert.equal(maximoPerfil([]), 0);
});

test("formaPerfil clasifica las curvas de cada sólido", () => {
  assert.equal(solidos.cubo.formaPerfil, "constante");
  assert.equal(solidos.ortoedro.formaPerfil, "constante");
  assert.equal(solidos.cilindro.formaPerfil, "constante");
  assert.equal(solidos.cono.formaPerfil, "parabola-creciente");
  assert.equal(solidos.piramide.formaPerfil, "parabola-creciente");
  assert.equal(solidos.esfera.formaPerfil, "parabola-invertida");
});

test("numeroTex conserva hasta dos decimales y usa coma decimal de KaTeX", () => {
  assert.equal(numeroTex(3.5), "3{,}5");
  assert.equal(numeroTex(3), "3");
  assert.equal(numeroTex(2.25), "2{,}25");
});

for (const [id, solido] of Object.entries(solidos)) {
  test(`fórmulas sustituidas no vacías con las medidas: ${solido.nombre}`, () => {
    const reemplazoVolumen = solido.reemplazoVolumen(solido.valoresIniciales);
    const reemplazoArea = solido.reemplazoArea(solido.valoresIniciales);
    const formulas = `${reemplazoVolumen} ${reemplazoArea}`;

    assert.ok(reemplazoVolumen.trim().length > 0);
    assert.ok(reemplazoArea.trim().length > 0);
    for (const valor of Object.values(solido.valoresIniciales)) {
      assert.ok(formulas.includes(numeroTex(valor)));
    }
    if (id === "cono") {
      assert.ok(reemplazoArea.includes(numeroTex(5)));
    }
    if (id === "piramide") {
      assert.ok(reemplazoArea.includes(numeroTex(Math.sqrt(13))));
    }
  });
}

const titulosPasos = [
  "1. Planteamiento",
  "2. Sección transversal A(x)",
  "3. Sustitución en la integral",
  "4. Antiderivada",
  "5. Evaluación de los límites",
  "6. Resultado"
];

for (const [id, solido] of Object.entries(solidos)) {
  test(`seis pasos simbólicos completos: ${solido.nombre}`, () => {
    assert.equal(solido.pasos.length, 6);
    assert.deepEqual(solido.pasos.map((paso) => paso.titulo), titulosPasos);
    for (const paso of solido.pasos) {
      assert.ok(paso.texto.trim().length > 0);
      assert.ok(paso.tex.trim().length > 0);
    }

    const texPlanteamiento = solido.pasos[0].tex;
    if (id === "esfera") {
      assert.ok(texPlanteamiento.includes("-r"));
      assert.ok(texPlanteamiento.includes("r"));
    } else if (id === "cubo") {
      assert.ok(texPlanteamiento.includes("a"));
    } else {
      assert.ok(texPlanteamiento.includes("h"));
    }
    assert.ok(solido.pasos[5].tex.includes("V="));
  });

  test(`fórmulas KaTeX válidas en los pasos: ${solido.nombre}`, () => {
    for (const paso of solido.pasos) {
      assert.doesNotThrow(() => katex.renderToString(paso.tex, { throwOnError: true }));
    }
  });
}
