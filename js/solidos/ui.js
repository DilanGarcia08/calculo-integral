import { RANGO_DESLIZADOR, solidos } from "./definiciones.js";
import {
  areaTotalSolido,
  formatearNumero,
  parsearNumero,
  validarMedidas,
  volumenSolido
} from "./calculos.js";

let ultimoEstado = {
  id: "cilindro",
  medidas: { ...solidos.cilindro.valoresIniciales },
  valido: true
};

const pestañas = [
  { id: "solido", etiqueta: "Sólido", panelId: "panel-solido" },
  { id: "perfil", etiqueta: "Perfil A(x)", panelId: "panel-perfil" },
  { id: "integral", etiqueta: "Integral", panelId: "panel-integral" }
];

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

function crearElementoSvg(documento, etiqueta, atributos) {
  const elemento = documento.createElementNS("http://www.w3.org/2000/svg", etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    elemento.setAttribute(nombre, String(valor));
  }
  return elemento;
}

function agregarTextoSvg(documento, svg, x, y, texto, ancla = "middle") {
  const elemento = crearElementoSvg(documento, "text", {
    x,
    y,
    "text-anchor": ancla,
    class: "svg-medida"
  });
  elemento.textContent = texto;
  svg.append(elemento);
}

function centrarGrupoSvg(documento, grupo) {
  const svgMedicion = crearElementoSvg(documento, "svg", {
    viewBox: "0 0 400 260",
    "aria-hidden": "true"
  });
  Object.assign(svgMedicion.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "400px",
    height: "260px",
    visibility: "hidden"
  });

  const grupoMedicion = grupo.cloneNode(true);
  svgMedicion.append(grupoMedicion);
  documento.body.append(svgMedicion);

  let izquierda = Infinity;
  let derecha = -Infinity;
  let arriba = Infinity;
  let abajo = -Infinity;

  try {
    for (const elemento of grupoMedicion.children) {
      const caja = elemento.getBBox();
      const estilo = documento.defaultView.getComputedStyle(elemento);
      const medioTrazo = estilo.stroke === "none"
        ? 0
        : (Number.parseFloat(estilo.strokeWidth) || 0) / 2;
      izquierda = Math.min(izquierda, caja.x - medioTrazo);
      derecha = Math.max(derecha, caja.x + caja.width + medioTrazo);
      arriba = Math.min(arriba, caja.y - medioTrazo);
      abajo = Math.max(abajo, caja.y + caja.height + medioTrazo);
    }
  } finally {
    svgMedicion.remove();
  }

  const desplazamientoX = 200 - (izquierda + derecha) / 2;
  const desplazamientoY = 130 - (arriba + abajo) / 2;
  if (!Number.isFinite(desplazamientoX) || !Number.isFinite(desplazamientoY)) {
    throw new Error("No se pudo medir el dibujo del ortoedro.");
  }
  grupo.setAttribute("transform", `translate(${desplazamientoX} ${desplazamientoY})`);
}

function textoMedida(valor) {
  return formatearNumero(valor, 2)
    .replace(/,00$/, "")
    .replace(/(,\d)0$/, "$1");
}

function escalarProporcion(valor, maximo, tamano, minimo) {
  return Math.max(minimo, tamano * valor / maximo);
}

