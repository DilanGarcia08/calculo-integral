import { etapas, legado, resumen, videos } from "./datos/linea-tiempo.js";
import { agregarTextoConCursivas } from "./texto.js";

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

function crearEtapas(documento, contenedor) {
  const seccion = crearElemento(documento, "section", "seccion-contenido historico-etapas");
  seccion.append(crearElemento(documento, "h3", "", "Etapas en el tiempo"));

  const lista = crearElemento(documento, "div", "lista-etapas");
  for (const etapa of etapas) {
    const tarjeta = crearElemento(documento, "article", "tarjeta-etapa");
    tarjeta.append(crearElemento(documento, "h4", "titulo-etapa", `Etapa ${etapa.numero}: ${etapa.titulo}`));

    const texto = crearElemento(documento, "div", "texto-etapa");
    const queSeTenia = crearElemento(documento, "p");
    agregarTextoConCursivas(queSeTenia, etapa.queSeTenia);
    texto.append(queSeTenia);
    texto.append(crearElemento(documento, "p", "etiqueta-protagonistas", "Protagonistas:"));
    const protagonistas = crearElemento(documento, "ul", "lista-protagonistas");
    for (const protagonista of etapa.protagonistas) {
      protagonistas.append(crearElemento(documento, "li", "", protagonista));
    }
    texto.append(protagonistas);

    const figura = crearElemento(documento, "figure", "figura-etapa");
    const imagen = crearElemento(documento, "img", "imagen-etapa");
    imagen.src = etapa.imagen;
    imagen.alt = etapa.alt;
    imagen.width = 1344;
    imagen.height = 756;
    imagen.loading = "lazy";
    imagen.decoding = "async";
    const pie = crearElemento(documento, "figcaption", "", etapa.pie);
    if (etapa.credito) {
      pie.append(documento.createTextNode(" "));
      pie.append(crearElemento(documento, "span", "credito-imagen", `Crédito: ${etapa.credito}`));
    }
    figura.append(imagen, pie);

    tarjeta.append(texto, figura);
    lista.append(tarjeta);
  }
  seccion.append(lista);
  contenedor.append(seccion);
}

function crearResumen(documento, contenedor) {
  const seccion = crearElemento(documento, "section", "seccion-contenido resumen-cronologico");
  seccion.append(crearElemento(documento, "h3", "", "Resumen cronológico"));

  const desplazamiento = crearElemento(documento, "div", "contenedor-tabla-cronologica");
  desplazamiento.tabIndex = 0;
  desplazamiento.setAttribute("role", "region");
  desplazamiento.setAttribute("aria-label", "Tabla del resumen cronológico");

  const tabla = crearElemento(documento, "table", "tabla-cronologica");
  tabla.append(crearElemento(documento, "caption", "", "Resumen cronológico de la historia del cálculo integral"));
  const encabezados = ["Fecha aproximada", "Hito", "Protagonista"];
  const cabecera = crearElemento(documento, "thead");
  const filaCabecera = crearElemento(documento, "tr");
  for (const encabezado of encabezados) {
    const celda = crearElemento(documento, "th", "", encabezado);
    celda.scope = "col";
    filaCabecera.append(celda);
  }
  cabecera.append(filaCabecera);

  const cuerpo = crearElemento(documento, "tbody");
  for (const hito of resumen) {
    const fila = crearElemento(documento, "tr");
    fila.append(
      crearElemento(documento, "td", "", hito.fecha),
      crearElemento(documento, "td", "", hito.hito),
      crearElemento(documento, "td", "", hito.protagonista)
    );
    cuerpo.append(fila);
  }
  tabla.append(cabecera, cuerpo);
  desplazamiento.append(tabla);
  seccion.append(desplazamiento);
  contenedor.append(seccion);
}

function crearLegado(documento, contenedor) {
  const seccion = crearElemento(documento, "section", "seccion-contenido seccion-legado");
  seccion.append(crearElemento(documento, "h3", "", "Legado del cálculo"));

  const tarjetas = crearElemento(documento, "div", "tarjetas-legado");
  for (const area of legado) {
    const tarjeta = crearElemento(documento, "article", "tarjeta-legado");
    tarjeta.append(
      crearElemento(documento, "h4", "", area.area),
      crearElemento(documento, "p", "texto-legado", area.texto)
    );
    tarjetas.append(tarjeta);
  }
  seccion.append(tarjetas);
  contenedor.append(seccion);
}

function crearVideos(documento, contenedor) {
  const seccion = crearElemento(documento, "section", "seccion-contenido seccion-videos");
  seccion.append(crearElemento(documento, "h3", "", "Videos recomendados"));

  const lista = crearElemento(documento, "ul", "lista-videos");
  for (const video of videos) {
    const elemento = crearElemento(documento, "li", "video-recomendado");
    const enlace = crearElemento(documento, "a", "", video.titulo);
    enlace.href = video.url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    elemento.append(enlace);

    if (video.descripcion) {
      elemento.append(crearElemento(documento, "p", "descripcion-video", video.descripcion));
    }
    elemento.append(crearElemento(
      documento,
      "span",
      "indicacion-video",
      "(YouTube, se abre en una pestaña nueva)"
    ));
    lista.append(elemento);
  }
  seccion.append(lista);
  contenedor.append(seccion);
}

export function iniciarLineaTiempo(contenedor) {
  if (!contenedor || typeof contenedor.replaceChildren !== "function") {
    throw new TypeError("Se necesita el contenedor de la línea de tiempo.");
  }

  const documento = contenedor.ownerDocument;
  contenedor.replaceChildren();
  crearEtapas(documento, contenedor);
  crearResumen(documento, contenedor);
  crearLegado(documento, contenedor);
  crearVideos(documento, contenedor);

  const ventana = documento.defaultView;
  if (ventana && typeof ventana.renderMathInElement === "function") {
    ventana.renderMathInElement(contenedor, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      throwOnError: false
    });
  }
}
