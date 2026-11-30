import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { Noticia } from './noticias';

interface ArchivoNoticias extends DBSchema {
  guardadas: { key: string; value: Noticia };
}

export async function abrirGuardadas() {
  return openDB<ArchivoNoticias>('plataforma-para-mi-noticias', 1, {
    upgrade(base) {
      base.createObjectStore('guardadas', { keyPath: 'url' });
    },
  });
}

export async function leerGuardadas() {
  const base = await abrirGuardadas();
  try {
    return await base.getAll('guardadas');
  } finally {
    base.close();
  }
}

export async function cambiarGuardado(noticia: Noticia) {
  const base = await abrirGuardadas();
  try {
    const transaccion = base.transaction('guardadas', 'readwrite');
    const existe = await transaccion.store.getKey(noticia.url);
    if (existe) await transaccion.store.delete(noticia.url);
    else await transaccion.store.add(noticia);
    await transaccion.done;
    return !existe;
  } finally {
    base.close();
  }
}

export async function convertirEnApunte(noticia: Noticia) {
  const base = await openDB('plataforma-para-mi-notas', 1, {
    upgrade(base) {
      base.createObjectStore('notas', { keyPath: 'id' }).createIndex('leccion', 'leccion');
    },
  });

  try {
    const transaccion = base.transaction('notas', 'readwrite');
    const id = `noticia:${noticia.url}`;
    if (!(await transaccion.store.getKey(id))) {
      await transaccion.store.add({
        id,
        leccion: 'noticias',
        titulo: noticia.titulo,
        materia: 'Noticias',
        ancla: { parrafo: '', inicio: 0, cita: noticia.resumen, anterior: '', posterior: '' },
        nota: `${noticia.fuente}\n${noticia.url}`,
        color: 'acento',
        fecha: new Date().toISOString(),
      });
    }
    await transaccion.done;
  } finally {
    base.close();
  }
}
