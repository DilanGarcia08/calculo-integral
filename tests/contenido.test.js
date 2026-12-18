import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import katex from "katex";
import { etapas, legado, resumen, videos } from "../js/datos/linea-tiempo.js";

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