function crearDibujo(documento, id, medidas) {
  const solido = solidos[id];
  const svg = crearElementoSvg(documento, "svg", {
    viewBox: "0 0 400 260",
    role: "img",
    class: "dibujo-solido",
    "aria-label": `${solido.nombre}: ${solido.medidas
      .map((medida) => `${medida.simbolo} = ${textoMedida(medidas[medida.id])} cm`)
      .join(", ")}`
  });
  const colorForma = "#E8F0F8";
  const colorLinea = "#1F4E8C";
  const atributosForma = {
    fill: colorForma,
    stroke: colorLinea,
    "stroke-width": 3,
    "stroke-linejoin": "round"
  };
  const maximo = Math.max(...Object.values(medidas));

  if (id === "cubo" || id === "ortoedro") {
    const dibujo = id === "ortoedro"
      ? crearElementoSvg(documento, "g", {})
      : svg;
    const ancho = escalarProporcion(medidas.a, maximo, 140, 32);
    const profundidad = escalarProporcion(id === "cubo" ? medidas.a : medidas.b, maximo, 100, 30);
    const alto = escalarProporcion(id === "cubo" ? medidas.a : medidas.h, maximo, 140, 32);
    const x = 70;
    const y = 62 + Math.max(0, 140 - alto) / 2;
    const desplazamientoX = profundidad * 0.48;
    const desplazamientoY = profundidad * 0.3;

    dibujo.append(
      crearElementoSvg(documento, "path", {
        d: `M ${x} ${y} L ${x + desplazamientoX} ${y - desplazamientoY} L ${x + ancho + desplazamientoX} ${y - desplazamientoY} L ${x + ancho} ${y} Z`,
        ...atributosForma
      }),
      crearElementoSvg(documento, "path", {
        d: `M ${x + ancho} ${y} L ${x + ancho + desplazamientoX} ${y - desplazamientoY} L ${x + ancho + desplazamientoX} ${y + alto - desplazamientoY} L ${x + ancho} ${y + alto} Z`,
        ...atributosForma
      }),
      crearElementoSvg(documento, "rect", {
        x,
        y,
        width: ancho,
        height: alto,
        ...atributosForma
      })
    );
    agregarTextoSvg(documento, dibujo, x + ancho / 2, y + alto + 28, `a = ${textoMedida(medidas.a)} cm`);
    if (id === "ortoedro") {
      agregarTextoSvg(documento, dibujo, x - 12, y + alto / 2, `h = ${textoMedida(medidas.h)} cm`, "end");
      agregarTextoSvg(documento, dibujo, x + ancho + desplazamientoX + 8, y - desplazamientoY / 2, `b = ${textoMedida(medidas.b)} cm`, "start");
      svg.append(dibujo);
      centrarGrupoSvg(documento, dibujo);
    }
  } else if (id === "cilindro") {
    const radio = escalarProporcion(medidas.r, maximo, 80, 28);
    const alto = escalarProporcion(medidas.h, maximo, 140, 52);
    const centroX = 200;
    const arriba = 48;
    const abajo = arriba + alto;
    const radioElipse = 22;

    svg.append(
      crearElementoSvg(documento, "path", {
        d: `M ${centroX - radio} ${arriba} A ${radio} ${radioElipse} 0 0 0 ${centroX + radio} ${arriba} L ${centroX + radio} ${abajo} A ${radio} ${radioElipse} 0 0 1 ${centroX - radio} ${abajo} Z`,
        ...atributosForma
      }),
      crearElementoSvg(documento, "ellipse", {
        cx: centroX,
        cy: arriba,
        rx: radio,
        ry: radioElipse,
        ...atributosForma
      }),
      crearElementoSvg(documento, "ellipse", {
        cx: centroX,
        cy: abajo,
        rx: radio,
        ry: radioElipse,
        fill: "none",
        stroke: colorLinea,
        "stroke-width": 3
      }),
      crearElementoSvg(documento, "line", {
        x1: centroX,
        y1: arriba,
        x2: centroX + radio,
        y2: arriba,
        stroke: colorLinea,
        "stroke-width": 2
      })
    );
    agregarTextoSvg(documento, svg, centroX + radio / 2, arriba - 9, `r = ${textoMedida(medidas.r)} cm`);
    agregarTextoSvg(documento, svg, centroX + radio + 18, (arriba + abajo) / 2, `h = ${textoMedida(medidas.h)} cm`, "start");
  } else if (id === "cono") {
    const radio = escalarProporcion(medidas.r, maximo, 82, 28);
    const alto = escalarProporcion(medidas.h, maximo, 142, 54);
    const centroX = 200;
    const verticeY = 44;
    const baseY = verticeY + alto;
    const radioElipse = 23;

    svg.append(
      crearElementoSvg(documento, "path", {
        d: `M ${centroX} ${verticeY} L ${centroX - radio} ${baseY} A ${radio} ${radioElipse} 0 0 0 ${centroX + radio} ${baseY} Z`,
        ...atributosForma
      }),
      crearElementoSvg(documento, "ellipse", {
        cx: centroX,
        cy: baseY,
        rx: radio,
        ry: radioElipse,
        fill: colorForma,
        stroke: colorLinea,
        "stroke-width": 3
      }),
      crearElementoSvg(documento, "line", {
        x1: centroX,
        y1: verticeY,
        x2: centroX,
        y2: baseY,
        stroke: colorLinea,
        "stroke-width": 2,
        "stroke-dasharray": "6 5"
      }),
      crearElementoSvg(documento, "line", {
        x1: centroX,
        y1: baseY,
        x2: centroX + radio,
        y2: baseY,
        stroke: colorLinea,
        "stroke-width": 2
      })
    );
    agregarTextoSvg(documento, svg, centroX + radio / 2, baseY - 10, `r = ${textoMedida(medidas.r)} cm`);
    agregarTextoSvg(documento, svg, centroX + 12, (verticeY + baseY) / 2, `h = ${textoMedida(medidas.h)} cm`, "start");
  } else if (id === "esfera") {
    const radio = 32 * 1.4;
    const centroX = 200;
    const centroY = 130;

    svg.append(
      crearElementoSvg(documento, "circle", {
        cx: centroX,
        cy: centroY,
        r: radio,
        ...atributosForma
      }),
      crearElementoSvg(documento, "ellipse", {
        cx: centroX,
        cy: centroY,
        rx: radio,
        ry: radio * 0.25,
        fill: "none",
        stroke: colorLinea,
        "stroke-width": 2
      }),
      crearElementoSvg(documento, "line", {
        x1: centroX,
        y1: centroY,
        x2: centroX + radio,
        y2: centroY,
        stroke: colorLinea,
        "stroke-width": 2
      })
    );
    agregarTextoSvg(
      documento,
      svg,
      centroX + radio + 8,
      centroY - 9,
      `r = ${textoMedida(medidas.r)} cm`,
      "start"
    );
  } else {
    const lado = escalarProporcion(medidas.a, maximo, 130, 36);
    const alto = escalarProporcion(medidas.h, maximo, 140, 36);
    const centroX = 200;
    const frenteY = 188;
    const fondoY = frenteY - lado * 0.36;
    const mitadFrente = lado / 2;
    const mitadFondo = lado * 0.42;
    const verticeY = frenteY - alto;
    const frenteIzquierda = [centroX - mitadFrente, frenteY];
    const frenteDerecha = [centroX + mitadFrente, frenteY];
    const fondoIzquierda = [centroX - mitadFondo, fondoY];
    const fondoDerecha = [centroX + mitadFondo, fondoY];

    svg.append(
      crearElementoSvg(documento, "path", {
        d: `M ${frenteIzquierda.join(" ")} L ${frenteDerecha.join(" ")} L ${fondoDerecha.join(" ")} L ${fondoIzquierda.join(" ")} Z`,
        ...atributosForma
      }),
      crearElementoSvg(documento, "path", {
        d: `M ${centroX} ${verticeY} L ${frenteIzquierda.join(" ")} M ${centroX} ${verticeY} L ${frenteDerecha.join(" ")} M ${centroX} ${verticeY} L ${fondoDerecha.join(" ")} M ${centroX} ${verticeY} L ${fondoIzquierda.join(" ")}`,
        fill: "none",
        stroke: colorLinea,
        "stroke-width": 3,
        "stroke-linejoin": "round"
      })
    );
    agregarTextoSvg(documento, svg, centroX, frenteY + 28, `a = ${textoMedida(medidas.a)} cm`);
    agregarTextoSvg(documento, svg, centroX + 14, (verticeY + frenteY) / 2, `h = ${textoMedida(medidas.h)} cm`, "start");
  }

  return svg;
}

