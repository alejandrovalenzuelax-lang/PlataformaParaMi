import { describe, expect, it } from 'vitest';
import {
  aplicarEventoCiclo,
  cambiarPermiso,
  crearEstadoInicial,
  intentarUsarFuncion,
} from './logica';

describe('ciclo-vida-movil logica', () => {
  it('transita por abrir, segundo plano, presion de memoria y reapertura conservando borrador', () => {
    let estado = crearEstadoInicial();
    expect(estado.ciclo).toBe('inactiva');

    estado = aplicarEventoCiclo(estado, 'abrir');
    expect(estado.ciclo).toBe('activa');

    estado = aplicarEventoCiclo(estado, 'enviar_fondo');
    expect(estado.ciclo).toBe('segundo-plano');
    expect(estado.borradorGuardado).toBe(true);

    estado = aplicarEventoCiclo(estado, 'presion_memoria');
    expect(estado.ciclo).toBe('terminada');

    estado = aplicarEventoCiclo(estado, 'abrir');
    expect(estado.ciclo).toBe('activa');
    expect(estado.ultimoMensaje).toContain('Restaurar borrador');
  });

  it('bloquea ubicacion solo-en-uso cuando la app pasa a segundo plano', () => {
    let estado = crearEstadoInicial();
    estado = aplicarEventoCiclo(estado, 'abrir');
    estado = cambiarPermiso(estado, 'ubicacion', 'solo-en-uso');

    expect(intentarUsarFuncion(estado, 'ubicacion').permitido).toBe(true);

    estado = aplicarEventoCiclo(estado, 'enviar_fondo');
    const enFondo = intentarUsarFuncion(estado, 'ubicacion');
    expect(enFondo.permitido).toBe(false);
    expect(enFondo.motivo).toContain('bloquea');
  });

  it('bloquea funciones con permiso denegado y pide degradar con gracia', () => {
    let estado = crearEstadoInicial();
    estado = aplicarEventoCiclo(estado, 'abrir');
    estado = cambiarPermiso(estado, 'notificaciones', 'denegado');

    const res = intentarUsarFuncion(estado, 'notificaciones');
    expect(res.permitido).toBe(false);
    expect(res.motivo).toContain('degradar con gracia');
  });

  it('permite notificaciones concedidas siempre incluso en segundo plano', () => {
    let estado = crearEstadoInicial();
    estado = aplicarEventoCiclo(estado, 'abrir');
    estado = cambiarPermiso(estado, 'notificaciones', 'concedido');
    estado = aplicarEventoCiclo(estado, 'enviar_fondo');

    expect(intentarUsarFuncion(estado, 'notificaciones').permitido).toBe(true);
  });
});
