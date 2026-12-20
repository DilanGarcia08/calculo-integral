import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import katex from "katex";
import { etapas, legado, resumen, videos } from "../js/datos/linea-tiempo.js";
import { matematicos } from "../js/datos/matematicos.js";
import { partirCursivas } from "../js/texto.js";

const raizProyecto = fileURLToPath(new URL("../", import.meta.url));

test("hay cinco etapas completas y en orden", () => {
  assert.equal(etapas.length, 5);
  etapas.forEach((etapa, indice) => {
    assert.equal(etapa.numero, indice + 1);
    for (const campo of ["titulo", "queSeTenia", "imagen", "alt", "pie"]) {
      assert.equal(typeof etapa[campo], "string");
      assert.ok(etapa[campo].trim().length > 0, `${campo} vacío en la etapa ${etapa.numero}`);
    }
    assert.ok(Array.isArray(etapa.protagonistas));
    assert.ok(etapa.protagonistas.length > 0);
    assert.equal(etapa.credito, "");
  });
});

test("las imágenes de las etapas existen y usan un formato admitido", () => {
  for (const etapa of etapas) {
    assert.match(etapa.imagen, /\.(jpg|jpeg|png|webp)$/i);
    assert.ok(existsSync(resolve(raizProyecto, etapa.imagen)), `falta ${etapa.imagen}`);
  }
});

test("no hay texto PENDIENTE en los datos publicados", () => {
  const datos = JSON.stringify({ etapas, resumen, legado, videos });
  assert.doesNotMatch(datos, /\bPENDIENTE\b/i);
});

test("los tres videos tienen direcciones HTTPS", () => {
  assert.equal(videos.length, 3);
  for (const video of videos) {
    assert.ok(video.titulo.trim());
    assert.ok(video.descripcion.trim());
    assert.match(video.url, /^https:\/\//);
  }
});

test("el resumen cronológico incluye las nueve fechas y las correcciones", () => {
  assert.ok(resumen.length >= 9);
  assert.equal(resumen[0].fecha, "c. 370 a.C.");
  assert.deepEqual(
    resumen.slice(-3).map(({ fecha, protagonista }) => [fecha, protagonista]),
    [["1821", "Cauchy"], ["1854", "Riemann"], ["1902", "Lebesgue"]]
  );
});

test("las fórmulas del contenido se renderizan con KaTeX", () => {
  const contenido = [etapas, resumen, legado];
  const delimitadorFormula = /\$\$([\s\S]*?)\$\$|\$([^$]+?)\$/g;
  const textos = [];
  function recolectarTextos(valor) {
    if (typeof valor === "string") {
      textos.push(valor);
    } else if (Array.isArray(valor)) {
      valor.forEach(recolectarTextos);
    } else if (valor && typeof valor === "object") {
      Object.values(valor).forEach(recolectarTextos);
    }
  }
  recolectarTextos(contenido);
  let cantidad = 0;

  for (const texto of textos) {
    for (const formula of texto.matchAll(delimitadorFormula)) {
      const expresion = (formula[1] ?? formula[2]).trim();
      assert.doesNotThrow(
        () => katex.renderToString(expresion, { throwOnError: true }),
        `fórmula inválida: ${expresion}`
      );
      cantidad += 1;
    }
  }
  assert.ok(cantidad > 0);
});

test("hay once matemáticos en orden y con todos sus campos de texto", () => {
  assert.equal(matematicos.length, 11);
  assert.equal(matematicos[0].id, "eudoxo");
  assert.equal(matematicos.at(-1).id, "lebesgue");
  assert.equal(new Set(matematicos.map(({ id }) => id)).size, matematicos.length);

  const camposTexto = [
    "id",
    "nombre",
    "fechas",
    "imagen",
    "alt",
    "posicion",
    "biografia",
    "aporte"
  ];
  for (const matematico of matematicos) {
    for (const campo of camposTexto) {
      assert.equal(typeof matematico[campo], "string");
      assert.ok(matematico[campo].trim().length > 0, `${campo} vacío en ${matematico.id}`);
    }
    assert.equal(matematico.credito, "");
  }
});

test("cada retrato existe, es JPG y tiene dimensiones positivas", () => {
  for (const matematico of matematicos) {
    assert.match(matematico.imagen, /\.jpg$/i);
    assert.ok(existsSync(resolve(raizProyecto, matematico.imagen)), `falta ${matematico.imagen}`);
    assert.ok(Number.isInteger(matematico.ancho) && matematico.ancho > 0);
    assert.ok(Number.isInteger(matematico.alto) && matematico.alto > 0);
  }
});

test("los datos de matemáticos no contienen PENDIENTE y conservan correcciones", () => {
  assert.doesNotMatch(JSON.stringify(matematicos), /\bPENDIENTE\b/i);
  assert.match(matematicos[0].biografia, /estudió en la Academia de Platón/);
  assert.match(matematicos.find(({ id }) => id === "leibniz").aporte, /Jacob Bernoulli/);
});

test("las fórmulas de biografías y aportes se renderizan con KaTeX", () => {
  const delimitadorFormula = /\$([^$]+)\$/g;
  for (const matematico of matematicos) {
    for (const campo of ["biografia", "aporte"]) {
      for (const formula of matematico[campo].matchAll(delimitadorFormula)) {
        assert.doesNotThrow(
          () => katex.renderToString(formula[1], { throwOnError: true }),
          `fórmula inválida en ${matematico.id}: ${formula[1]}`
        );
      }
    }
  }
});

test("partirCursivas separa texto normal, cursiva y asteriscos sin pareja", () => {
  assert.deepEqual(partirCursivas("de sus *Elementos* y más"), [
    { texto: "de sus ", cursiva: false },
    { texto: "Elementos", cursiva: true },
    { texto: " y más", cursiva: false }
  ]);
  assert.deepEqual(partirCursivas("a * b"), [
    { texto: "a * b", cursiva: false }
  ]);
});

test("los once matemáticos tienen enlaces válidos a Wikipedia", () => {
  assert.equal(matematicos.length, 11);
  for (const matematico of matematicos) {
    assert.equal(typeof matematico.enlace, "string");
    assert.ok(matematico.enlace.trim().length > 0, `enlace vacío en ${matematico.id}`);
    assert.match(
      matematico.enlace,
      /^https:\/\/es\.wikipedia\.org\/wiki\/\S+$/,
      `enlace inválido en ${matematico.id}`
    );
  }
});

test("los enlaces de los once matemáticos son distintos", () => {
  assert.equal(new Set(matematicos.map(({ enlace }) => enlace)).size, 11);
});