function copiarEstado(estado) {
  return {
    id: estado.id,
    medidas: { ...estado.medidas },
    valido: estado.valido
  };
}

export function obtenerEstado() {
  return copiarEstado(ultimoEstado);
}

export function iniciarUI(raiz) {
  if (!raiz || typeof raiz.replaceChildren !== "function") {
    throw new TypeError("Se necesita el contenedor de la aplicación de sólidos.");
  }

  const documento = raiz.ownerDocument;
  const ventana = documento.defaultView;
  let solidoId = "cilindro";
  let medidas = { ...solidos[solidoId].valoresIniciales };
  let validacionActual = validarMedidas(solidoId, medidas);
  let controlesMedidas = new Map();
  const prefijo = raiz.id || "app-solidos";

  raiz.replaceChildren();
  raiz.classList.add("solidos-app");

  const selector = crearElemento(documento, "div", "selector-solido");
  selector.setAttribute("role", "group");
  selector.setAttribute("aria-label", "Elige un sólido");

  for (const [id, solido] of Object.entries(solidos)) {
    const boton = crearElemento(documento, "button", "boton-solido", solido.nombre);
    boton.type = "button";
    boton.setAttribute("aria-pressed", String(id === solidoId));
    boton.addEventListener("click", () => {
      solidoId = id;
      medidas = { ...solidos[solidoId].valoresIniciales };
      selector.querySelectorAll("button").forEach((elemento) => {
        elemento.setAttribute("aria-pressed", String(elemento === boton));
      });
      crearControlesMedidas();
      actualizarAplicacion();
    });
    selector.append(boton);
  }
  raiz.append(selector);

  const panelesPrincipales = crearElemento(documento, "div", "solidos-paneles-principales");
  const seccionMedidas = crearElemento(documento, "section", "bloque-medidas");
  seccionMedidas.append(crearElemento(documento, "h3", "titulo-bloque", "Medidas"));
  const listaMedidas = crearElemento(documento, "div", "lista-medidas");
  seccionMedidas.append(listaMedidas);

  const resultados = crearElemento(documento, "section", "resultados-solido");
  resultados.setAttribute("role", "region");
  resultados.setAttribute("aria-live", "polite");
  resultados.setAttribute("aria-label", "Resultados de volumen y área total");
  resultados.append(crearElemento(documento, "h3", "titulo-bloque", "Resultados"));

  function crearTarjetaResultado(titulo, id) {
    const tarjeta = crearElemento(documento, "article", "tarjeta-resultado");
    tarjeta.append(crearElemento(documento, "h4", "", titulo));
    const formula = crearElemento(documento, "div", "formula-resultado");
    const reemplazo = crearElemento(documento, "div", "reemplazo-resultado");
    const resultado = crearElemento(documento, "p", "valor-resultado");
    resultado.id = `${prefijo}-${id}-resultado`;
    tarjeta.append(formula, reemplazo, resultado);
    return { tarjeta, formula, reemplazo, resultado };
  }

  const tarjetaVolumen = crearTarjetaResultado("Volumen", "volumen");
  const tarjetaArea = crearTarjetaResultado("Área total", "area");
  tarjetaArea.tarjeta.append(
    crearElemento(documento, "p", "nota-area-total", "El área total se obtiene con la fórmula, no con integral.")
  );
  resultados.append(tarjetaVolumen.tarjeta, tarjetaArea.tarjeta);
  panelesPrincipales.append(seccionMedidas, resultados);
  raiz.append(panelesPrincipales);

  const vistas = crearElemento(documento, "div", "vistas-solido");
  const listaPestañas = crearElemento(documento, "div", "pestanas-solido");
  listaPestañas.setAttribute("role", "tablist");
  listaPestañas.setAttribute("aria-label", "Vistas de la aplicación práctica");
  const paneles = new Map();
  const botonesPestañas = [];

  pestañas.forEach((pestaña, indice) => {
    const boton = crearElemento(documento, "button", "pestana-solido", pestaña.etiqueta);
    boton.type = "button";
    boton.id = `${prefijo}-tab-${pestaña.id}`;
    boton.setAttribute("role", "tab");
    boton.setAttribute("aria-controls", pestaña.panelId);
    boton.setAttribute("aria-selected", String(indice === 0));
    boton.tabIndex = indice === 0 ? 0 : -1;
    boton.addEventListener("click", () => activarPestaña(indice, false));
    botonesPestañas.push(boton);
    listaPestañas.append(boton);

    const panel = crearElemento(documento, "div", "panel-vista");
    panel.id = pestaña.panelId;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", boton.id);
    panel.tabIndex = 0;
    panel.hidden = indice !== 0;
    paneles.set(pestaña.id, panel);
    vistas.append(panel);
  });

  const panelSolido = paneles.get("solido");
  const panelPerfil = paneles.get("perfil");
  panelPerfil.append(crearElemento(documento, "p", "texto-provisional", "Se agrega en la Parte 4C"));
  vistas.prepend(listaPestañas);
  raiz.append(vistas);

  function activarPestaña(indice, enfocar) {
    botonesPestañas.forEach((boton, posicion) => {
      const activa = posicion === indice;
      boton.setAttribute("aria-selected", String(activa));
      boton.tabIndex = activa ? 0 : -1;
      paneles.get(pestañas[posicion].id).hidden = !activa;
    });
    if (enfocar) {
      botonesPestañas[indice].focus();
    }
  }

  listaPestañas.addEventListener("keydown", (evento) => {
    const indiceActual = botonesPestañas.indexOf(documento.activeElement);
    if (indiceActual < 0) {
      return;
    }

    let indiceSiguiente;
    if (evento.key === "ArrowRight") {
      indiceSiguiente = (indiceActual + 1) % botonesPestañas.length;
    } else if (evento.key === "ArrowLeft") {
      indiceSiguiente = (indiceActual - 1 + botonesPestañas.length) % botonesPestañas.length;
    } else if (evento.key === "Home") {
      indiceSiguiente = 0;
    } else if (evento.key === "End") {
      indiceSiguiente = botonesPestañas.length - 1;
    } else {
      return;
    }

    evento.preventDefault();
    activarPestaña(indiceSiguiente, true);
  });

  function crearControlesMedidas() {
    controlesMedidas = new Map();
    listaMedidas.replaceChildren();

    for (const medida of solidos[solidoId].medidas) {
      const idCampo = `${prefijo}-medida-${medida.id}`;
      const idError = `${idCampo}-error`;
      const bloque = crearElemento(documento, "div", "control-medida");
      const etiqueta = crearElemento(
        documento,
        "label",
        "etiqueta-medida",
        `${medida.etiqueta} ${medida.simbolo} (cm)`
      );
      etiqueta.htmlFor = idCampo;

      const campo = crearElemento(documento, "input", "campo-medida");
      campo.type = "text";
      campo.id = idCampo;
      campo.inputMode = "decimal";
      campo.autocomplete = "off";
      campo.spellcheck = false;
      campo.value = textoMedida(medidas[medida.id]);

      const deslizador = crearElemento(documento, "input", "deslizador-medida");
      deslizador.type = "range";
      deslizador.min = String(RANGO_DESLIZADOR.min);
      deslizador.max = String(RANGO_DESLIZADOR.max);
      deslizador.step = String(RANGO_DESLIZADOR.paso);
      deslizador.value = String(valorDeslizador(medidas[medida.id]));
      deslizador.setAttribute("aria-label", `${medida.etiqueta} ${medida.simbolo} en centímetros`);

      const error = crearElemento(documento, "span", "mensaje-error");
      error.id = idError;
      error.setAttribute("role", "alert");
      error.hidden = true;

      campo.addEventListener("input", () => {
        medidas[medida.id] = parsearNumero(campo.value);
        const validacionCampo = validarMedidas(solidoId, medidas);
        if (!validacionCampo.errores[medida.id]) {
          deslizador.value = String(valorDeslizador(medidas[medida.id]));
        }
        actualizarAplicacion();
      });

      deslizador.addEventListener("input", () => {
        medidas[medida.id] = parsearNumero(deslizador.value);
        campo.value = textoMedida(medidas[medida.id]);
        actualizarAplicacion();
      });

      bloque.append(etiqueta, campo, deslizador, error);
      listaMedidas.append(bloque);
      controlesMedidas.set(medida.id, { campo, deslizador, error });
    }
  }

  function valorDeslizador(valor) {
    const acotado = Math.min(
      RANGO_DESLIZADOR.max,
      Math.max(RANGO_DESLIZADOR.min, valor)
    );
    const pasos = Math.round((acotado - RANGO_DESLIZADOR.min) / RANGO_DESLIZADOR.paso);
    return Number((RANGO_DESLIZADOR.min + pasos * RANGO_DESLIZADOR.paso).toFixed(2));
  }

  function actualizarErrores() {
    for (const [id, control] of controlesMedidas) {
      const mensaje = validacionActual.errores[id];
      control.error.textContent = mensaje || "";
      control.error.hidden = !mensaje;
      if (mensaje) {
        control.campo.setAttribute("aria-invalid", "true");
        control.campo.setAttribute("aria-describedby", control.error.id);
      } else {
        control.campo.removeAttribute("aria-invalid");
        control.campo.removeAttribute("aria-describedby");
      }
    }
  }

  function dibujarFormula(texto, contenedor) {
    contenedor.replaceChildren();
    if (ventana.katex && typeof ventana.katex.render === "function") {
      ventana.katex.render(texto, contenedor, {
        throwOnError: false,
        displayMode: true
      });
    } else {
      contenedor.textContent = texto;
    }
  }

  function actualizarResultados() {
    const solido = solidos[solidoId];
    dibujarFormula(solido.formulaVolumen, tarjetaVolumen.formula);
    dibujarFormula(solido.formulaArea, tarjetaArea.formula);

    if (!validacionActual.valido) {
      tarjetaVolumen.reemplazo.replaceChildren();
      tarjetaArea.reemplazo.replaceChildren();
      tarjetaVolumen.resultado.textContent = "Corrige las medidas para ver el resultado";
      tarjetaArea.resultado.textContent = "Corrige las medidas para ver el resultado";
      return;
    }

    dibujarFormula(solido.reemplazoVolumen(medidas), tarjetaVolumen.reemplazo);
    dibujarFormula(solido.reemplazoArea(medidas), tarjetaArea.reemplazo);
    tarjetaVolumen.resultado.textContent =
      `V ≈ ${formatearNumero(volumenSolido(solidoId, medidas), 2)} cm³`;
    tarjetaArea.resultado.textContent =
      `S ≈ ${formatearNumero(areaTotalSolido(solidoId, medidas), 2)} cm²`;
  }

  function emitirEstado() {
    ultimoEstado = {
      id: solidoId,
      medidas: { ...medidas },
      valido: validacionActual.valido
    };
    raiz.dispatchEvent(new ventana.CustomEvent("solido-cambio", {
      detail: copiarEstado(ultimoEstado)
    }));
  }

  function actualizarAplicacion() {
    validacionActual = validarMedidas(solidoId, medidas);
    actualizarErrores();
    actualizarResultados();

    if (validacionActual.valido) {
      panelSolido.replaceChildren(crearDibujo(documento, solidoId, medidas));
    }
    emitirEstado();
  }

  crearControlesMedidas();
  actualizarAplicacion();
  return obtenerEstado;
}
