import { matematicos } from "./datos/matematicos.js";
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

function crearIndice(documento, contenedor) {
  const navegacion = crearElemento(documento, "nav", "indice-matematicos");
  navegacion.setAttribute("aria-label", "Matemáticos");
  const lista = crearElemento(documento, "ul", "lista-indice-matematicos");

  for (const matematico of matematicos) {
    const elemento = crearElemento(documento, "li");
    const enlace = crearElemento(documento, "a", "", matematico.nombre);
    enlace.href = `#mat-${matematico.id}`;
    elemento.append(enlace);
    lista.append(elemento);
  }
  navegacion.append(lista);
  contenedor.append(navegacion);
}

function crearTarjeta(documento, matematico) {
  const tarjeta = crearElemento(documento, "article", "tarjeta-matematico");
  tarjeta.id = `mat-${matematico.id}`;

  const figura = crearElemento(documento, "figure", "figura-matematico");
  const marco = crearElemento(documento, "div", "marco-imagen-matematico");
  const imagen = crearElemento(documento, "img", "imagen-matematico");
  imagen.src = matematico.imagen;
  imagen.alt = matematico.alt;
  imagen.width = matematico.ancho;
  imagen.height = matematico.alto;
  imagen.loading = "lazy";
  imagen.decoding = "async";
  imagen.style.setProperty("--posicion", matematico.posicion);
  marco.append(imagen);
  figura.append(marco);
  if (matematico.credito) {
    figura.append(crearElemento(documento, "figcaption", "credito-matematico", `Crédito: ${matematico.credito}`));
  }

  const nombre = crearElemento(documento, "h3", "nombre-matematico", matematico.nombre);
  const fechas = crearElemento(documento, "p", "fechas-matematico", matematico.fechas);
  const biografia = crearElemento(documento, "p", "biografia-matematico");
  agregarTextoConCursivas(biografia, matematico.biografia);
  const aporte = crearElemento(documento, "p", "aporte-matematico");
  aporte.append(crearElemento(documento, "strong", "", "Aporte clave: "));
  agregarTextoConCursivas(aporte, matematico.aporte);

  tarjeta.append(figura, nombre, fechas, biografia, aporte);
  if (typeof matematico.enlace === "string" && matematico.enlace.trim()) {
    const pie = crearElemento(documento, "div", "tarjeta-enlace");
    const enlace = crearElemento(documento, "a", "", "Más información en Wikipedia");
    enlace.href = matematico.enlace.trim();
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";

    const icono = crearElemento(documento, "span", "", "↗");
    icono.setAttribute("aria-hidden", "true");
    const textoAccesible = crearElemento(
      documento,
      "span",
      "solo-lectores",
      ` sobre ${matematico.nombre} (se abre en una pestaña nueva)`
    );
    enlace.append(icono, textoAccesible);
    pie.append(enlace);
    tarjeta.append(pie);
  }
  return tarjeta;
}

export function iniciarMatematicos(contenedor) {
  if (!contenedor || typeof contenedor.replaceChildren !== "function") {
    throw new TypeError("Se necesita el contenedor de matemáticos.");
  }

  const documento = contenedor.ownerDocument;
  contenedor.replaceChildren();
  crearIndice(documento, contenedor);

  const tarjetas = crearElemento(documento, "div", "cuadricula-matematicos");
  for (const matematico of matematicos) {
    tarjetas.append(crearTarjeta(documento, matematico));
  }
  contenedor.append(tarjetas);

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
