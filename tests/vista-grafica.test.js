import test from "node:test";
import assert from "node:assert/strict";
import {
  acercarEn,
  desplazar,
  limitarVista,
  vistaInicial
} from "../js/solidos/vista-grafica.js";

const limites = [0, 5];
const maximoY = 12.566;
const base = vistaInicial(limites, maximoY);

test("vistaInicial contiene el perfil y deja margen alrededor", () => {
  assert.deepEqual(base, {
    xMin: -1.25,
    xMax: 6.25,
    yMin: -1.50792,
    yMax: 15.0792
  });
  assert.ok(base.xMin < limites[0]);
  assert.ok(base.xMax > limites[1]);
  assert.ok(base.yMin < 0);
  assert.ok(base.yMax > maximoY);
  assert.deepEqual(vistaInicial(limites, 0), {
    xMin: -1.25,
    xMax: 6.25,
    yMin: -0.12,
    yMax: 1.2
  });
});

test("acercarEn conserva la posición relativa del ancla y reduce el ancho", () => {
  const ancla = { x: 1.75, y: 8 };
  const acercada = acercarEn(base, 0.5, ancla.x, ancla.y);
  const relativoXAntes = (ancla.x - base.xMin) / (base.xMax - base.xMin);
  const relativoXDespues =
    (ancla.x - acercada.xMin) / (acercada.xMax - acercada.xMin);
  const relativoYAntes = (base.yMax - ancla.y) / (base.yMax - base.yMin);
  const relativoYDespues =
    (acercada.yMax - ancla.y) / (acercada.yMax - acercada.yMin);

  assert.equal(acercada.xMax - acercada.xMin, (base.xMax - base.xMin) / 2);
  assert.ok(Math.abs(relativoXAntes - relativoXDespues) < 1e-12);
  assert.ok(Math.abs(relativoYAntes - relativoYDespues) < 1e-12);
});

test("desplazar mueve la vista sin cambiar su ancho ni su alto", () => {
  const desplazada = desplazar(base, 2.5, -3);
  assert.equal(desplazada.xMin, base.xMin + 2.5);
  assert.equal(desplazada.xMax, base.xMax + 2.5);
  assert.equal(desplazada.yMin, base.yMin - 3);
  assert.equal(desplazada.yMax, base.yMax - 3);
  assert.equal(desplazada.xMax - desplazada.xMin, base.xMax - base.xMin);
  assert.equal(desplazada.yMax - desplazada.yMin, base.yMax - base.yMin);
});

test("limitarVista aplica el ancho mínimo y máximo y conserva el perfil visible", () => {
  const demasiadoEstrecha = limitarVista({
    xMin: 2.5 - 1e-6,
    xMax: 2.5 + 1e-6,
    yMin: 6 - 1e-6,
    yMax: 6 + 1e-6
  }, base, limites, maximoY);
  const demasiadoAmplia = limitarVista({
    xMin: -1000,
    xMax: 1000,
    yMin: -1000,
    yMax: 1000
  }, base, limites, maximoY);

  assert.ok(Math.abs(
    (demasiadoEstrecha.xMax - demasiadoEstrecha.xMin) -
    0.05 * (base.xMax - base.xMin)
  ) < 1e-12);
  assert.ok(Math.abs(
    (demasiadoEstrecha.yMax - demasiadoEstrecha.yMin) -
    0.05 * (base.yMax - base.yMin)
  ) < 1e-12);
  assert.ok(Math.abs(
    (demasiadoAmplia.xMax - demasiadoAmplia.xMin) -
    20 * (base.xMax - base.xMin)
  ) < 1e-10);
  assert.ok(Math.abs(
    (demasiadoAmplia.yMax - demasiadoAmplia.yMin) -
    20 * (base.yMax - base.yMin)
  ) < 1e-10);

  const desplazada = limitarVista(
    desplazar(base, 100, -100),
    base,
    limites,
    maximoY
  );
  assert.ok(desplazada.xMax >= limites[0]);
  assert.ok(desplazada.xMin <= limites[1]);
  assert.ok(desplazada.yMax >= 0);
  assert.ok(desplazada.yMin <= maximoY);
  const perfilNulo = limitarVista({ ...base, yMin: 5, yMax: 8 }, base, limites, 0);
  assert.ok(perfilNulo.yMin <= 0);
  assert.ok(perfilNulo.yMax >= 0);
});

test("las funciones devuelven objetos nuevos y no mutan las entradas", () => {
  const vista = Object.freeze({ ...base });
  const baseCongelada = Object.freeze({ ...base });
  const limitesCongelados = Object.freeze([...limites]);

  for (const resultado of [
    vistaInicial(limitesCongelados, maximoY),
    acercarEn(vista, 0.8, 2, 4),
    desplazar(vista, 1, -2),
    limitarVista(vista, baseCongelada, limitesCongelados, maximoY)
  ]) {
    assert.notEqual(resultado, vista);
    assert.deepEqual(vista, base);
    assert.deepEqual(limitesCongelados, limites);
  }
});
