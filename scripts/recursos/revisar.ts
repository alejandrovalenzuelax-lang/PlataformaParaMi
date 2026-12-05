import { appendFile, readFile } from 'node:fs/promises';
import { recurso } from '../../src/lib/esquemas.ts';
import { diaLocal } from '../../src/lib/inicio.ts';
import { comprobarEnlaceRecurso, informeMantenimientoRecursos } from '../../src/lib/mantenimiento-recursos.ts';

const archivo = new URL('../../src/content/recursos.json', import.meta.url);
const recursos = recurso.array().parse(JSON.parse(await readFile(archivo, 'utf8')));
const enlaces = [...new Set(recursos.map(({ url }) => url))];
const fallos = new Map<string, string>();
const simultaneas = 4;
const ahora = new Date();

for (let indice = 0; indice < enlaces.length; indice += simultaneas) {
  await Promise.all(enlaces.slice(indice, indice + simultaneas).map(async (url) => {
    const motivo = await comprobarEnlaceRecurso(url);
    if (motivo) fallos.set(url, motivo);
  }));
}

const informe = informeMantenimientoRecursos(recursos, fallos, diaLocal(ahora), ahora);
console.log(informe);

if (process.env.GITHUB_OUTPUT) {
  const contenido = Buffer.from(informe, 'utf8').toString('base64');
  await appendFile(process.env.GITHUB_OUTPUT, `informe=${contenido}\n`);
}
