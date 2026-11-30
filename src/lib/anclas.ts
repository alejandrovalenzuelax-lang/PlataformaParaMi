export type Ancla = {
  parrafo: string;
  inicio: number;
  cita: string;
  anterior: string;
  posterior: string;
};

type Parrafo = { id: string; texto: string };

export function identificarParrafos(textos: string[]): Parrafo[] {
  const repetidos = new Map<string, number>();
  return textos.map((texto) => {
    let huella = 2166136261;
    for (const caracter of texto) {
      huella = Math.imul(huella ^ caracter.codePointAt(0)!, 16777619);
    }
    const clave = (huella >>> 0).toString(36);
    const indice = (repetidos.get(clave) ?? 0) + 1;
    repetidos.set(clave, indice);
    return { id: `parrafo-${clave}-${indice}`, texto };
  });
}

export function crearAncla(parrafo: Parrafo, inicio: number, fin: number): Ancla | undefined {
  const seleccion = parrafo.texto.slice(inicio, fin);
  const cita = seleccion.trim();
  if (!cita) return;
  const desde = inicio + seleccion.length - seleccion.trimStart().length;
  return {
    parrafo: parrafo.id,
    inicio: desde,
    cita,
    anterior: parrafo.texto.slice(Math.max(0, desde - 32), desde),
    posterior: parrafo.texto.slice(desde + cita.length, desde + cita.length + 32),
  };
}

export function ubicarAncla(ancla: Ancla, parrafos: Parrafo[]) {
  if (!ancla.cita) return;
  const original = parrafos.find(({ id }) => id === ancla.parrafo);
  if (original?.texto.slice(ancla.inicio, ancla.inicio + ancla.cita.length) === ancla.cita) {
    return { id: original.id, inicio: ancla.inicio, fin: ancla.inicio + ancla.cita.length };
  }

  const coincidencias = parrafos.flatMap(({ id, texto }) => {
    const resultados: { id: string; inicio: number; fin: number; puntos: number }[] = [];
    for (let inicio = texto.indexOf(ancla.cita); inicio >= 0; inicio = texto.indexOf(ancla.cita, inicio + 1)) {
      const fin = inicio + ancla.cita.length;
      const anterior = texto.slice(0, inicio).endsWith(ancla.anterior);
      const posterior = texto.slice(fin).startsWith(ancla.posterior);
      resultados.push({ id, inicio, fin, puntos: Number(anterior && !!ancla.anterior) + Number(posterior && !!ancla.posterior) });
    }
    return resultados;
  }).sort((a, b) => b.puntos - a.puntos);

  const primero = coincidencias[0];
  if (primero && primero.puntos !== coincidencias[1]?.puntos) {
    const { id, inicio, fin } = primero;
    return { id, inicio, fin };
  }
}

export function unirIntervalos(intervalos: { inicio: number; fin: number }[]) {
  const unidos: typeof intervalos = [];
  for (const { inicio, fin } of [...intervalos].sort((a, b) => a.inicio - b.inicio)) {
    const anterior = unidos.at(-1);
    if (anterior && inicio <= anterior.fin) anterior.fin = Math.max(anterior.fin, fin);
    else unidos.push({ inicio, fin });
  }
  return unidos;
}
