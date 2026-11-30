import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { Ancla } from './anclas';

export type Nota = {
  id: string;
  leccion: string;
  titulo: string;
  materia: string;
  ancla: Ancla;
  nota: string;
  color: 'acento';
  fecha: string;
};

interface BaseNotas extends DBSchema {
  notas: {
    key: string;
    value: Nota;
    indexes: { leccion: string };
  };
}

export async function abrir() {
  return openDB<BaseNotas>('plataforma-para-mi-notas', 1, {
    upgrade(base) {
      base.createObjectStore('notas', { keyPath: 'id' }).createIndex('leccion', 'leccion');
    },
  });
}

export async function guardarNota(nota: Nota) {
  const base = await abrir();
  try {
    await base.put('notas', nota);
  } finally {
    base.close();
  }
}

export async function leerNotas(leccion?: string) {
  const base = await abrir();
  try {
    const notas = leccion ? await base.getAllFromIndex('notas', 'leccion', leccion) : await base.getAll('notas');
    return notas.sort((a, b) => b.fecha.localeCompare(a.fecha));
  } finally {
    base.close();
  }
}

function escapar(texto: string) {
  return texto.replace(/([\\`*_{}\[\]<>()#+\-.!|])/g, '\\$1');
}

export function notasMarkdown(notas: Nota[]) {
  return ['# Apuntes', ...notas.map(({ titulo, materia, ancla, nota, fecha }) => {
    const cita = ancla.cita.split(/\r?\n/).map((linea) => `> ${escapar(linea)}`).join('\n');
    const contenido = nota.split(/\r?\n/).map(escapar).join('\n');
    return `## ${escapar(titulo)}\n\n${escapar(materia)} · ${fecha.slice(0, 10)}\n\n${cita}${nota ? `\n\n${contenido}` : ''}`;
  })].join('\n\n') + '\n';
}
