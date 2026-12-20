import { solidos } from "./definiciones.js";
import {
  acercarEn,
  desplazar,
  limitarVista,
  vistaInicial
} from "./vista-grafica.js";
import {
  areaSeccion,
  formatearMarca,
  formatearNumero,
  limitesSolido,
  marcasEje,
  maximoPerfil,
  parsearNumero,
  puntosPerfil,
  volumenSolido
} from "./calculos.js";

const nombresConArticulo = {
  cubo: "del cubo",
  ortoedro: "del ortoedro",
  cilindro: "del cilindro",
  cono: "del cono",
  esfera: "de la esfera",
  piramide: "de la pirámide"
};

const nombresParaDescripcion = {
  cubo: "el cubo",
  ortoedro: "el ortoedro",
  cilindro: "el cilindro",
  cono: "el cono",
  esfera: "la esfera",
  piramide: "la pirámide"
};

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

function agregarTexto(documento, grupo, x, y, contenido, clase, ancla = "middle") {
  const texto = crearElementoSvg(documento, "text", {
    x,
    y,
    "text-anchor": ancla,
    class: clase
  });
  texto.textContent = contenido;
  grupo.append(texto);
  return texto;
}

function crearDescripcion(id, limites, puntos, maximo, volumen) {
  const solido = solidos[id];
  const inicio = formatearNumero(limites[0]);
  const fin = formatearNumero(limites[1]);
  const valorMaximo = formatearNumero(maximo);
  let descripcionCurva;

  if (solido.formaPerfil === "constante") {
    descripcionCurva = `La curva es una recta horizontal en A(x) = ${valorMaximo} cm².`;
  } else if (solido.formaPerfil === "parabola-creciente") {
    descripcionCurva =
      `La curva es una parábola creciente que parte de ${formatearNumero(puntos[0].y)} cm² ` +
      `y llega a ${formatearNumero(puntos[puntos.length - 1].y)} cm².`;
  } else {
    descripcionCurva =
      `La curva es una parábola abierta hacia abajo, con máximo ${valorMaximo} cm² en x = 0 ` +
      "y valor 0 cm² en los extremos.";
  }

  return `Gráfica de A(x) para ${nombresParaDescripcion[id]}, en el intervalo ` +
    `[${inicio}, ${fin}] cm. ${descripcionCurva} Fuera de ese intervalo A(x) = 0. ` +
    `El área sombreada bajo la curva representa el volumen, ${formatearNumero(volumen)} cm³.`;
}

function crearBotonVista(documento, texto, etiqueta, clase) {
  const boton = crearElemento(documento, "button", clase, texto);
  boton.type = "button";
  boton.setAttribute("aria-label", etiqueta);
  return boton;
}

