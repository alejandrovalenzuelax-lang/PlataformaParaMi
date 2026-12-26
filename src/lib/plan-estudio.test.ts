import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import * as datos from '../datos/plan-estudio';
import {
  diaSemana, leccionEnCurso, ordenarPlan, propuestaDeHoy, repartirPlan, resolverPlan, semanaDe, semanasDelMes, sumarDias, sumarMeses,
} from './plan-estudio';
import type { LeccionPlan, RegistroLectura } from './plan-estudio';

// Lecciones reales, leídas de su encabezado.
const contenido = new Map<string, { titulo: string; minutos: number; orden: number }>();
for (const coleccion of ['materias', 'ruta']) {
  for (const archivo of readdirSync(`src/content/${coleccion}`, { recursive: true }).map((ruta) => String(ruta).replaceAll('\\', '/'))) {
    if (!archivo.endsWith('.mdx') || archivo.endsWith('/indice.mdx')) continue;
    const texto = readFileSync(`src/content/${coleccion}/${archivo}`, 'utf8');
    const campo = (nombre: string) => new RegExp(`^${nombre}: *"?(.+?)"?\\r?$`, 'm').exec(texto)![1];
    contenido.set(`${coleccion}/${archivo.slice(0, -4)}`, {
      titulo: campo('titulo'), minutos: Number(campo('duracion_min')), orden: Number(campo('orden')),
    });
  }
}
const pasos = ordenarPlan(datos.tronco, datos.turnos, datos.paralelas);
const plan = resolverPlan(pasos, contenido);
const lunesAViernes = [1, 2, 3, 4, 5];
const inicio = datos.inicioPlan;

function repartir(hoy: string, registros: RegistroLectura[] = [], diasEstudio = lunesAViernes, buscarFuera?: (id: string) => LeccionPlan | undefined) {
  return repartirPlan({ plan, registros, hoy, inicio, diasEstudio, minutosPorDia: datos.minutosPorDia, buscarFuera });
}
const leida = (indice: number, fecha: string): RegistroLectura => ({
  leccion: plan[indice].id, porcentaje: 100, ultima_visita: `${fecha}T18:00:00Z`, terminada: `${fecha}T18:00:00Z`,
});
const ids = (reparto: ReturnType<typeof repartir>, fecha: string) => reparto.dia(fecha).lecciones.map(({ leccion }) => leccion.id);

