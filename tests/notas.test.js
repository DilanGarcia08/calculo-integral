import test from "node:test";
import assert from "node:assert/strict";
import {
  calcularResultado,
  estadoFinal,
  notaCorte,
  notaFinal,
  validarCorte
} from "../js/notas/calculos.js";

const calificacionesEjemplo = [
  [
    { nombre: "Parcial", nota: "80", porcentaje: "50" },
    { nombre: "Taller", nota: "60", porcentaje: "50" }
  ],
  [{ nombre: "Corte", nota: "50", porcentaje: "100" }],
  [
    { nombre: "Parcial", nota: "90", porcentaje: "40" },
    { nombre: "Taller", nota: "70", porcentaje: "60" }
  ]
];

test("notaCorte pondera cada nota por su porcentaje", () => {
  assert.ok(Math.abs(notaCorte([
    { nota: 80, porcentaje: 50 },
    { nota: 60, porcentaje: 50 }
  ]) - 70) <= 1e-9);
  assert.ok(Math.abs(notaCorte([{ nota: 50, porcentaje: 100 }]) - 50) <= 1e-9);
  assert.ok(Math.abs(notaCorte([
    { nota: 90, porcentaje: 40 },
    { nota: 70, porcentaje: 60 }
  ]) - 78) <= 1e-9);
});

test("notaFinal aplica los pesos 30 %, 30 % y 40 %", () => {
  assert.ok(Math.abs(notaFinal(70, 50, 78) - 67.2) <= 1e-9);
  assert.equal(notaFinal(100, 100, 100), 100);
  assert.equal(notaFinal(0, 0, 0), 0);
});

test("estadoFinal compara con 60 luego de redondear a diez decimales", () => {
  assert.equal(estadoFinal(60), "Aprobado");
  assert.equal(estadoFinal(59.99), "Reprobado");
  assert.equal(estadoFinal(100), "Aprobado");
  assert.equal(estadoFinal(0), "Reprobado");
  assert.equal(estadoFinal(notaFinal(60, 60, 60)), "Aprobado");
  assert.equal(estadoFinal(59.99999999996), "Aprobado");
});

test("validarCorte acepta comas y porcentajes decimales que suman 100", () => {
  const conComa = validarCorte([
    { nombre: "A", nota: "80,5", porcentaje: "50" },
    { nombre: "B", nota: "60", porcentaje: "50" }
  ]);
  assert.equal(conComa.valido, true);
  assert.deepEqual(conComa.filas, [
    { nota: "", porcentaje: "" },
    { nota: "", porcentaje: "" }
  ]);
  assert.equal(conComa.errorSuma, "");
  assert.equal(conComa.suma, 100);

  const decimales = validarCorte([
    { nombre: "A", nota: "80", porcentaje: "33.33" },
    { nombre: "B", nota: "70", porcentaje: "33.33" },
    { nombre: "C", nota: "60", porcentaje: "33.34" }
  ]);
  assert.equal(decimales.valido, true);
});

test("validarCorte asocia los errores de nota al campo correcto", () => {
  const casos = [
    { nota: "101", mensaje: "La nota debe estar entre 0 y 100" },
    { nota: "-1", mensaje: "La nota debe estar entre 0 y 100" },
    { nota: "abc", mensaje: "Escribe un número" },
    { nota: "", mensaje: "Escribe un número" }
  ];

  for (const caso of casos) {
    const resultado = validarCorte([{ nombre: "A", nota: caso.nota, porcentaje: "100" }]);
    assert.equal(resultado.valido, false);
    assert.equal(resultado.filas[0].nota, caso.mensaje);
    assert.equal(resultado.filas[0].porcentaje, "");
  }
});

test("validarCorte asocia los errores de porcentaje al campo correcto", () => {
  const casos = [
    { porcentaje: "0", mensaje: "El porcentaje debe ser mayor que 0 y no pasar de 100" },
    { porcentaje: "-5", mensaje: "El porcentaje debe ser mayor que 0 y no pasar de 100" },
    { porcentaje: "x", mensaje: "Escribe un número" }
  ];

  for (const caso of casos) {
    const resultado = validarCorte([{ nombre: "A", nota: "80", porcentaje: caso.porcentaje }]);
    assert.equal(resultado.valido, false);
    assert.equal(resultado.filas[0].nota, "");
    assert.equal(resultado.filas[0].porcentaje, caso.mensaje);
  }
});

test("validarCorte informa sumas distintas de 100 y cortes vacíos", () => {
  const suma90 = validarCorte([
    { nombre: "A", nota: "80", porcentaje: "40" },
    { nombre: "B", nota: "70", porcentaje: "50" }
  ]);
  assert.equal(suma90.valido, false);
  assert.match(suma90.errorSuma, /90/);

  const suma110 = validarCorte([
    { nombre: "A", nota: "80", porcentaje: "50" },
    { nombre: "B", nota: "70", porcentaje: "60" }
  ]);
  assert.match(suma110.errorSuma, /110/);

  const vacio = validarCorte([]);
  assert.equal(vacio.valido, false);
  assert.equal(vacio.errorSuma, "Agrega al menos una calificación");
});

test("calcularResultado conserva las notas de cortes válidos y calcula el caso completo", () => {
  const resultado = calcularResultado(calificacionesEjemplo);
  assert.equal(resultado.completo, true);
  assert.deepEqual(resultado.cortes, [
    { valido: true, nota: 70 },
    { valido: true, nota: 50 },
    { valido: true, nota: 78 }
  ]);
  assert.ok(Math.abs(resultado.notaFinal - 67.2) <= 1e-9);
  assert.equal(resultado.estado, "Aprobado");

  const conCorteInvalido = calcularResultado([
    calificacionesEjemplo[0],
    [{ nombre: "Corte", nota: "101", porcentaje: "100" }],
    calificacionesEjemplo[2]
  ]);
  assert.equal(conCorteInvalido.completo, false);
  assert.equal(conCorteInvalido.notaFinal, null);
  assert.equal(conCorteInvalido.estado, null);
  assert.deepEqual(conCorteInvalido.cortes, [
    { valido: true, nota: 70 },
    { valido: false, nota: null },
    { valido: true, nota: 78 }
  ]);
});

test("calcularResultado reprueba tres cortes con nota 59", () => {
  const resultado = calcularResultado([
    [{ nombre: "Corte", nota: "59", porcentaje: "100" }],
    [{ nombre: "Corte", nota: "59", porcentaje: "100" }],
    [{ nombre: "Corte", nota: "59", porcentaje: "100" }]
  ]);
  assert.equal(resultado.completo, true);
  assert.equal(resultado.notaFinal, 59);
  assert.equal(resultado.estado, "Reprobado");
});
