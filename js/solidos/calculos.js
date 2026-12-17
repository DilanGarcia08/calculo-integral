import { RANGO_CAMPO, numeroTex, solidos } from "./definiciones.js";

export { numeroTex };

function obtenerSolido(id) {
  const solido = solidos[id];
  if (!solido) {
    throw new RangeError(`Sólido desconocido: ${id}`);
  }
  return solido;
}

function exigirMedidasValidas(id, m) {
  const resultado = validarMedidas(id, m);
  if (!resultado.valido) {
    const detalle = Object.entries(resultado.errores)
      .map(([idMedida, mensaje]) => `${idMedida}: ${mensaje}`)
      .join("; ");
    throw new RangeError(`Medidas inválidas: ${detalle}`);
  }
}

export function volumenSolido(id, m) {
  const solido = obtenerSolido(id);
  exigirMedidasValidas(id, m);
  return solido.volumen(m);
}

export function areaTotalSolido(id, m) {
  const solido = obtenerSolido(id);
  exigirMedidasValidas(id, m);
  return solido.areaTotal(m);
}

export function areaSeccion(id, x, m) {
  const solido = obtenerSolido(id);
  exigirMedidasValidas(id, m);
  if (!Number.isFinite(x)) {
    throw new TypeError("La posición x debe ser un número finito.");
  }
  return solido.seccion(x, m);
}

export function limitesSolido(id, m) {
  const solido = obtenerSolido(id);
  exigirMedidasValidas(id, m);
  return solido.limites(m);
}

export function puntosPerfil(id, m, n = 100) {
  const solido = obtenerSolido(id);
  exigirMedidasValidas(id, m);
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError("La cantidad de intervalos debe ser un entero positivo.");
  }

  const [inferior, superior] = solido.limites(m);
  const ancho = (superior - inferior) / n;
  return Array.from({ length: n + 1 }, (_valor, indice) => {
    const x = indice === n ? superior : inferior + ancho * indice;
    return { x, y: solido.seccion(x, m) };
  });
}

export function parsearNumero(texto) {
  if (typeof texto !== "string") {
    return Number.isFinite(texto) ? texto : Number.NaN;
  }

  const normalizado = texto.replace(/\s/g, "");
  const formatoNumero = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/;
  if (!formatoNumero.test(normalizado)) {
    return Number.NaN;
  }

  const valor = Number(normalizado.replace(",", "."));
  return Number.isFinite(valor) ? valor : Number.NaN;
}

export function validarMedidas(id, m) {
  const solido = obtenerSolido(id);
  const errores = {};
  const valores = m && typeof m === "object" ? m : {};

  for (const medida of solido.medidas) {
    const valor = valores[medida.id];
    if (typeof valor !== "number" || !Number.isFinite(valor)) {
      errores[medida.id] = "Escribe un número";
    } else if (valor < RANGO_CAMPO.min) {
      errores[medida.id] = "Debe ser mayor o igual que 0,1";
    } else if (valor > RANGO_CAMPO.max) {
      errores[medida.id] = "Debe ser menor o igual que 100";
    }
  }

  return { valido: Object.keys(errores).length === 0, errores };
}

export function formatearNumero(valor, decimales = 2) {
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales
  }).format(valor);
}