describe('datos del plan', () => {
  test('cada lección existe, no se repite y tiene para qué sirve', () => {
    for (const { id, para } of pasos) {
      expect(contenido.has(id), id).toBe(true);
      expect(para.length, id).toBeGreaterThan(10);
    }
    expect(new Set(pasos.map(({ id }) => id)).size).toBe(pasos.length);
    expect(() => resolverPlan([{ fase: 'web', id: 'materias/fp26/99-nada', para: '' }], contenido)).toThrow('99-nada');
  });

  test('respeta el orden de cada materia, o el propio del plan si lo tiene', () => {
    const porMateria = new Map<string, number[]>();
    for (const { id } of pasos) {
      const materia = id.slice(0, id.lastIndexOf('/'));
      porMateria.set(materia, [...(porMateria.get(materia) ?? []), contenido.get(id)!.orden]);
    }
    for (const [materia, ordenes] of porMateria) {
      expect(ordenes, materia).toEqual(datos.ordenPropio[materia] ?? ordenes.toSorted((a, b) => a - b));
    }
    for (const materia of Object.keys(datos.ordenPropio)) expect(porMateria.has(materia), materia).toBe(true);
  });

  test('nada se usa antes de explicarse', () => {
    const lugar = (id: string) => {
      const indice = pasos.findIndex((paso) => paso.id === id);
      expect(indice, id).toBeGreaterThanOrEqual(0);
      return indice;
    };
    for (const [antes, despues] of [
      ['materias/fp26/06-javascript-el-lenguaje-y-modulos', 'materias/fp26/04-javascript-dom-apis-y-seguridad'],
      ['materias/fp32/01-conceptos-modelo-relacional', 'ruta/fullstack/06-sql'],
      ['materias/fp32/02-modelo-entidad-relacion', 'ruta/fullstack/07-modelado-de-datos'],
      ['ruta/fullstack/06-sql', 'materias/fp32/04-sql-consultas-joins-y-vistas'],
      ['ruta/fullstack/03-typescript', 'materias/fp37/01-el-servidor-ciclo-http'],
      ['materias/fp37/02-apis-rest-validacion-openapi', 'ruta/fullstack/08-backend-con-nodejs'],
      ['materias/fp26/08-asincronia-apis-rest-y-cors', 'materias/fp37/01-el-servidor-ciclo-http'],
      ['ruta/fullstack/03-typescript', 'materias/fp31/01-por-que-un-framework'],
    ]) expect(lugar(antes), `${antes} va antes de ${despues}`).toBeLessThan(lugar(despues));
  });

  test('incluye todas las lecciones de las materias actuales', () => {
    const actuales = [...contenido.keys()].filter((id) => /^materias\/(fp25|fp26|fp27|fo18|fo19|fa05)\//.test(id));
    const enPlan = new Set(pasos.map(({ id }) => id));
    expect(actuales.filter((id) => !enPlan.has(id))).toEqual([]);
  });

  test('empieza en lunes, dura 17 semanas y las materias en paralelo entran a mediados de enero', () => {
    const reparto = repartir(inicio);
    expect(diaSemana(inicio)).toBe(1);
    expect(reparto.termina).toBe('2027-04-22');
    const primera = plan.find(({ materia }) => materia === 'FP25')!;
    expect(ids(reparto, '2027-01-19')).toEqual([primera.id]);
  });

  test('ningún día pasa de una hora, salvo una lección que ya es más larga sola', () => {
    const reparto = repartir(inicio);
    for (let fecha = inicio; fecha <= reparto.termina!; fecha = sumarDias(fecha, 1)) {
      const { lecciones } = reparto.dia(fecha);
      const minutos = lecciones.reduce((suma, { leccion }) => suma + leccion.minutos!, 0);
      if (lecciones.length > 1) expect(minutos, fecha).toBeLessThanOrEqual(datos.minutosPorDia);
    }
    // SQL y modelado son cortas: van el mismo día.
    expect(ids(reparto, '2027-02-03')).toEqual(['ruta/fullstack/06-sql', 'ruta/fullstack/07-modelado-de-datos']);
  });
});

describe('fechas', () => {
  test('cruza meses, años y años bisiestos', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(sumarMeses('2026-12', 1)).toBe('2027-01');
    expect(sumarMeses('2027-01', -1)).toBe('2026-12');
    expect(semanaDe('2027-01-03')).toEqual(semanaDe('2026-12-28'));
    expect(diaSemana('2027-01-03')).toBe(7);
  });

  test('arma el mes con semanas completas de lunes a domingo', () => {
    const enero = semanasDelMes('2027-01');
    expect(enero[0][0]).toBe('2026-12-28');
    expect(enero.at(-1)!.at(-1)).toBe('2027-01-31');
    // Febrero de 2027 empieza en lunes y termina en domingo: cuatro semanas justas.
    expect(semanasDelMes('2027-02')).toHaveLength(4);
  });
});

