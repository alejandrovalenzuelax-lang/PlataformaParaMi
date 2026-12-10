export type EstadoCicloVida =
  | 'inactiva'
  | 'activa'
  | 'pausada'
  | 'segundo-plano'
  | 'terminada';

export type EventoCicloVida =
  | 'abrir'
  | 'dialogo_sistema'
  | 'volver_foco'
  | 'enviar_fondo'
  | 'regresar_app'
  | 'presion_memoria'
  | 'cerrar_usuario';

export type ClavePermiso = 'camara' | 'ubicacion' | 'notificaciones';
export type EstadoPermiso = 'no-solicitado' | 'concedido' | 'solo-en-uso' | 'denegado';

export interface RegistroEvento {
  id: number;
  desde: EstadoCicloVida;
  hacia: EstadoCicloVida;
  evento: EventoCicloVida;
  hooks: string;
  recomendacion: string;
}

export interface EstadoSimuladorMovil {
  ciclo: EstadoCicloVida;
  permisos: Record<ClavePermiso, EstadoPermiso>;
  borradorGuardado: boolean;
  historial: RegistroEvento[];
  siguienteId: number;
  ultimoMensaje: string;
}

export const ETIQUETA_ESTADO: Record<EstadoCicloVida, string> = {
  inactiva: 'Inactiva (cerrada)',
  activa: 'Activa (primer plano)',
  pausada: 'Pausada (diálogo encima)',
  'segundo-plano': 'Segundo plano',
  terminada: 'Terminada por el SO',
};

export const ETIQUETA_PERMISO: Record<ClavePermiso, { nombre: string; uso: string }> = {
  camara: {
    nombre: 'Cámara',
    uso: 'Escanear un código o tomar foto de evidencia.',
  },
  ubicacion: {
    nombre: 'Ubicación',
    uso: 'Mostrar negocios cercanos en el mapa.',
  },
  notificaciones: {
    nombre: 'Notificaciones',
    uso: 'Recordar tarjetas de repaso pendientes.',
  },
};

export const ETIQUETA_ESTADO_PERMISO: Record<EstadoPermiso, string> = {
  'no-solicitado': 'No solicitado',
  concedido: 'Concedido siempre',
  'solo-en-uso': 'Solo mientras se usa',
  denegado: 'Denegado',
};

export function crearEstadoInicial(): EstadoSimuladorMovil {
  return {
    ciclo: 'inactiva',
    permisos: {
      camara: 'no-solicitado',
      ubicacion: 'no-solicitado',
      notificaciones: 'no-solicitado',
    },
    borradorGuardado: false,
    historial: [],
    siguienteId: 1,
    ultimoMensaje: 'La app está cerrada. Usa "Abrir app" para iniciar el ciclo de vida.',
  };
}

export function eventosDisponibles(ciclo: EstadoCicloVida): EventoCicloVida[] {
  switch (ciclo) {
    case 'inactiva':
    case 'terminada':
      return ['abrir'];
    case 'activa':
      return ['dialogo_sistema', 'enviar_fondo', 'cerrar_usuario'];
    case 'pausada':
      return ['volver_foco', 'enviar_fondo', 'cerrar_usuario'];
    case 'segundo-plano':
      return ['regresar_app', 'presion_memoria', 'cerrar_usuario'];
  }
}