function construirGrafica(documento, id, medidas, identificador, alCambiarCorte) {
  const puntos = puntosPerfil(id, medidas, 200);
  const limites = limitesSolido(id, medidas);
  const maximo = maximoPerfil(puntos);
  const volumen = volumenSolido(id, medidas);
  const vistaBase = vistaInicial(limites, maximo);
  const dimensionesSvg = { ancho: 420, alto: 360 };
  const areaTrazado = {
    izquierda: 72,
    derecha: dimensionesSvg.ancho - 20,
    arriba: 20,
    abajo: dimensionesSvg.alto - 66
  };
  const anchoTrazado = areaTrazado.derecha - areaTrazado.izquierda;
  const altoTrazado = areaTrazado.abajo - areaTrazado.arriba;
  const prefijo = `${identificador}-grafica-perfil`;
  const tituloId = `${prefijo}-titulo`;
  const descripcionId = `${prefijo}-descripcion`;
  const recorteId = `${prefijo}-recorte`;
  let vista = { ...vistaBase };
  let corte = (limites[0] + limites[1]) / 2;
  let arrastrePuntoId = null;
  let lineaGuiaCorte = null;
  let lineaCorte = null;
  let asaCorte = null;
  let puntoCorte = null;

  const xEnSvg = (x) =>
    areaTrazado.izquierda + (x - vista.xMin) / (vista.xMax - vista.xMin) * anchoTrazado;
  const yEnSvg = (y) =>
    areaTrazado.abajo - (y - vista.yMin) / (vista.yMax - vista.yMin) * altoTrazado;
  const svg = crearElementoSvg(documento, "svg", {
    viewBox: `0 0 ${dimensionesSvg.ancho} ${dimensionesSvg.alto}`,
    role: "img",
    class: "grafica-perfil-svg",
    "aria-labelledby": `${tituloId} ${descripcionId}`
  });
  const tituloSvg = crearElementoSvg(documento, "title", { id: tituloId });
  tituloSvg.textContent = `Perfil A(x) ${nombresConArticulo[id]}`;
  const descSvg = crearElementoSvg(documento, "desc", { id: descripcionId });
  descSvg.textContent = crearDescripcion(id, limites, puntos, maximo, volumen);
  const definiciones = crearElementoSvg(documento, "defs", {});
  const clipPath = crearElementoSvg(documento, "clipPath", {
    id: recorteId,
    "clipPathUnits": "userSpaceOnUse"
  });
  clipPath.append(crearElementoSvg(documento, "rect", {
    x: areaTrazado.izquierda,
    y: areaTrazado.arriba,
    width: anchoTrazado,
    height: altoTrazado
  }));
  definiciones.append(clipPath);
  const trazado = crearElementoSvg(documento, "g", {
    "clip-path": `url(#${recorteId})`
  });
  const etiquetasEje = crearElementoSvg(documento, "g", {
    class: "grafica-etiquetas-eje",
    fill: "#1B1F24"
  });
  svg.append(tituloSvg, descSvg, definiciones, trazado, etiquetasEje);

  function dentroDeVista(valor, minimo, maximo) {
    return valor >= minimo && valor <= maximo;
  }

  function coordenadasSvg(evento) {
    const matriz = svg.getScreenCTM();
    if (!matriz) {
      return null;
    }

    const punto = svg.createSVGPoint();
    punto.x = evento.clientX;
    punto.y = evento.clientY;
    const coordenadas = punto.matrixTransform(matriz.inverse());
    return { x: coordenadas.x, y: coordenadas.y };
  }

  function dentroDelTrazado(coordenadas) {
    return coordenadas &&
      coordenadas.x >= areaTrazado.izquierda &&
      coordenadas.x <= areaTrazado.derecha &&
      coordenadas.y >= areaTrazado.arriba &&
      coordenadas.y <= areaTrazado.abajo;
  }

  function datosEnSvg(coordenadas) {
    return {
      x: vista.xMin +
        (coordenadas.x - areaTrazado.izquierda) / anchoTrazado * (vista.xMax - vista.xMin),
      y: vista.yMax -
        (coordenadas.y - areaTrazado.arriba) / altoTrazado * (vista.yMax - vista.yMin)
    };
  }

  function actualizarPosicionCorte() {
    if (!lineaGuiaCorte || !lineaCorte || !asaCorte || !puntoCorte) {
      return;
    }

    const x = xEnSvg(corte);
    const y = yEnSvg(areaSeccion(id, corte, medidas));
    const inicioGuia = dentroDeVista(0, vista.xMin, vista.xMax)
      ? xEnSvg(0)
      : areaTrazado.izquierda;
    lineaGuiaCorte.setAttribute("x1", String(Math.min(inicioGuia, x)));
    lineaGuiaCorte.setAttribute("x2", String(Math.max(inicioGuia, x)));
    lineaGuiaCorte.setAttribute("y1", String(y));
    lineaGuiaCorte.setAttribute("y2", String(y));
    lineaCorte.setAttribute("x1", String(x));
    lineaCorte.setAttribute("x2", String(x));
    asaCorte.setAttribute("cx", String(x));
    asaCorte.setAttribute("cy", String(y));
    puntoCorte.setAttribute("cx", String(x));
    puntoCorte.setAttribute("cy", String(y));
    puntoCorte.setAttribute("r", arrastrePuntoId === null ? "5.5" : "7");
  }

  function moverCorteDesdePuntero(evento) {
    const coordenadas = coordenadasSvg(evento);
    if (coordenadas) {
      alCambiarCorte(datosEnSvg(coordenadas).x);
    }
  }

  function iniciarArrastrePunto(evento) {
    evento.stopPropagation();
    if (evento.button !== 0) {
      return;
    }

    arrastrePuntoId = evento.pointerId;
    svg.classList.add("grafica-arrastrando-punto");
    if (typeof asaCorte.setPointerCapture === "function") {
      asaCorte.setPointerCapture(evento.pointerId);
    }
    moverCorteDesdePuntero(evento);
    evento.preventDefault();
  }

  function continuarArrastrePunto(evento) {
    evento.stopPropagation();
    if (evento.pointerId === arrastrePuntoId) {
      moverCorteDesdePuntero(evento);
    }
  }

  function terminarArrastrePunto(evento, actualizarPosicion) {
    evento.stopPropagation();
    if (evento.pointerId !== arrastrePuntoId) {
      return;
    }
    if (actualizarPosicion) {
      moverCorteDesdePuntero(evento);
    }
    if (typeof asaCorte.hasPointerCapture === "function" &&
        asaCorte.hasPointerCapture(evento.pointerId) &&
        typeof asaCorte.releasePointerCapture === "function") {
      asaCorte.releasePointerCapture(evento.pointerId);
    }
    arrastrePuntoId = null;
    svg.classList.remove("grafica-arrastrando-punto");
    puntoCorte.setAttribute("r", "5.5");
  }

  function redibujar() {
    trazado.replaceChildren();
    etiquetasEje.replaceChildren();

    const ejeX = Math.min(vista.xMax, Math.max(vista.xMin, 0));
    const ejeY = Math.min(vista.yMax, Math.max(vista.yMin, 0));
    const ceroX = xEnSvg(ejeX);
    const ceroY = yEnSvg(ejeY);
    const marcasX = marcasEje(vista.xMin, vista.xMax, 5);
    const marcasY = marcasEje(vista.yMin, vista.yMax, 5);

    const cuadrilla = crearElementoSvg(documento, "g", {
      fill: "none",
      stroke: "#D0D7DE",
      "stroke-width": 1,
      "stroke-opacity": 0.7
    });
    for (const marca of marcasX) {
      const x = xEnSvg(marca);
      cuadrilla.append(crearElementoSvg(documento, "line", {
        x1: x,
        y1: areaTrazado.arriba,
        x2: x,
        y2: areaTrazado.abajo
      }));
    }
    for (const marca of marcasY) {
      const y = yEnSvg(marca);
      cuadrilla.append(crearElementoSvg(documento, "line", {
        x1: areaTrazado.izquierda,
        y1: y,
        x2: areaTrazado.derecha,
        y2: y
      }));
    }
    trazado.append(cuadrilla);

    const ejes = crearElementoSvg(documento, "g", {
      fill: "none",
      stroke: "#1B1F24",
      "stroke-width": 2
    });
    ejes.append(
      crearElementoSvg(documento, "line", {
        x1: areaTrazado.izquierda,
        y1: ceroY,
        x2: areaTrazado.derecha,
        y2: ceroY
      }),
      crearElementoSvg(documento, "line", {
        x1: ceroX,
        y1: areaTrazado.arriba,
        x2: ceroX,
        y2: areaTrazado.abajo
      })
    );
    trazado.append(ejes);

    const tramosExteriores = [];
    if (vista.xMin < limites[0]) {
      tramosExteriores.push({
        inicio: vista.xMin,
        fin: Math.min(limites[0], vista.xMax)
      });
    }
    if (vista.xMax > limites[1]) {
      tramosExteriores.push({
        inicio: Math.max(limites[1], vista.xMin),
        fin: vista.xMax
      });
    }
    const fueraDelPerfil = crearElementoSvg(documento, "g", {
      fill: "none",
      stroke: "#6C757D",
      "stroke-width": 2,
      "stroke-dasharray": "6 5"
    });
    for (const tramo of tramosExteriores) {
      fueraDelPerfil.append(crearElementoSvg(documento, "line", {
        x1: xEnSvg(tramo.inicio),
        y1: yEnSvg(0),
        x2: xEnSvg(tramo.fin),
        y2: yEnSvg(0)
      }));
    }
    trazado.append(fueraDelPerfil);

    const area = [
      `${xEnSvg(puntos[0].x)},${yEnSvg(0)}`,
      ...puntos.map((punto) => `${xEnSvg(punto.x)},${yEnSvg(punto.y)}`),
      `${xEnSvg(puntos[puntos.length - 1].x)},${yEnSvg(0)}`
    ].join(" ");
    trazado.append(crearElementoSvg(documento, "polygon", {
      points: area,
      fill: "#B3261E",
      "fill-opacity": 0.3,
      stroke: "#B3261E",
      "stroke-width": 1.5
    }));

    const trayectoria = puntos
      .map((punto) => `${xEnSvg(punto.x)},${yEnSvg(punto.y)}`)
      .join(" ");
    trazado.append(crearElementoSvg(documento, "polyline", {
      points: trayectoria,
      fill: "none",
      stroke: "#1F4E8C",
      "stroke-width": 2.5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }));

    const marcas = crearElementoSvg(documento, "g", {
      fill: "none",
      stroke: "#1B1F24",
      "stroke-width": 1.5
    });
    for (const marca of marcasX) {
      const x = xEnSvg(marca);
      marcas.append(crearElementoSvg(documento, "line", {
        x1: x,
        y1: ceroY - 2.5,
        x2: x,
        y2: ceroY + 2.5
      }));
    }
    for (const marca of marcasY) {
      const y = yEnSvg(marca);
      marcas.append(crearElementoSvg(documento, "line", {
        x1: ceroX - 2.5,
        y1: y,
        x2: ceroX + 2.5,
        y2: y
      }));
    }
    trazado.append(marcas);

    const marcasXVisibles = [];
    for (let indice = 0; indice < marcasX.length; indice += 1) {
      const marca = marcasX[indice];
      const x = xEnSvg(marca);
      if (marcasXVisibles.length === 0 ||
          x - xEnSvg(marcasXVisibles[marcasXVisibles.length - 1]) >= 30) {
        marcasXVisibles.push(marca);
      } else if (indice === marcasX.length - 1) {
        marcasXVisibles[marcasXVisibles.length - 1] = marca;
      }
    }
    for (const marca of marcasXVisibles) {
      agregarTexto(
        documento,
        etiquetasEje,
        xEnSvg(marca),
        areaTrazado.abajo + 18,
        formatearMarca(marca),
        "grafica-numero-eje",
        "middle"
      );
    }
    for (const marca of marcasY) {
      agregarTexto(
        documento,
        etiquetasEje,
        areaTrazado.izquierda - 8,
        yEnSvg(marca) + 5,
        formatearMarca(marca),
        "grafica-numero-eje",
        "end"
      );
    }
    agregarTexto(
      documento,
      etiquetasEje,
      (areaTrazado.izquierda + areaTrazado.derecha) / 2,
      dimensionesSvg.alto - 12,
      "x (cm)",
      "grafica-titulo-eje"
    );
    const centroEjeY = (areaTrazado.arriba + areaTrazado.abajo) / 2;
    const posicionTituloEjeY = 18;
    const tituloEjeY = agregarTexto(
      documento,
      etiquetasEje,
      posicionTituloEjeY,
      centroEjeY,
      "A(x) (cm²)",
      "grafica-titulo-eje"
    );
    tituloEjeY.setAttribute(
      "transform",
      `rotate(-90 ${posicionTituloEjeY} ${centroEjeY})`
    );

    const lineasLimite = crearElementoSvg(documento, "g", {
      fill: "none",
      stroke: "#6C757D",
      "stroke-width": 1,
      "stroke-dasharray": "4 5"
    });
    for (const limite of limites) {
      if (!dentroDeVista(limite, vista.xMin, vista.xMax)) {
        continue;
      }
      const x = xEnSvg(limite);
      lineasLimite.append(crearElementoSvg(documento, "line", {
        x1: x,
        y1: areaTrazado.arriba,
        x2: x,
        y2: areaTrazado.abajo
      }));
    }
    trazado.append(lineasLimite);

    const ejeYCercaDelBorde =
      ceroY < areaTrazado.abajo - 34 || ceroY > areaTrazado.abajo - 10;
    const yEtiquetaLimite = ejeYCercaDelBorde
      ? areaTrazado.arriba + 18
      : ceroY - 10;
    if (dentroDeVista(limites[0], vista.xMin, vista.xMax)) {
      agregarTexto(
        documento,
        trazado,
        xEnSvg(limites[0]) + 4,
        yEtiquetaLimite,
        `a = ${formatearMarca(limites[0])}`,
        "grafica-etiqueta-intervalo",
        "start"
      );
    }
    if (dentroDeVista(limites[1], vista.xMin, vista.xMax)) {
      agregarTexto(
        documento,
        trazado,
        xEnSvg(limites[1]) - 4,
        yEtiquetaLimite,
        `b = ${formatearMarca(limites[1])}`,
        "grafica-etiqueta-intervalo",
        "end"
      );
    }

    if (dentroDeVista(0, vista.yMin, vista.yMax)) {
      const tramoParaEtiqueta = tramosExteriores.find(
        (tramo) => (tramo.fin - tramo.inicio) / (vista.xMax - vista.xMin) *
          anchoTrazado >= 180
      );
      if (tramoParaEtiqueta) {
        const x = xEnSvg((tramoParaEtiqueta.inicio + tramoParaEtiqueta.fin) / 2);
        agregarTexto(
          documento,
          trazado,
          x,
          yEnSvg(0) - 8,
          "fuera del sólido: A(x) = 0",
          "grafica-etiqueta-fuera",
          "middle"
        );
      }
    }

    const puntoEtiqueta = puntos[Math.floor(puntos.length * 0.68)];
    agregarTexto(
      documento,
      trazado,
      xEnSvg(puntoEtiqueta.x) + 7,
      yEnSvg(puntoEtiqueta.y) - 9,
      "A(x)",
      "grafica-etiqueta-curva",
      "start"
    );

    lineaGuiaCorte = crearElementoSvg(documento, "line", {
      stroke: "#6C757D",
      "stroke-width": 1.5,
      "stroke-dasharray": "3 4",
      "pointer-events": "none",
      class: "grafica-guia-corte"
    });
    lineaCorte = crearElementoSvg(documento, "line", {
      y1: areaTrazado.arriba,
      y2: areaTrazado.abajo,
      stroke: "#B26A00",
      "stroke-width": 2,
      "stroke-dasharray": "5 5",
      class: "grafica-linea-corte"
    });
    asaCorte = crearElementoSvg(documento, "circle", {
      r: 16,
      fill: "transparent",
      "pointer-events": "all",
      "aria-hidden": "true",
      class: "grafica-punto-corte-agarre"
    });
    puntoCorte = crearElementoSvg(documento, "circle", {
      r: 5.5,
      fill: "#1F4E8C",
      stroke: "#FFFFFF",
      "stroke-width": 2,
      "pointer-events": "none",
      "aria-hidden": "true",
      class: "grafica-punto-corte"
    });
    asaCorte.addEventListener("pointerdown", iniciarArrastrePunto);
    asaCorte.addEventListener("pointermove", continuarArrastrePunto);
    asaCorte.addEventListener("pointerup", (evento) => {
      terminarArrastrePunto(evento, true);
    });
    asaCorte.addEventListener("pointercancel", (evento) => {
      terminarArrastrePunto(evento, false);
    });
    asaCorte.addEventListener("dblclick", (evento) => {
      evento.stopPropagation();
      evento.preventDefault();
    });
    trazado.append(lineaGuiaCorte, lineaCorte, asaCorte, puntoCorte);
    actualizarPosicionCorte();
  }

  function establecerVista(nuevaVista) {
    vista = limitarVista(nuevaVista, vistaBase, limites, maximo);
    redibujar();
  }

  function asegurarPuntoVisible(x, y) {
    const margenX = 16 * (vista.xMax - vista.xMin) / anchoTrazado;
    const margenY = 16 * (vista.yMax - vista.yMin) / altoTrazado;
    let dx = 0;
    let dy = 0;

    if (x < vista.xMin + margenX) {
      dx = x - (vista.xMin + margenX);
    } else if (x > vista.xMax - margenX) {
      dx = x - (vista.xMax - margenX);
    }
    if (y < vista.yMin + margenY) {
      dy = y - (vista.yMin + margenY);
    } else if (y > vista.yMax - margenY) {
      dy = y - (vista.yMax - margenY);
    }

    if (dx !== 0 || dy !== 0) {
      establecerVista(desplazar(vista, dx, dy));
    }
  }

  function acercar(factor, anclaX, anclaY) {
    establecerVista(acercarEn(vista, factor, anclaX, anclaY));
  }

  function restablecer() {
    vista = limitarVista(vistaBase, vistaBase, limites, maximo);
    redibujar();
  }

  function cambiarCorte(nuevaPosicion) {
    corte = nuevaPosicion;
    actualizarPosicionCorte();
  }

  svg.addEventListener("wheel", (evento) => {
    const coordenadas = coordenadasSvg(evento);
    if (!dentroDelTrazado(coordenadas) || evento.deltaY === 0) {
      return;
    }
    evento.preventDefault();
    const ancla = datosEnSvg(coordenadas);
    acercar(evento.deltaY < 0 ? 0.85 : 1.15, ancla.x, ancla.y);
  }, { passive: false });

  let arrastre = null;
  svg.addEventListener("pointerdown", (evento) => {
    if (evento.button !== 0) {
      return;
    }
    const coordenadas = coordenadasSvg(evento);
    if (!dentroDelTrazado(coordenadas)) {
      return;
    }
    arrastre = {
      id: evento.pointerId,
      x: coordenadas.x,
      y: coordenadas.y,
      vista: { ...vista }
    };
    if (typeof svg.setPointerCapture === "function") {
      svg.setPointerCapture(evento.pointerId);
    }
    svg.classList.add("grafica-arrastrando");
    evento.preventDefault();
  });
  svg.addEventListener("pointermove", (evento) => {
    if (!arrastre || evento.pointerId !== arrastre.id) {
      return;
    }
    const coordenadas = coordenadasSvg(evento);
    if (!coordenadas) {
      return;
    }
    const dx = (arrastre.x - coordenadas.x) / anchoTrazado *
      (arrastre.vista.xMax - arrastre.vista.xMin);
    const dy = (coordenadas.y - arrastre.y) / altoTrazado *
      (arrastre.vista.yMax - arrastre.vista.yMin);
    establecerVista(desplazar(arrastre.vista, dx, dy));
  });
  function terminarArrastre(evento) {
    if (!arrastre || evento.pointerId !== arrastre.id) {
      return;
    }
    if (typeof svg.hasPointerCapture === "function" &&
        svg.hasPointerCapture(evento.pointerId) &&
        typeof svg.releasePointerCapture === "function") {
      svg.releasePointerCapture(evento.pointerId);
    }
    arrastre = null;
    svg.classList.remove("grafica-arrastrando");
  }
  svg.addEventListener("pointerup", terminarArrastre);
  svg.addEventListener("pointercancel", terminarArrastre);
  svg.addEventListener("dblclick", (evento) => {
    evento.preventDefault();
    restablecer();
  });

  redibujar();
  return {
    svg,
    limites,
    vistaBase,
    xEnSvg,
    yEnSvg,
    cambiarCorte,
    establecerVista,
    asegurarPuntoVisible,
    acercar,
    restablecer,
    obtenerVista: () => ({ ...vista })
  };
}

