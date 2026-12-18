export function partirCursivas(texto) {
  if (typeof texto !== "string") {
    throw new TypeError("El texto debe ser una cadena.");
  }

  const partes = [];
  const patron = /\*([^*]+)\*/g;
  let inicio = 0;
  let coincidencia;

  while ((coincidencia = patron.exec(texto)) !== null) {
    if (coincidencia.index > inicio) {
      partes.push({ texto: texto.slice(inicio, coincidencia.index), cursiva: false });
    }
    partes.push({ texto: coincidencia[1], cursiva: true });
    inicio = patron.lastIndex;
  }

  if (inicio < texto.length || partes.length === 0) {
    partes.push({ texto: texto.slice(inicio), cursiva: false });
  }
  return partes;
}

export function agregarTextoConCursivas(elemento, texto) {
  if (!elemento || typeof elemento.append !== "function" || !elemento.ownerDocument) {
    throw new TypeError("Se necesita un elemento del documento para agregar el texto.");
  }

  for (const parte of partirCursivas(texto)) {
    if (parte.cursiva) {
      const enfasis = elemento.ownerDocument.createElement("em");
      enfasis.append(elemento.ownerDocument.createTextNode(parte.texto));
      elemento.append(enfasis);
    } else {
      elemento.append(elemento.ownerDocument.createTextNode(parte.texto));
    }
  }
}
