function anchoDe(vista) {
  return vista.xMax - vista.xMin;
}

function altoDe(vista) {
  return vista.yMax - vista.yMin;
}

function centroDe(inferior, superior) {
  return (inferior + superior) / 2;
}

export function vistaInicial(limites, maximoY) {
  const [a, b] = limites;
  const longitud = b - a;
  const altura = maximoY > 0 ? maximoY : 1;

  return {
    xMin: a - 0.25 * longitud,
    xMax: b + 0.25 * longitud,
    yMin: -0.12 * altura,
    yMax: 1.2 * altura
  };
}

export function acercarEn(vista, factor, xAncla, yAncla) {
  return {
    xMin: xAncla - (xAncla - vista.xMin) * factor,
    xMax: xAncla + (vista.xMax - xAncla) * factor,
    yMin: yAncla - (yAncla - vista.yMin) * factor,
    yMax: yAncla + (vista.yMax - yAncla) * factor
  };
}

export function desplazar(vista, dx, dy) {
  return {
    xMin: vista.xMin + dx,
    xMax: vista.xMax + dx,
    yMin: vista.yMin + dy,
    yMax: vista.yMax + dy
  };
}

export function limitarVista(vista, base, limites, maximoY) {
  const anchoBase = anchoDe(base);
  const altoBase = altoDe(base);
  const ancho = Math.min(20 * anchoBase, Math.max(0.05 * anchoBase, anchoDe(vista)));
  const alto = Math.min(20 * altoBase, Math.max(0.05 * altoBase, altoDe(vista)));
  const centroX = centroDe(vista.xMin, vista.xMax);
  const centroY = centroDe(vista.yMin, vista.yMax);
  const [a, b] = limites;
  const alturaSolido = Math.max(0, maximoY);
  let xMin = centroX - ancho / 2;
  let xMax = centroX + ancho / 2;
  let yMin = centroY - alto / 2;
  let yMax = centroY + alto / 2;

  if (xMax < a) {
    const ajuste = a - xMax;
    xMin += ajuste;
    xMax += ajuste;
  } else if (xMin > b) {
    const ajuste = b - xMin;
    xMin += ajuste;
    xMax += ajuste;
  }

  if (yMax < 0) {
    const ajuste = -yMax;
    yMin += ajuste;
    yMax += ajuste;
  } else if (yMin > alturaSolido) {
    const ajuste = alturaSolido - yMin;
    yMin += ajuste;
    yMax += ajuste;
  }

  return { xMin, xMax, yMin, yMax };
}