export function aplicarEventoCiclo(
  estado: EstadoSimuladorMovil,
  evento: EventoCicloVida,
): EstadoSimuladorMovil {
  if (!eventosDisponibles(estado.ciclo).includes(evento)) {
    return {
      ...estado,
      ultimoMensaje: `El evento "${evento}" no aplica desde el estado "${ETIQUETA_ESTADO[estado.ciclo]}".`,
    };
  }

  let hacia: EstadoCicloVida = estado.ciclo;
  let hooks = '';
  let recomendacion = '';
  let borradorGuardado = estado.borradorGuardado;

  if (evento === 'abrir') {
    hacia = 'activa';
    hooks = 'onCreate → onStart → onResume (web: load / visibilitychange)';
    recomendacion =
      estado.ciclo === 'terminada' && estado.borradorGuardado
        ? 'Restaurar borrador guardado en almacenamiento local (IndexedDB / Room).'
        : 'Inicializar interfaz y cargar solo datos mínimos para arrancar rápido.';
  } else if (evento === 'dialogo_sistema') {
    hacia = 'pausada';
    hooks = 'onPause (iOS: willResignActive)';
    recomendacion = 'Pausar animaciones, audio y cámara mientras el diálogo está visible.';
  } else if (evento === 'volver_foco') {
    hacia = 'activa';
    hooks = 'onResume (iOS: didBecomeActive)';
    recomendacion = 'Reanudar interfaz y verificar si algún permiso cambió.';
  } else if (evento === 'enviar_fondo') {
    hacia = 'segundo-plano';
    hooks = 'onPause → onStop (web: visibilitychange → hidden)';
    recomendacion = 'Guardar estado del usuario y liberar GPS, cámara y temporizadores.';
    borradorGuardado = true;
  } else if (evento === 'regresar_app') {
    hacia = 'activa';
    hooks = 'onRestart → onStart → onResume';
    recomendacion = 'Refrescar datos vencidos sin perder la posición donde estaba el usuario.';
  } else if (evento === 'presion_memoria') {
    hacia = 'terminada';
    hooks = 'Proceso detenido por el SO (sin garantía de onDestroy)';
    recomendacion =
      'Como el estado se guardó al pasar a segundo plano, al reabrir el usuario no pierde su trabajo.';
  } else if (evento === 'cerrar_usuario') {
    hacia = 'inactiva';
    hooks = 'onPause → onStop → onDestroy';
    recomendacion = 'Cerrar conexiones limpiamente y liberar recursos.';
    borradorGuardado = false;
  }

  const registro: RegistroEvento = {
    id: estado.siguienteId,
    desde: estado.ciclo,
    hacia,
    evento,
    hooks,
    recomendacion,
  };

  return {
    ...estado,
    ciclo: hacia,
    borradorGuardado,
    historial: [registro, ...estado.historial].slice(0, 8),
    siguienteId: estado.siguienteId + 1,
    ultimoMensaje: `${ETIQUETA_ESTADO[estado.ciclo]} → ${ETIQUETA_ESTADO[hacia]}. ${recomendacion}`,
  };
}

export function cambiarPermiso(
  estado: EstadoSimuladorMovil,
  clave: ClavePermiso,
  nuevoEstado: EstadoPermiso,
): EstadoSimuladorMovil {
  return {
    ...estado,
    permisos: {
      ...estado.permisos,
      [clave]: nuevoEstado,
    },
    ultimoMensaje: `Permiso de ${ETIQUETA_PERMISO[clave].nombre} cambiado a "${ETIQUETA_ESTADO_PERMISO[nuevoEstado]}".`,
  };
}

export function intentarUsarFuncion(
  estado: EstadoSimuladorMovil,
  clave: ClavePermiso,
): { permitido: boolean; motivo: string } {
  const perm = estado.permisos[clave];
  const nombre = ETIQUETA_PERMISO[clave].nombre;

  if (estado.ciclo === 'inactiva' || estado.ciclo === 'terminada') {
    return {
      permitido: false,
      motivo: `La app no está ejecutándose (${ETIQUETA_ESTADO[estado.ciclo]}): primero ábrela.`,
    };
  }

  if (perm === 'no-solicitado') {
    return {
      permitido: false,
      motivo: `${nombre} aún no se ha solicitado. Pide el permiso justo en contexto, explicando para qué sirve.`,
    };
  }

  if (perm === 'denegado') {
    return {
      permitido: false,
      motivo: `${nombre} está denegado. La app debe degradar con gracia y ofrecer un camino alterno sin bloquearse.`,
    };
  }

  if (perm === 'solo-en-uso' && estado.ciclo !== 'activa') {
    return {
      permitido: false,
      motivo: `${nombre} es "solo mientras se usa" y la app está en ${ETIQUETA_ESTADO[estado.ciclo].toLowerCase()}: el SO bloquea el acceso.`,
    };
  }

  if (clave === 'camara' && estado.ciclo !== 'activa') {
    return {
      permitido: false,
      motivo: 'Por privacidad del SO, la cámara solo puede usarse en primer plano activo.',
    };
  }

  return {
    permitido: true,
    motivo: `Acceso concedido a ${nombre} en estado "${ETIQUETA_ESTADO[estado.ciclo]}".`,
  };
}