function copiarEstado(estado) {
  return {
    id: estado.id,
    medidas: { ...estado.medidas },
    valido: estado.valido
  };
}

export function iniciarGrafica(raiz, panel, obtenerEstado) {
  if (!raiz || typeof raiz.addEventListener !== "function") {
    throw new TypeError("Se necesita la raíz de la aplicación de sólidos.");
  }
  if (!panel || typeof panel.replaceChildren !== "function") {
    throw new TypeError("Se necesita el panel Perfil A(x).");
  }
  if (typeof obtenerEstado !== "function") {
    throw new TypeError("Se necesita la función para obtener el estado del sólido.");
  }

  const documento = panel.ownerDocument;
  const titulo = crearElemento(documento, "h3", "titulo-grafica-perfil");
  const apoyo = crearElemento(
    documento,
    "p",
    "apoyo-grafica-perfil",
    "El volumen es el área bajo la curva de las secciones."
  );
  const mensaje = crearElemento(documento, "p", "mensaje-grafica-invalida");
  mensaje.setAttribute("role", "status");
  mensaje.hidden = true;

  const contenedorSvg = crearElemento(documento, "div", "contenedor-grafica-svg");
  contenedorSvg.tabIndex = 0;
  contenedorSvg.setAttribute("role", "group");
  contenedorSvg.setAttribute("aria-label", "Gráfica interactiva del perfil A(x)");

  const controlesVista = crearElemento(documento, "div", "controles-vista-grafica");
  controlesVista.setAttribute("role", "group");
  controlesVista.setAttribute("aria-label", "Controles de la gráfica");
  const botonAcercar = crearBotonVista(documento, "+", "Acercar", "boton-vista-grafica");
  const botonAlejar = crearBotonVista(documento, "−", "Alejar", "boton-vista-grafica");
  const botonRestablecer = crearBotonVista(
    documento,
    "⌂",
    "Restablecer vista",
    "boton-vista-grafica"
  );
  controlesVista.append(botonAcercar, botonAlejar, botonRestablecer);

  const leyenda = crearElemento(documento, "ul", "leyenda-grafica");
  leyenda.setAttribute("aria-hidden", "false");
  const elementosLeyenda = [
    ["muestra-area", "Área bajo la curva = volumen"],
    ["muestra-curva", "A(x)"],
    ["muestra-corte", "Corte x"]
  ];
  for (const [claseMuestra, texto] of elementosLeyenda) {
    const elemento = crearElemento(documento, "li", "elemento-leyenda-grafica");
    const muestra = crearElemento(documento, "span", `muestra-leyenda ${claseMuestra}`);
    muestra.setAttribute("aria-hidden", "true");
    elemento.append(muestra, documento.createTextNode(texto));
    leyenda.append(elemento);
  }
  const resumen = crearElemento(documento, "p", "resumen-grafica-perfil");
  const notaPerfil = crearElemento(documento, "p", "nota-perfil-grafica");
  const controlCorte = crearElemento(documento, "div", "control-corte");
  const idControl = `${raiz.id || "app-solidos"}-corte`;
  const etiquetaCorte = crearElemento(documento, "label", "etiqueta-corte", "Corte x (cm)");
  etiquetaCorte.htmlFor = idControl;
  const deslizadorCorte = crearElemento(documento, "input", "deslizador-corte");
  deslizadorCorte.id = idControl;
  deslizadorCorte.type = "range";
  const salidaCorte = crearElemento(documento, "output", "salida-corte");
  salidaCorte.htmlFor = idControl;
  salidaCorte.setAttribute("aria-live", "polite");
  controlCorte.append(etiquetaCorte, deslizadorCorte, salidaCorte);

  panel.replaceChildren(
    titulo,
    apoyo,
    mensaje,
    contenedorSvg,
    leyenda,
    resumen,
    notaPerfil,
    controlCorte
  );

  let ultimoEstadoValido = null;
  let graficaActual = null;
  let limitesActuales = null;
  let corteActual = 0;

  function actualizarCorte(x, asegurarVisible = false) {
    if (!ultimoEstadoValido || !limitesActuales || !graficaActual) {
      return;
    }

    let posicion = Math.min(limitesActuales[1], Math.max(limitesActuales[0], x));
    deslizadorCorte.value = String(posicion);
    posicion = Math.min(
      limitesActuales[1],
      Math.max(limitesActuales[0], parsearNumero(deslizadorCorte.value))
    );
    const area = areaSeccion(ultimoEstadoValido.id, posicion, ultimoEstadoValido.medidas);
    graficaActual.cambiarCorte(posicion);
    if (asegurarVisible) {
      graficaActual.asegurarPuntoVisible(posicion, area);
    }
    corteActual = posicion;
    salidaCorte.textContent =
      `x = ${formatearNumero(posicion)} cm → A(x) = ${formatearNumero(area)} cm²`;
  }

  function actualizar(estado) {
    if (!estado || !solidos[estado.id]) {
      throw new RangeError("El estado recibido no identifica un sólido válido.");
    }

    if (!estado.valido) {
      mensaje.textContent = "Corrige las medidas para ver la gráfica actualizada";
      mensaje.hidden = false;
      if (!ultimoEstadoValido) {
        contenedorSvg.hidden = true;
        resumen.hidden = true;
        controlCorte.hidden = true;
      }
      return;
    }

    mensaje.textContent = "";
    mensaje.hidden = true;
    contenedorSvg.hidden = false;
    resumen.hidden = false;
    controlCorte.hidden = false;
    ultimoEstadoValido = copiarEstado(estado);

    const complementoNombre = nombresConArticulo[estado.id];
    titulo.textContent = `Perfil A(x) ${complementoNombre}`;
    const identificador = (raiz.id || "app-solidos").replace(/[^a-zA-Z0-9_-]/g, "-");
    graficaActual = construirGrafica(
      documento,
      estado.id,
      estado.medidas,
      identificador,
      actualizarCorte
    );
    limitesActuales = graficaActual.limites;
    contenedorSvg.replaceChildren(controlesVista, graficaActual.svg);

    const volumen = volumenSolido(estado.id, estado.medidas);
    resumen.textContent =
      `V = área bajo la curva = ${formatearNumero(volumen)} cm³`;
    notaPerfil.textContent = solidos[estado.id].notaPerfil;
    deslizadorCorte.min = String(graficaActual.limites[0]);
    deslizadorCorte.max = String(graficaActual.limites[1]);
    deslizadorCorte.step =
      String((graficaActual.limites[1] - graficaActual.limites[0]) / 200);
    corteActual = (graficaActual.limites[0] + graficaActual.limites[1]) / 2;
    deslizadorCorte.value = String(corteActual);
    actualizarCorte(parsearNumero(deslizadorCorte.value));
  }

  function acercarDesdeCentro(factor) {
    if (!graficaActual) {
      return;
    }
    const vista = graficaActual.obtenerVista();
    graficaActual.acercar(
      factor,
      (vista.xMin + vista.xMax) / 2,
      (vista.yMin + vista.yMax) / 2
    );
    actualizarCorte(corteActual);
  }

  botonAcercar.addEventListener("click", () => acercarDesdeCentro(0.8));
  botonAlejar.addEventListener("click", () => acercarDesdeCentro(1.25));
  botonRestablecer.addEventListener("click", () => {
    if (graficaActual) {
      graficaActual.restablecer();
      actualizarCorte(corteActual);
    }
  });

  contenedorSvg.addEventListener("keydown", (evento) => {
    if (evento.target !== contenedorSvg || !graficaActual) {
      return;
    }
    const vista = graficaActual.obtenerVista();
    const ancho = vista.xMax - vista.xMin;
    const alto = vista.yMax - vista.yMin;
    if (evento.key === "ArrowLeft") {
      graficaActual.establecerVista(desplazar(vista, -ancho * 0.1, 0));
    } else if (evento.key === "ArrowRight") {
      graficaActual.establecerVista(desplazar(vista, ancho * 0.1, 0));
    } else if (evento.key === "ArrowUp") {
      graficaActual.establecerVista(desplazar(vista, 0, alto * 0.1));
    } else if (evento.key === "ArrowDown") {
      graficaActual.establecerVista(desplazar(vista, 0, -alto * 0.1));
    } else if (evento.key === "+" || evento.key === "=") {
      acercarDesdeCentro(0.8);
    } else if (evento.key === "-") {
      acercarDesdeCentro(1.25);
    } else if (evento.key === "0") {
      graficaActual.restablecer();
      actualizarCorte(corteActual);
    } else {
      return;
    }
    evento.preventDefault();
    actualizarCorte(corteActual);
  });

  deslizadorCorte.addEventListener("input", () => {
    actualizarCorte(parsearNumero(deslizadorCorte.value), true);
  });

  actualizar(obtenerEstado());
  raiz.addEventListener("solido-cambio", (evento) => {
    actualizar(evento.detail);
  });
}
