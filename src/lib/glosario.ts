export type EntradaGlosario = {
  id: string;
  termino: string;
  definicion: string;
  materia?: string;
  camino?: string;
  leccion: string;
};

const nombresCamino: Record<string, string> = {
  fundamentos: 'Fundamentos',
  fullstack: 'Fullstack',
  ml: 'Machine Learning',
  seguridad: 'Ciberseguridad',
};

export function etiquetaGrupo(entrada: Pick<EntradaGlosario, 'materia' | 'camino'>): string {
  if (entrada.materia) return entrada.materia;
  if (entrada.camino) return nombresCamino[entrada.camino] ?? entrada.camino;
  return 'General';
}

export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function ordenarGlosario(entradas: readonly EntradaGlosario[]): EntradaGlosario[] {
  return [...entradas].sort((a, b) => a.termino.localeCompare(b.termino, 'es-MX'));
}

export function filtrarGlosario(
  entradas: readonly EntradaGlosario[],
  consulta: string,
  grupo: string,
): EntradaGlosario[] {
  const q = normalizarTexto(consulta);
  return ordenarGlosario(
    entradas.filter((item) => {
      if (grupo !== 'todos' && etiquetaGrupo(item) !== grupo) return false;
      if (!q) return true;
      const texto = normalizarTexto(`${item.termino} ${item.definicion} ${etiquetaGrupo(item)}`);
      return texto.includes(q);
    }),
  );
}

export function agruparPorLetra(entradas: readonly EntradaGlosario[]): { letra: string; items: EntradaGlosario[] }[] {
  const mapa = new Map<string, EntradaGlosario[]>();
  for (const item of ordenarGlosario(entradas)) {
    const inicial = normalizarTexto(item.termino).charAt(0).toUpperCase() || '#';
    const letra = /[A-Z]/.test(inicial) ? inicial : '#';
    const lista = mapa.get(letra) ?? [];
    lista.push(item);
    mapa.set(letra, lista);
  }
  return [...mapa.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'es-MX'))
    .map(([letra, items]) => ({ letra, items }));
}
