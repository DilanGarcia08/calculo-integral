import { solidos } from "./definiciones.js";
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

  return `Gráfica de A(x) para ${nombresParaDescripcion[id]}, de x = ${inicio} a x = ${fin} cm. ` +
    `${descripcionCurva} El área sombreada bajo la curva representa el volumen, ` +
    `${formatearNumero(volumen)} cm³.`;
}

function construirGrafica(documento, id, medidas, referenciaCorte) {
  const solido = solidos[id];
  const puntos = puntosPerfil(id, medidas, 100);
  const limites = limitesSolido(id, medidas);
  const maximo = maximoPerfil(puntos);
  const volumen = volumenSolido(id, medidas);
  const maximoEjeY = maximo > 0 ? maximo * 1.1 : 1;
  const dimensionesSvg = { ancho: 420, alto: 300 };
  const margenesGrafica = {
    izquierda: 58,
    superior: 14,
    derecha: 20,
    inferior: 54
  };
  const areaTrazado = {
    izquierda: margenesGrafica.izquierda,
    derecha: dimensionesSvg.ancho - margenesGrafica.derecha,
    arriba: margenesGrafica.superior,
    abajo: dimensionesSvg.alto - margenesGrafica.inferior
  };
  const separacionNumeroEjeY = 8;
  const anchoNumerosEjeY = 34;
  const centroEjeY = (areaTrazado.arriba + areaTrazado.abajo) / 2;
  const posicionTituloEjeY =
    (margenesGrafica.izquierda - separacionNumeroEjeY - anchoNumerosEjeY) / 2;
  const anchoTrazado = areaTrazado.derecha - areaTrazado.izquierda;
  const altoTrazado = areaTrazado.abajo - areaTrazado.arriba;
  const xEnSvg = (x) =>
    areaTrazado.izquierda + (x - limites[0]) / (limites[1] - limites[0]) * anchoTrazado;
  const yEnSvg = (y) => areaTrazado.abajo - y / maximoEjeY * altoTrazado;
  const ceroX = limites[0] <= 0 && limites[1] >= 0 ? xEnSvg(0) : areaTrazado.izquierda;
  const ceroY = yEnSvg(0);
  const marcasX = marcasEje(limites[0], limites[1], 5);
  const marcasY = marcasEje(0, maximoEjeY, 5);
  const prefijo = "grafica-perfil";
  const tituloId = `${prefijo}-titulo`;
  const descripcionId = `${prefijo}-descripcion`;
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
  svg.append(tituloSvg, descSvg);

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
  svg.append(cuadrilla);

  const poligono = [
    `${xEnSvg(puntos[0].x)},${ceroY}`,
    ...puntos.map((punto) => `${xEnSvg(punto.x)},${yEnSvg(punto.y)}`),
    `${xEnSvg(puntos[puntos.length - 1].x)},${ceroY}`
  ].join(" ");
  svg.append(crearElementoSvg(documento, "polygon", {
    points: poligono,
    fill: "#FDC82F",
    "fill-opacity": 0.55,
    stroke: "#B26A00",
    "stroke-width": 1.5
  }));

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
  svg.append(ejes);

  const trayectoria = puntos
    .map((punto) => `${xEnSvg(punto.x)},${yEnSvg(punto.y)}`)
    .join(" ");
  svg.append(crearElementoSvg(documento, "polyline", {
    points: trayectoria,
    fill: "none",
    stroke: "#1F4E8C",
    "stroke-width": 2.5,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }));

  const etiquetasEje = crearElementoSvg(documento, "g", {
    class: "grafica-etiquetas-eje",
    fill: "#1B1F24"
  });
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
  etiquetasEje.append(marcas);
  for (const marca of marcasXVisibles) {
    const x = xEnSvg(marca);
    agregarTexto(
      documento,
      etiquetasEje,
      x,
      areaTrazado.abajo + margenesGrafica.inferior * 0.4,
      formatearMarca(marca),
      "grafica-numero-eje",
      "middle"
    );
  }
  for (const marca of marcasY) {
    agregarTexto(
      documento,
      etiquetasEje,
      areaTrazado.izquierda - separacionNumeroEjeY,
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
    areaTrazado.abajo + margenesGrafica.inferior * 0.85,
    "x (cm)",
    "grafica-titulo-eje"
  );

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
  svg.append(etiquetasEje);

  const lineaCorte = crearElementoSvg(documento, "line", {
    y1: areaTrazado.arriba,
    y2: areaTrazado.abajo,
    stroke: "#B26A00",
    "stroke-width": 2,
    "stroke-dasharray": "5 5",
    class: "grafica-linea-corte"
  });
  const puntoCorte = crearElementoSvg(documento, "circle", {
    r: 5.5,
    fill: "#1F4E8C",
    stroke: "#FFFFFF",
    "stroke-width": 2,
    class: "grafica-punto-corte"
  });
  svg.append(lineaCorte, puntoCorte);

  referenciaCorte.linea = lineaCorte;
  referenciaCorte.punto = puntoCorte;

  const corteInicial = (limites[0] + limites[1]) / 2;
  const corte = Math.min(limites[1], Math.max(limites[0], corteInicial));
  return {
    svg,
    limites,
    corte,
    xEnSvg,
    yEnSvg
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
  let referenciasCorte = {
    linea: null,
    punto: null
  };
  let limitesActuales = null;

  function actualizarCorte(x) {
    if (!ultimoEstadoValido || !limitesActuales ||
        !referenciasCorte.linea || !referenciasCorte.punto) {
      return;
    }

    const posicion = Math.min(limitesActuales[1], Math.max(limitesActuales[0], x));
    const area = areaSeccion(ultimoEstadoValido.id, posicion, ultimoEstadoValido.medidas);
    const coordenadaX = referenciasCorte.xEnSvg(posicion);
    const coordenadaY = referenciasCorte.yEnSvg(area);
    referenciasCorte.linea.setAttribute("x1", String(coordenadaX));
    referenciasCorte.linea.setAttribute("x2", String(coordenadaX));
    referenciasCorte.punto.setAttribute("cx", String(coordenadaX));
    referenciasCorte.punto.setAttribute("cy", String(coordenadaY));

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
    const referenciasNuevas = {
      linea: null,
      punto: null
    };
    const grafica = construirGrafica(
      documento,
      estado.id,
      estado.medidas,
      referenciasNuevas
    );
    referenciasCorte = { ...referenciasNuevas, xEnSvg: grafica.xEnSvg, yEnSvg: grafica.yEnSvg };
    limitesActuales = grafica.limites;
    contenedorSvg.replaceChildren(grafica.svg);

    const volumen = volumenSolido(estado.id, estado.medidas);
    resumen.textContent =
      `V = área bajo la curva = ${formatearNumero(volumen)} cm³`;
    notaPerfil.textContent = solidos[estado.id].notaPerfil;
    deslizadorCorte.min = String(grafica.limites[0]);
    deslizadorCorte.max = String(grafica.limites[1]);
    deslizadorCorte.step = String((grafica.limites[1] - grafica.limites[0]) / 200);
    deslizadorCorte.value = String(grafica.corte);
    actualizarCorte(parsearNumero(deslizadorCorte.value));
  }

  deslizadorCorte.addEventListener("input", () => {
    actualizarCorte(parsearNumero(deslizadorCorte.value));
  });

  actualizar(obtenerEstado());
  raiz.addEventListener("solido-cambio", (evento) => {
    actualizar(evento.detail);
  });
}
