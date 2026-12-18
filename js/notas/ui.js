import { formatearNumero } from "../solidos/calculos.js";
import { PESOS_CORTE, calcularResultado, validarCorte } from "./calculos.js";

const nombresCortes = ["Corte 1 (30 %)", "Corte 2 (30 %)", "Corte 3 (40 %)"];

function crearElemento(documento, etiqueta, clase, texto) {
  const elemento = documento.createElement(etiqueta);
  if (clase) {
    elemento.className = clase;
  }
  if (texto !== undefined) {
    elemento.textContent = texto;
  }
  return elemento;
}

function crearFila() {
  return {
    nombre: "",
    nota: "",
    porcentaje: "",
    tocado: { nota: false, porcentaje: false },
    elemento: null,
    campos: {},
    botonQuitar: null
  };
}

function formatearPorcentaje(valor) {
  return formatearNumero(valor, Number.isInteger(valor) ? 0 : 2);
}

function formatearTex(valor) {
  return formatearNumero(valor, 2).replace(",", "{,}");
}

export function iniciarNotas(raiz) {
  if (!raiz || typeof raiz.replaceChildren !== "function") {
    throw new TypeError("Se necesita el contenedor de la calculadora de notas.");
  }

  const documento = raiz.ownerDocument;
  const ventana = documento.defaultView;
  const filasPorCorte = [[], [], []];
  const siguientesNumeraciones = [1, 1, 1];
  const vistasCortes = [];
  let siguienteId = 0;
  const aplicacion = crearElemento(documento, "div", "contenido-calculadora-notas");

  function datosDeCorte(indice) {
    return filasPorCorte[indice].map((fila) => ({
      nombre: fila.nombre,
      nota: fila.nota,
      porcentaje: fila.porcentaje
    }));
  }

  function actualizarErrorCampo(campo, mensaje, tocado) {
    const mostrar = tocado && Boolean(mensaje);
    campo.error.textContent = mostrar ? mensaje : "";
    campo.error.hidden = !mostrar;
    if (mostrar) {
      campo.input.setAttribute("aria-invalid", "true");
      campo.input.setAttribute("aria-describedby", campo.error.id);
    } else {
      campo.input.removeAttribute("aria-invalid");
      campo.input.removeAttribute("aria-describedby");
    }
  }

  function crearCampo(corte, fila, clave, etiquetaTexto, tipo, conError) {
    const control = crearElemento(documento, "div", `control-nota control-nota-${clave}`);
    const id = `nota-${corte + 1}-${siguienteId}-${clave}`;
    const etiqueta = crearElemento(documento, "label", "etiqueta-nota", etiquetaTexto);
    etiqueta.htmlFor = id;
    const input = crearElemento(documento, "input", "entrada-nota");
    input.id = id;
    input.type = tipo;
    input.autocomplete = "off";
    if (clave !== "nombre") {
      input.inputMode = "decimal";
    }
    input.value = fila[clave];

    let error = null;
    if (conError) {
      error = crearElemento(documento, "span", "error-campo-nota");
      error.id = `${id}-error`;
      error.setAttribute("role", "alert");
      error.hidden = true;
    }

    input.addEventListener("input", () => {
      fila[clave] = input.value;
      if (clave !== "nombre") {
        fila.tocado[clave] = true;
      }
      actualizar();
    });
    if (conError) {
      input.addEventListener("blur", () => {
        fila.tocado[clave] = true;
        actualizar();
      });
    }

    control.append(etiqueta, input);
    if (error) {
      control.append(error);
    }
    fila.campos[clave] = { input, error };
    return control;
  }

  function actualizarEtiquetasQuitar(indiceCorte) {
    const filas = filasPorCorte[indiceCorte];
    filas.forEach((fila, indiceFila) => {
      fila.botonQuitar.setAttribute(
        "aria-label",
        `Quitar la calificación ${indiceFila + 1} del corte ${indiceCorte + 1}`
      );
      fila.botonQuitar.disabled = filas.length === 1;
    });
  }

  function quitarFila(indiceCorte, fila) {
    const filas = filasPorCorte[indiceCorte];
    const indiceFila = filas.indexOf(fila);
    if (indiceFila < 0 || filas.length <= 1) {
      return;
    }

    filas.splice(indiceFila, 1);
    fila.elemento.remove();
    actualizarEtiquetasQuitar(indiceCorte);
    actualizar();
    const filaEnfocada = filas[Math.min(indiceFila, filas.length - 1)];
    filaEnfocada.botonQuitar.focus();
  }

  function agregarFila(indiceCorte) {
    const fila = crearFila();
    fila.nombre = `Calificación ${siguientesNumeraciones[indiceCorte]}`;
    siguientesNumeraciones[indiceCorte] += 1;
    siguienteId += 1;

    const elemento = crearElemento(documento, "div", "fila-calificacion");
    elemento.setAttribute("role", "group");
    elemento.setAttribute("aria-label", fila.nombre);
    elemento.append(
      crearCampo(indiceCorte, fila, "nombre", "Nombre (opcional)", "text", false),
      crearCampo(indiceCorte, fila, "nota", "Nota (0 a 100)", "text", true),
      crearCampo(indiceCorte, fila, "porcentaje", "Porcentaje (%)", "text", true)
    );

    const botonQuitar = crearElemento(documento, "button", "boton-quitar-nota", "Quitar");
    botonQuitar.type = "button";
    botonQuitar.addEventListener("click", () => quitarFila(indiceCorte, fila));
    fila.botonQuitar = botonQuitar;
    fila.elemento = elemento;
    elemento.append(botonQuitar);

    filasPorCorte[indiceCorte].push(fila);
    vistasCortes[indiceCorte].lista.append(elemento);
    actualizarEtiquetasQuitar(indiceCorte);
    actualizar();
  }

  function construirCorte(indiceCorte) {
    const fieldset = crearElemento(documento, "fieldset", "bloque-corte");
    fieldset.append(crearElemento(documento, "legend", "", nombresCortes[indiceCorte]));
    const lista = crearElemento(documento, "div", "lista-calificaciones");
    const botonAgregar = crearElemento(
      documento,
      "button",
      "boton-agregar-nota",
      "Agregar calificación"
    );
    botonAgregar.type = "button";
    botonAgregar.addEventListener("click", () => agregarFila(indiceCorte));

    const resultados = crearElemento(documento, "div", "resumen-corte");
    resultados.setAttribute("role", "region");
    resultados.setAttribute("aria-live", "polite");
    resultados.setAttribute("aria-label", `Resultados del corte ${indiceCorte + 1}`);
    const suma = crearElemento(documento, "p", "suma-porcentajes");
    const errorSuma = crearElemento(documento, "p", "error-suma-nota");
    errorSuma.setAttribute("role", "alert");
    errorSuma.hidden = true;
    const nota = crearElemento(documento, "p", "nota-corte");
    resultados.append(suma, errorSuma, nota);

    fieldset.append(lista, botonAgregar, resultados);
    vistasCortes[indiceCorte] = { fieldset, lista, suma, errorSuma, nota };
    return fieldset;
  }

  function actualizarResumenCorte(indiceCorte, validacion, resultado) {
    const vista = vistasCortes[indiceCorte];
    vista.suma.textContent =
      `Suma de porcentajes: ${formatearPorcentaje(validacion.suma)} % de 100 %`;
    vista.errorSuma.textContent = validacion.errorSuma;
    vista.errorSuma.hidden = !validacion.errorSuma;
    vista.nota.textContent = resultado.valido
      ? `Nota del corte: ${formatearNumero(resultado.nota)}`
      : "";

    filasPorCorte[indiceCorte].forEach((fila, indiceFila) => {
      const errores = validacion.filas[indiceFila];
      actualizarErrorCampo(fila.campos.nota, errores.nota, fila.tocado.nota);
      actualizarErrorCampo(
        fila.campos.porcentaje,
        errores.porcentaje,
        fila.tocado.porcentaje
      );
    });
  }

  function dibujarFormula(resultado) {
    formula.replaceChildren();
    formula.hidden = !resultado.completo;
    if (!resultado.completo) {
      return;
    }

    const valores = resultado.cortes.map((corte) => formatearNumero(corte.nota));
    const pesos = PESOS_CORTE.map((peso) => formatearNumero(peso, 2));
    const formulaTexto =
      `N = (${valores[0]} · ${pesos[0]}) + (${valores[1]} · ${pesos[1]}) + ` +
      `(${valores[2]} · ${pesos[2]}) = ${formatearNumero(resultado.notaFinal)}`;
    const formulaTex = String.raw`N = (${formatearTex(resultado.cortes[0].nota)} \cdot ${formatearTex(PESOS_CORTE[0])}) + (${formatearTex(resultado.cortes[1].nota)} \cdot ${formatearTex(PESOS_CORTE[1])}) + (${formatearTex(resultado.cortes[2].nota)} \cdot ${formatearTex(PESOS_CORTE[2])}) = ${formatearTex(resultado.notaFinal)}`;

    if (ventana && ventana.katex && typeof ventana.katex.render === "function") {
      ventana.katex.render(formulaTex, formula, {
        throwOnError: false,
        displayMode: true
      });
    } else {
      formula.textContent = formulaTexto;
    }
  }

  function actualizar() {
    const calificaciones = filasPorCorte.map((_filas, indice) => datosDeCorte(indice));
    const validaciones = calificaciones.map((corte) => validarCorte(corte));
    const resultado = calcularResultado(calificaciones);

    resultado.cortes.forEach((corte, indice) => {
      actualizarResumenCorte(indice, validaciones[indice], corte);
    });

    if (resultado.completo) {
      textoResultado.textContent =
        `Nota final: ${formatearNumero(resultado.notaFinal)} / 100`;
      insignia.textContent = `${resultado.estado === "Aprobado" ? "✔" : "✘"} ${resultado.estado}`;
      insignia.className = `insignia-estado-nota ${resultado.estado === "Aprobado" ? "estado-aprobado" : "estado-reprobado"}`;
      insignia.hidden = false;
    } else {
      textoResultado.textContent = "Completa y corrige los tres cortes para ver la nota final";
      insignia.textContent = "";
      insignia.hidden = true;
    }
    dibujarFormula(resultado);
  }

  raiz.replaceChildren();
  raiz.classList.add("calculadora-notas");
  for (let indice = 0; indice < PESOS_CORTE.length; indice += 1) {
    aplicacion.append(construirCorte(indice));
  }

  const botonLimpiar = crearElemento(documento, "button", "boton-limpiar-notas", "Limpiar todo");
  botonLimpiar.type = "button";
  botonLimpiar.addEventListener("click", () => {
    for (let indice = 0; indice < filasPorCorte.length; indice += 1) {
      filasPorCorte[indice].forEach((fila) => fila.elemento.remove());
      filasPorCorte[indice] = [];
      siguientesNumeraciones[indice] = 1;
      agregarFila(indice);
      agregarFila(indice);
    }
    botonLimpiar.focus();
  });
  aplicacion.append(botonLimpiar);

  const resultadosFinales = crearElemento(documento, "section", "resultado-final-notas");
  resultadosFinales.setAttribute("role", "region");
  resultadosFinales.setAttribute("aria-live", "polite");
  resultadosFinales.setAttribute("aria-label", "Resultado de la nota final");
  const textoResultado = crearElemento(documento, "p", "texto-resultado-final");
  const insignia = crearElemento(documento, "p", "insignia-estado-nota");
  insignia.hidden = true;
  const formula = crearElemento(documento, "div", "formula-nota-final");
  formula.hidden = true;
  resultadosFinales.append(textoResultado, insignia, formula);
  aplicacion.append(resultadosFinales);
  raiz.append(aplicacion);

  for (let indice = 0; indice < filasPorCorte.length; indice += 1) {
    agregarFila(indice);
    agregarFila(indice);
  }
}
