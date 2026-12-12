import { expect, test } from 'vitest';
import { revisarAnalisis, revisarTexto } from './neutralidad';

test('acepta verbos neutros y marca verbos cargados, adjetivos valorativos, conclusiones y enlaces', () => {
  expect(revisarTexto('La Secretaría dijo que el programa sigue; el diario informó otra cifra.')).toEqual([]);
  expect(revisarTexto('El funcionario admitió el error').map(({ regla }) => regla)).toEqual(['verbo cargado']);
  expect(revisarTexto('El gobierno reconoció la falla').map(({ regla }) => regla)).toEqual(['verbo cargado']);
  expect(revisarTexto('Una decisión polémica').map(({ regla }) => regla)).toEqual(['adjetivo valorativo']);
  expect(revisarTexto('Es evidente que subirá').map(({ regla }) => regla)).toEqual(['conclusión propia']);
  expect(revisarTexto('Más en https://ejemplo.com').map(({ regla }) => regla)).toEqual(['enlace en el texto']);
});

const base = {
  estado: 'difieren' as const,
  se_sabe: [{ texto: 'Hubo una votación.', fuentes: ['A', 'B'] }],
  difieren: [{ tema: 'Cifra', versiones: [{ fuente: 'A', dice: 'Dijo 10 votos.' }, { fuente: 'B', dice: 'Dijo 12 votos.' }] }],
  sin_confirmar: [{ texto: 'Habrá otra votación.', fuente: 'B' }],
  para_pensar: ['¿Qué registro oficial ayudaría a comparar las cifras?'],
};

test('exige atribución a fuentes del grupo, estado coherente y preguntas abiertas', () => {
  expect(revisarAnalisis(base, ['A', 'B'])).toEqual([]);
  const reglas = (cambio: object) => revisarAnalisis({ ...base, ...cambio }, ['A', 'B']).map(({ regla }) => regla);

  expect(reglas({ se_sabe: [{ texto: 'Hubo una votación.', fuentes: ['A', 'C'] }] })).toContain('qué se sabe sin dos fuentes del grupo');
  expect(reglas({ sin_confirmar: [{ texto: 'Algo.', fuente: 'Z' }] })).toContain('sin confirmar sin fuente del grupo');
  expect(reglas({ estado: 'coinciden' })).toContain('estado "coinciden" con diferencias');
  expect(reglas({ estado: 'se contradicen', difieren: [] })).toContain('estado "se contradicen" sin diferencias');
  expect(reglas({ estado: 'una sola fuente' })).toContain('estado no válido para varias fuentes');
  expect(reglas({ para_pensar: [] })).toContain('para pensar debe tener una o dos preguntas');
  expect(reglas({ para_pensar: ['Piensa en esto.'] })).toContain('para pensar no es pregunta');
  expect(reglas({ para_pensar: ['¿No crees que la cifra correcta es 12?'] })).toContain('pregunta que sugiere respuesta');
  expect(reglas({ para_pensar: ['¿La cifra es 12, verdad?'] })).toContain('pregunta que sugiere respuesta');
});

test('pide espacio proporcional entre versiones', () => {
  const largo = 'Dijo que fueron 12 votos y que la sesión se extendió durante horas por la discusión de cada artículo.';
  const reglas = revisarAnalisis({
    ...base,
    difieren: [{ tema: 'Cifra', versiones: [{ fuente: 'A', dice: '10.' }, { fuente: 'B', dice: largo }] }],
  }, ['A', 'B']).map(({ regla }) => regla);
  expect(reglas).toContain('espacio desproporcionado entre versiones');
});
