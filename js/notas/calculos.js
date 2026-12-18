import { formatearNumero, parsearNumero } from "../solidos/calculos.js";

export const PESOS_CORTE = [0.30, 0.30, 0.40];
export const NOTA_MIN = 0;
export const NOTA_MAX = 100;
export const NOTA_APROBACION = 60;
export const TOLERANCIA_SUMA = 1e-6;

export function validarCorte(calificaciones) {
  if (!Array.isArray(calificaciones)) {
    throw new TypeError("Las calificaciones del corte deben ser un arreglo.");
  }

  const filas = [];
  const porcentajes = [];
  let suma = 0;

  for (const calificacion of calificaciones) {
    const valores = calificacion && typeof calificacion === "object" ? calificacion : {};
    const nota = parsearNumero(valores.nota);
    const porcentaje = parsearNumero(valores.porcentaje);
    let errorNota = "";
    let errorPorcentaje = "";

    if (!Number.isFinite(nota)) {
      errorNota = "Escribe un número";
    } else if (nota < NOTA_MIN || nota > NOTA_MAX) {
      errorNota = "La nota debe estar entre 0 y 100";
    }

    if (!Number.isFinite(porcentaje)) {
      errorPorcentaje = "Escribe un número";
    } else if (porcentaje <= 0 || porcentaje > 100) {
      errorPorcentaje = "El porcentaje debe ser mayor que 0 y no pasar de 100";
    } else {
      suma += porcentaje;
    }

    if (Number.isFinite(porcentaje) &&
        (porcentaje <= 0 || porcentaje > 100)) {
      suma += porcentaje;
    }

    porcentajes.push(porcentaje);
    filas.push({ nota: errorNota, porcentaje: errorPorcentaje });
  }

  let errorSuma = "";
  if (calificaciones.length === 0) {
    errorSuma = "Agrega al menos una calificación";
  } else if (porcentajes.every(Number.isFinite) &&
      Math.abs(suma - 100) >= TOLERANCIA_SUMA) {
    errorSuma =
      `Los porcentajes del corte suman ${formatearNumero(suma)} %; deben sumar 100 %`;
  }

  const valido = filas.every((fila) => !fila.nota && !fila.porcentaje) && !errorSuma;
  return { valido, filas, errorSuma, suma };
}

export function notaCorte(calificaciones) {
  return calificaciones.reduce(
    (total, calificacion) => total + calificacion.nota * calificacion.porcentaje / 100,
    0
  );
}

export function notaFinal(corte1, corte2, corte3) {
  return corte1 * PESOS_CORTE[0] +
    corte2 * PESOS_CORTE[1] +
    corte3 * PESOS_CORTE[2];
}

export function estadoFinal(nota) {
  if (!Number.isFinite(nota)) {
    throw new TypeError("La nota final debe ser un número finito.");
  }
  const notaRedondeada = Number(nota.toFixed(10));
  return notaRedondeada >= NOTA_APROBACION ? "Aprobado" : "Reprobado";
}

export function calcularResultado(cortes) {
  if (!Array.isArray(cortes) || cortes.length !== PESOS_CORTE.length) {
    throw new TypeError("Se requieren exactamente tres cortes.");
  }

  const resultadosCortes = cortes.map((calificaciones) => {
    const validacion = validarCorte(calificaciones);
    const nota = validacion.valido
      ? notaCorte(calificaciones.map((calificacion) => ({
        nota: parsearNumero(calificacion.nota),
        porcentaje: parsearNumero(calificacion.porcentaje)
      })))
      : null;
    return { valido: validacion.valido, nota };
  });
  const completo = resultadosCortes.every((corte) => corte.valido);

  if (!completo) {
    return {
      cortes: resultadosCortes,
      completo: false,
      notaFinal: null,
      estado: null
    };
  }

  const resultadoFinal = notaFinal(
    resultadosCortes[0].nota,
    resultadosCortes[1].nota,
    resultadosCortes[2].nota
  );
  return {
    cortes: resultadosCortes,
    completo: true,
    notaFinal: resultadoFinal,
    estado: estadoFinal(resultadoFinal)
  };
}