describe('reparto', () => {
  test('un día normal: una lección al día, viernes de repaso y fin de semana libre', () => {
    const reparto = repartir('2026-12-28');
    expect(ids(reparto, '2026-12-28')).toEqual([plan[0].id]);
    expect(ids(reparto, '2026-12-31')).toEqual([plan[3].id]);
    expect(reparto.dia('2027-01-01')).toMatchObject({ tipo: 'repaso', lecciones: [] });
    expect(reparto.dia('2027-01-01').practica?.urlPractica).toBe('/practicar/fundamentos/');
    expect(reparto.dia('2027-01-02').tipo).toBe('libre');
    expect(reparto.dia('2027-01-03').tipo).toBe('libre');
    expect(ids(reparto, '2027-01-04')).toEqual([plan[4].id]);
    expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'empezar', leccion: plan[0] });
  });

  test('antes del inicio no recorre nada y ofrece la primera', () => {
    const reparto = repartir('2026-12-25');
    expect(reparto.dia('2026-12-25').tipo).toBe('libre');
    expect(ids(reparto, inicio)).toEqual([plan[0].id]);
    expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'antes', leccion: plan[0] });
  });

  test('si se atrasa, lo pendiente sigue desde hoy sin perder ni repetir lecciones', () => {
    const reparto = repartir('2027-01-12', [leida(0, '2026-12-28')]);
    expect(reparto.dia('2026-12-28').lecciones[0]).toMatchObject({ estado: 'leida', leccion: { id: plan[0].id } });
    expect(reparto.dia('2026-12-29')).toMatchObject({ tipo: 'pasado', lecciones: [] });
    expect(ids(reparto, '2027-01-12')).toEqual([plan[1].id]);
    expect(ids(reparto, '2027-01-13')).toEqual([plan[2].id]);
    expect(reparto.termina! > '2027-04-22').toBe(true);
    const repartidas: string[] = [];
    for (let fecha = reparto.primerDia; fecha <= reparto.ultimoDia; fecha = sumarDias(fecha, 1)) repartidas.push(...ids(reparto, fecha));
    expect(repartidas).toEqual(plan.map(({ id }) => id));
  });

  test('si se adelanta, avanza: terminar la de hoy no llena el día con otra larga', () => {
    const reparto = repartir('2026-12-28', [leida(0, '2026-12-28'), leida(1, '2026-12-28')]);
    expect(ids(reparto, '2026-12-28')).toEqual([plan[0].id, plan[1].id]);
    expect(ids(reparto, '2026-12-29')).toEqual([plan[2].id]);
    expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'listo', leccion: plan[2] });
  });

  test('la lección en curso va primero, también en día de repaso o libre', () => {
    const abierta = { leccion: plan[5].id, porcentaje: 40, ultima_visita: '2026-12-28T18:00:00Z' };
    for (const hoy of ['2026-12-28', '2027-01-01', '2027-01-02']) {
      const reparto = repartir(hoy, [abierta]);
      expect(reparto.dia(hoy).lecciones[0]).toMatchObject({ estado: 'en-curso', porcentaje: 40, leccion: { id: plan[5].id } });
      expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'continuar', leccion: plan[5] });
    }
    // Las demás conservan su orden y no se repite la que está en curso.
    expect(ids(repartir('2026-12-28', [abierta]), '2026-12-29')).toEqual([plan[0].id]);
  });

  test('una lección en curso fuera del plan también cuenta, y una vieja a medias no estorba', () => {
    const fuera: LeccionPlan = { ...plan[0], id: 'ruta/ml/01', fase: null, minutos: null };
    const registro = { leccion: fuera.id, porcentaje: 10, ultima_visita: '2026-12-27T18:00:00Z' };
    const buscar = (id: string) => (id === fuera.id ? fuera : undefined);
    expect(propuestaDeHoy(repartir('2026-12-28', [registro], lunesAViernes, buscar))).toEqual({ tipo: 'continuar', leccion: fuera });
    const despues = [registro, leida(0, '2026-12-28')];
    expect(leccionEnCurso(despues)).toBeNull();
    expect(propuestaDeHoy(repartir('2026-12-29', despues, lunesAViernes, buscar))).toEqual({ tipo: 'empezar', leccion: plan[1] });
  });

  test('cambiar los días mueve las lecciones y el repaso', () => {
    const reparto = repartir('2026-12-28', [], [2, 4, 6]);
    expect(reparto.dia('2026-12-28').tipo).toBe('libre');
    expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'libre', leccion: plan[0] });
    expect(ids(reparto, '2026-12-29')).toEqual([plan[0].id]);
    expect(ids(reparto, '2026-12-31')).toEqual([plan[1].id]);
    expect(reparto.dia('2027-01-02').tipo).toBe('repaso');
    // Con un solo día no se aparta el repaso: si no, nunca avanzaría.
    expect(ids(repartir('2026-12-28', [], [7]), '2027-01-03')).toEqual([plan[0].id]);
  });

  test('en día de repaso propone repasar', () => {
    const propuesta = propuestaDeHoy(repartir('2027-01-01', [leida(1, '2026-12-29')]));
    expect(propuesta).toMatchObject({ tipo: 'repaso', practica: { materia: 'FP26' } });
  });

  test('usa el día de México y no el de UTC para lo leído de noche', () => {
    const noche = { leccion: plan[0].id, porcentaje: 100, terminada: '2026-12-29T04:00:00Z' };
    expect(ids(repartir('2026-12-29', [noche]), '2026-12-28')).toEqual([plan[0].id]);
  });

  test('al terminar todo, no queda nada por repartir', () => {
    const reparto = repartir('2027-03-01', plan.map((_, indice) => leida(indice, '2027-02-01')));
    expect(reparto).toMatchObject({ terminado: true, termina: null, leidas: plan.length });
    expect(propuestaDeHoy(reparto)).toEqual({ tipo: 'terminado' });
    expect(reparto.dia('2027-03-05').tipo).toBe('libre');
  });
});
