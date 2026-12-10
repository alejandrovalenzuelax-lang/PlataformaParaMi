import { describe, expect, it } from 'vitest';
import {
  apilar,
  buscarEnHash,
  calcularIndiceHash,
  crearTablaHashInicial,
  desapilar,
  desencolar,
  encolar,
  insertarEnHash,
} from './logica';

describe('estructuras-datos / logica', () => {
  it('mantiene orden LIFO en la pila (push / pop)', () => {
    const p1 = apilar(['A'], 'B');
    expect(p1.estado).toEqual(['A', 'B']);
    const p2 = desapilar(p1.estado);
    expect(p2.estado).toEqual(['A']);
    expect(p2.mensaje).toContain('B');
  });

  it('mantiene orden FIFO en la cola (enqueue / dequeue)', () => {
    const c1 = encolar(['P1'], 'P2');
    expect(c1.estado).toEqual(['P1', 'P2']);
    const c2 = desencolar(c1.estado);
    expect(c2.estado).toEqual(['P2']);
    expect(c2.mensaje).toContain('P1');
  });

  it('inserta, busca y resuelve colisiones en la tabla hash', () => {
    let tabla = crearTablaHashInicial();
    const resInsert = insertarEnHash(tabla, 'FP26', 'Web');
    tabla = resInsert.estado;
    const idx = calcularIndiceHash('FP26');
    expect(resInsert.indiceDestacado).toBe(idx);

    const busq = buscarEnHash(tabla, 'FP26');
    expect(busq.encontrado).toBe(true);
    expect(busq.indice).toBe(idx);

    const noExiste = buscarEnHash(tabla, 'ZZ99');
    expect(noExiste.encontrado).toBe(false);
  });
});
