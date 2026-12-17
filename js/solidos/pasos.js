import { solidos } from "./definiciones.js";
import { formatearNumero, volumenSolido } from "./calculos.js";

const nombresConArticulo = {
  cubo: "del cubo",
  ortoedro: "del ortoedro",
  cilindro: "del cilindro",
  cono: "del cono",
  esfera: "de la esfera",
  piramide: "de la pirámide"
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

function dibujarTex(tex, elemento, ventana, displayMode) {
  elemento.replaceChildren();
  if (ventana.katex && typeof ventana.katex.render === "function") {
    ventana.katex.render(tex, elemento, {
      throwOnError: false,
      displayMode
    });
  } else {
    elemento.textContent = tex;
  }
}

export function iniciarPasos(raiz, panel, obtenerEstado) {
  if (!raiz || typeof raiz.addEventListener !== "function") {
    throw new TypeError("Se necesita la raíz de la aplicación de sólidos.");
  }
  if (!panel || typeof panel.replaceChildren !== "function") {
    throw new TypeError("Se necesita el panel de la pestaña Integral.");
  }
  if (typeof obtenerEstado !== "function") {
    throw new TypeError("Se necesita la función para obtener el estado del sólido.");
  }

  const documento = panel.ownerDocument;
  const ventana = documento.defaultView;
  const titulo = crearElemento(documento, "h3", "titulo-pasos-integral");
  const introduccion = crearElemento(
    documento,
    "p",
    "introduccion-pasos-integral",
    "Para cada sólido el planteamiento es el mismo: V = ∫ A(x) dx. Solo cambia A(x) y los límites."
  );
  const lista = crearElemento(documento, "ol", "lista-pasos-integral");
  lista.setAttribute("aria-label", "Desarrollo simbólico de la integral");

  const bloqueMedidas = crearElemento(documento, "section", "bloque-medidas-integral");
  bloqueMedidas.setAttribute("aria-live", "polite");
  bloqueMedidas.append(crearElemento(documento, "h4", "", "Con tus medidas"));
  const formulaNumerica = crearElemento(documento, "div", "formula-numerica-integral");
  const resultado = crearElemento(documento, "p", "resultado-integral");
  const notaArea = crearElemento(documento, "p", "nota-area-integral");
  const textoNotaInicio = documento.createTextNode("El área total se obtiene con la fórmula S = ");
  const formulaArea = crearElemento(documento, "span", "formula-area-integral");
  const textoNotaFin = documento.createTextNode(", no con integral.");
  notaArea.append(textoNotaInicio, formulaArea, textoNotaFin);
  bloqueMedidas.append(formulaNumerica, resultado, notaArea);

  panel.replaceChildren(titulo, introduccion, lista, bloqueMedidas);

  let idPasosRenderizados = null;

  function dibujarPasos(id) {
    const solido = solidos[id];
    if (!solido) {
      throw new RangeError(`Sólido desconocido: ${id}`);
    }

    titulo.textContent = `Volumen ${nombresConArticulo[id]} con una integral`;
    lista.replaceChildren();

    for (const paso of solido.pasos) {
      const elementoPaso = crearElemento(documento, "li", "paso-integral");
      const encabezado = crearElemento(documento, "h4", "titulo-paso-integral");
      const separador = paso.titulo.indexOf(" ");
      const numero = crearElemento(
        documento,
        "span",
        "numero-paso-integral",
        paso.titulo.slice(0, separador + 1)
      );
      numero.setAttribute("aria-hidden", "true");
      encabezado.append(numero, documento.createTextNode(paso.titulo.slice(separador + 1)));

      const texto = crearElemento(documento, "p", "texto-paso-integral", paso.texto);
      const formula = crearElemento(documento, "div", "formula-paso-integral");
      dibujarTex(paso.tex, formula, ventana, true);
      elementoPaso.append(encabezado, texto, formula);
      lista.append(elementoPaso);
    }

    dibujarTex(solido.formulaArea, formulaArea, ventana, false);
    idPasosRenderizados = id;
  }

  function actualizarMedidas(estado) {
    if (!estado.valido) {
      formulaNumerica.replaceChildren();
      resultado.textContent = "Corrige las medidas para ver el resultado numérico";
      return;
    }

    const solido = solidos[estado.id];
    dibujarTex(solido.reemplazoVolumen(estado.medidas), formulaNumerica, ventana, true);
    resultado.textContent =
      `V ≈ ${formatearNumero(volumenSolido(estado.id, estado.medidas), 2)} cm³`;
  }

  function actualizar(estado) {
    if (!estado || !solidos[estado.id]) {
      throw new RangeError("El estado recibido no identifica un sólido válido.");
    }

    if (estado.id !== idPasosRenderizados) {
      dibujarPasos(estado.id);
    }
    actualizarMedidas(estado);
  }

  actualizar(obtenerEstado());
  raiz.addEventListener("solido-cambio", (evento) => {
    actualizar(evento.detail);
  });
}
