import { iniciarLineaTiempo } from "./linea-tiempo.js";
import { iniciarGrafica } from "./solidos/grafica.js";
import { iniciarMatematicos } from "./matematicos.js";
import { iniciarNotas } from "./notas/ui.js";
import { iniciarPasos } from "./solidos/pasos.js";
import { iniciarUI, obtenerEstado } from "./solidos/ui.js";

const secciones = [...document.querySelectorAll("main section[data-seccion]")];
const menuEnlaces = document.querySelector("#menu-enlaces");
const tablaContenido = document.querySelector(".tabla-contenido");
const botonMenu = document.querySelector(".menu-alternar");
const consultaEscritorio = window.matchMedia("(min-width: 48rem)");

function crearEnlace(seccion, numero) {
  const encabezado = seccion.querySelector("h2");
  if (!encabezado) {
    return null;
  }

  const enlace = document.createElement("a");
  enlace.href = `#${seccion.id}`;
  enlace.textContent = `${numero}. ${encabezado.textContent.trim()}`;
  enlace.dataset.destino = seccion.id;
  return enlace;
}

secciones.forEach((seccion, indice) => {
  const enlaceMenu = crearEnlace(seccion, indice + 1);
  const enlaceTabla = crearEnlace(seccion, indice + 1);
  if (!enlaceMenu || !enlaceTabla) {
    return;
  }

  const elementoMenu = document.createElement("li");
  elementoMenu.append(enlaceMenu);
  menuEnlaces.append(elementoMenu);

  const elementoTabla = document.createElement("li");
  elementoTabla.append(enlaceTabla);
  tablaContenido.append(elementoTabla);
});

function actualizarMenuAbierto(abierto) {
  const menuVisible = consultaEscritorio.matches || abierto;
  botonMenu.setAttribute("aria-expanded", String(menuVisible));
  menuEnlaces.hidden = !menuVisible;
}

actualizarMenuAbierto(consultaEscritorio.matches);

botonMenu.addEventListener("click", () => {
  actualizarMenuAbierto(botonMenu.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && !consultaEscritorio.matches &&
      botonMenu.getAttribute("aria-expanded") === "true") {
    actualizarMenuAbierto(false);
    botonMenu.focus();
  }
});

menuEnlaces.addEventListener("click", (evento) => {
  const enlace = evento.target.closest("a");
  if (!enlace || consultaEscritorio.matches) {
    return;
  }

  actualizarMenuAbierto(false);
  const destino = document.getElementById(enlace.dataset.destino);
  const encabezado = destino && destino.querySelector("h2");
  if (encabezado) {
    encabezado.tabIndex = -1;
    window.setTimeout(() => encabezado.focus({ preventScroll: true }), 0);
  }
});

function actualizarSeccionActual(id) {
  document.querySelectorAll("[data-destino]").forEach((enlace) => {
    if (enlace.dataset.destino === id) {
      enlace.setAttribute("aria-current", "true");
    } else {
      enlace.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    const visibles = entradas
      .filter((entrada) => entrada.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

    if (visibles.length > 0) {
      actualizarSeccionActual(visibles[0].target.id);
    }
  }, {
    rootMargin: "-15% 0px -65% 0px",
    threshold: 0
  });

  secciones.forEach((seccion) => observador.observe(seccion));
}

function actualizarDisposicionMenu() {
  actualizarMenuAbierto(consultaEscritorio.matches);
}

if (typeof consultaEscritorio.addEventListener === "function") {
  consultaEscritorio.addEventListener("change", actualizarDisposicionMenu);
} else {
  consultaEscritorio.addListener(actualizarDisposicionMenu);
}

iniciarLineaTiempo(document.querySelector("#linea-tiempo-contenido"));
iniciarMatematicos(document.querySelector("#matematicos-contenido"));

const raizAplicacion = document.querySelector("#app-solidos");
if (raizAplicacion) {
  iniciarUI(raizAplicacion);
  iniciarPasos(raizAplicacion, document.querySelector("#panel-integral"), obtenerEstado);
  iniciarGrafica(raizAplicacion, document.querySelector("#panel-perfil"), obtenerEstado);
}

const raizNotas = document.querySelector("#app-notas");
if (raizNotas) {
  iniciarNotas(raizNotas);
}
