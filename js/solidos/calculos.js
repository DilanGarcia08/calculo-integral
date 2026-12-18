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

export function marcasEje(min, max, cantidad = 5) {
  if (max <= min) {
    return [min];
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) ||
      !Number.isFinite(cantidad) || cantidad <= 0) {
    throw new RangeError("Los límites y la cantidad de marcas deben ser válidos.");
  }

  const pasoBruto = (max - min) / cantidad;
  const ordenMagnitud = Math.floor(Math.log10(pasoBruto));
  const fraccion = pasoBruto / 10 ** ordenMagnitud;
  let factorPaso;
  if (fraccion <= 1) {
    factorPaso = 1;
  } else if (fraccion <= 2) {
    factorPaso = 2;
  } else if (fraccion <= 5) {
    factorPaso = 5;
  } else {
    factorPaso = 10;
  }

  const pasoFinal = factorPaso * 10 ** ordenMagnitud;
  const primerMultiplo = Math.ceil(min / pasoFinal);
  const ultimoMultiplo = Math.floor(max / pasoFinal);
  const marcas = [];

  for (let multiplo = primerMultiplo; multiplo <= ultimoMultiplo; multiplo += 1) {
    const marca = Number((multiplo * pasoFinal).toFixed(10));
    marcas.push(Object.is(marca, -0) ? 0 : marca);
  }

  return marcas;
}

export function maximoPerfil(puntos) {
  if (!Array.isArray(puntos)) {
    throw new TypeError("El perfil debe ser un arreglo de puntos.");
  }
  if (puntos.length === 0) {
    return 0;
  }
  return puntos.reduce((maximo, punto) => Math.max(maximo, punto.y), -Infinity);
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

export function formatearMarca(valor) {
  const numeroRedondeado = Number(valor.toFixed(2));
  const redondeado = Object.is(numeroRedondeado, -0) ? 0 : numeroRedondeado;
  return new Intl.NumberFormat("es-CO", {
    maximumFractionDigits: 2,
    useGrouping: false
  }).format(redondeado);
}
