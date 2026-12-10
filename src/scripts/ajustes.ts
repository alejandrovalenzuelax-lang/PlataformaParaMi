import type { IDBPDatabase } from 'idb';
import { abrirBaseExamenes } from '../lib/examenes-locales';
import { abrir as abrirNotas } from '../lib/notas';
import { abrirGuardadas } from '../lib/noticias-locales';
import { abrirBaseProyectos } from '../lib/proyectos-locales';
import { aplicarPreferencias, clavePreferencias, normalizarPreferencias } from '../lib/preferencias';
import type { Preferencias } from '../lib/preferencias';
import { abrirBase } from '../lib/progreso';
import { armarRespaldo, bases, leerRespaldo } from '../lib/respaldo';
import type { Datos, NombreBase, Respaldo } from '../lib/respaldo';

type Base = IDBPDatabase<unknown>;

// Cada base se abre con su propio módulo, así su estructura queda en la versión actual.
const abridores: Record<NombreBase, { abrir: () => Promise<Base>; cerrar: boolean }> = {
  'plataforma-para-mi': { abrir: () => abrirBase() as unknown as Promise<Base>, cerrar: false },
  'plataforma-para-mi-notas': { abrir: () => abrirNotas() as unknown as Promise<Base>, cerrar: true },
  'plataforma-para-mi-noticias': { abrir: () => abrirGuardadas() as unknown as Promise<Base>, cerrar: true },
  'plataforma-para-mi-proyectos': { abrir: () => abrirBaseProyectos() as unknown as Promise<Base>, cerrar: true },
  'plataforma-para-mi-examenes': { abrir: () => abrirBaseExamenes() as unknown as Promise<Base>, cerrar: true },
};

const nombres = Object.keys(bases) as NombreBase[];

async function conBase<T>(nombre: NombreBase, trabajo: (base: Base) => Promise<T>) {
  const { abrir, cerrar } = abridores[nombre];
  const base = await abrir();
  try {
    return await trabajo(base);
  } finally {
    if (cerrar) base.close();
  }
}

function leerPreferencias(): Preferencias {
  try {
    return normalizarPreferencias(JSON.parse(localStorage.getItem(clavePreferencias) ?? '{}'));
  } catch {
    return normalizarPreferencias(null);
  }
}

function guardarPreferencias(preferencias: Preferencias) {
  localStorage.setItem(clavePreferencias, JSON.stringify(preferencias));
  aplicarPreferencias(document.documentElement, preferencias);
}

async function exportar(): Promise<Respaldo> {
  const datos: Datos = {};
  for (const nombre of nombres) {
    const almacenes: Record<string, unknown[]> = {};
    await conBase(nombre, async (base) => {
      for (const almacen of bases[nombre]) almacenes[almacen] = await base.getAll(almacen as never);
    });
    (datos as Record<string, unknown>)[nombre] = almacenes;
  }
  return armarRespaldo(datos, leerPreferencias(), new Date());
}

/** Reemplaza todo lo guardado por el contenido del respaldo. */
async function importar(respaldo: Respaldo) {
  for (const nombre of nombres) {
    const almacenes = bases[nombre];
    await conBase(nombre, async (base) => {
      const transaccion = base.transaction([...almacenes] as never[], 'readwrite');
      const escrituras: Promise<unknown>[] = [];
      try {
        for (const almacen of almacenes) {
          const store = transaccion.objectStore(almacen as never);
          escrituras.push(store.clear());
          const registros = (respaldo.datos[nombre] as Record<string, unknown[]> | undefined)?.[almacen] ?? [];
          for (const registro of registros) escrituras.push(store.put(registro as never));
        }
        await Promise.all([...escrituras, transaccion.done]);
      } catch (error) {
        try { transaccion.abort(); } catch { /* Ya abortó IndexedDB. */ }
        await Promise.allSettled([...escrituras, transaccion.done]);
        throw error;
      }
    });
  }
  guardarPreferencias(normalizarPreferencias(respaldo.preferencias));
}

