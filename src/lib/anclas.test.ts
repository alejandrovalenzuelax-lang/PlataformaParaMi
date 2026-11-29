import { expect, test } from 'vitest';
import { crearAncla, identificarParrafos, ubicarAncla, unirIntervalos } from './anclas';

test('mantiene el ancla al mover párrafos y conserva el desplazamiento de la cita', () => {
  const texto = 'Elegir una compuerta AND cambia la salida.';
  const [parrafo] = identificarParrafos([texto]);
  const ancla = crearAncla(parrafo, 20, 24)!;
  const reordenados = identificarParrafos(['Nuevo párrafo.', texto]);

  expect(ancla.cita).toBe('AND');
  expect(ubicarAncla(ancla, reordenados)).toEqual({ id: parrafo.id, inicio: 21, fin: 24 });
});

test('busca una cita tras editar y evita pintar coincidencias ambiguas', () => {
  const [parrafo] = identificarParrafos(['Una puerta con dos entradas.']);
  const ancla = crearAncla(parrafo, 11, 15)!;
  expect(ancla.cita).toBe('con');
  expect(ubicarAncla(ancla, identificarParrafos(['Una puerta con dos entradas y una salida.']))).toMatchObject({ inicio: 11, fin: 14 });
  expect(ubicarAncla(ancla, identificarParrafos(['Funciona con datos.', 'Trabaja con números.']))).toBeUndefined();
});

test('une las selecciones que se traslapan sin anidar marcas', () => {
  expect(unirIntervalos([{ inicio: 4, fin: 8 }, { inicio: 0, fin: 5 }, { inicio: 10, fin: 12 }]))
    .toEqual([{ inicio: 0, fin: 8 }, { inicio: 10, fin: 12 }]);
});