function borrarBase(nombre: string) {
  return new Promise<void>((resolve, reject) => {
    const solicitud = indexedDB.deleteDatabase(nombre);
    solicitud.onsuccess = () => resolve();
    solicitud.onerror = () => reject(solicitud.error);
  });
}

const raiz = document.querySelector<HTMLElement>('[data-ajustes]');
if (raiz) iniciar(raiz);

function iniciar(raiz: HTMLElement) {
  const estado = raiz.querySelector<HTMLElement>('[data-estado-ajustes]')!;
  const temas = [...raiz.querySelectorAll<HTMLInputElement>('input[name="tema"]')];
  const movimiento = raiz.querySelector<HTMLInputElement>('[data-reducir-movimiento]')!;
  const tamanos = [...raiz.querySelectorAll<HTMLInputElement>('input[name="tamano-letra"]')];
  const mostrar = (preferencias: Preferencias) => {
    for (const opcion of temas) opcion.checked = opcion.value === preferencias.tema;
    for (const opcion of tamanos) opcion.checked = opcion.value === preferencias.tamanoLetra;
    movimiento.checked = preferencias.reducirMovimiento;
  };
  const archivo = raiz.querySelector<HTMLInputElement>('[data-archivo-respaldo]')!;

  mostrar(leerPreferencias());

  const cambiarPreferencias = () => {
    const tema = temas.find(({ checked }) => checked)?.value;
    const tamanoLetra = tamanos.find(({ checked }) => checked)?.value;
    guardarPreferencias(normalizarPreferencias({ tema, tamanoLetra, reducirMovimiento: movimiento.checked }));
    estado.textContent = 'Preferencias guardadas.';
  };
  for (const opcion of temas) opcion.addEventListener('change', cambiarPreferencias);
  for (const opcion of tamanos) opcion.addEventListener('change', cambiarPreferencias);
  movimiento.addEventListener('change', cambiarPreferencias);

  raiz.querySelector('[data-exportar]')!.addEventListener('click', async () => {
    try {
      const respaldo = await exportar();
      const url = URL.createObjectURL(new Blob([JSON.stringify(respaldo, null, 2)], { type: 'application/json' }));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `respaldo-plataforma-${respaldo.exportado.slice(0, 10)}.json`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      estado.textContent = 'Respaldo descargado.';
    } catch {
      estado.textContent = 'No se pudo exportar. Intenta de nuevo.';
    }
  });

  archivo.addEventListener('change', async () => {
    const elegido = archivo.files?.[0];
    archivo.value = '';
    if (!elegido) return;
    try {
      const respaldo = leerRespaldo(await elegido.text());
      if (!confirm('Importar reemplaza tus notas, avance, tarjetas y noticias guardadas por las del respaldo. ¿Continuar?')) return;
      await importar(respaldo);
      mostrar(leerPreferencias());
      estado.textContent = `Respaldo del ${new Date(respaldo.exportado).toLocaleString('es-MX')} importado.`;
    } catch (error) {
      estado.textContent = error instanceof Error ? error.message : 'No se pudo importar el respaldo.';
    }
  });

  raiz.querySelector('[data-borrar]')!.addEventListener('click', async () => {
    if (!confirm('Esto borra para siempre tus notas, avance, tarjetas, noticias guardadas y preferencias de este navegador. ¿Continuar?')) return;
    try {
      await Promise.all(nombres.map(borrarBase));
      localStorage.removeItem(clavePreferencias);
      const preferencias = leerPreferencias();
      aplicarPreferencias(document.documentElement, preferencias);
      mostrar(preferencias);
      estado.textContent = 'Datos borrados.';
    } catch {
      estado.textContent = 'No se pudieron borrar los datos. Cierra las otras pestañas de la plataforma e intenta de nuevo.';
    }
  });
  raiz.inert = false;
}
