export type MarcoEtico = 'consecuencialismo' | 'deontologia' | 'virtud';

export type NivelRiesgo = 'bajo' | 'medio' | 'alto';

export interface OpcionDecision {
  id: string;
  etiqueta: string;
  resumen: string;
  consecuenciaInmediata: string;
  consecuenciaLargoPlazo: string;
  marcoPrincipal: MarcoEtico;
  explicacionMarco: string;
  principioAcm: string;
  riesgo: NivelRiesgo;
  actoresAfectados: string[];
}

export interface EscenarioEtico {
  id: string;
  titulo: string;
  contexto: string;
  pregunta: string;
  opciones: OpcionDecision[];
}

export interface ResultadoDecision {
  opcion: OpcionDecision;
  marco: { nombre: string; enfoque: string };
  etiquetaRiesgo: string;
  alternativasRestantes: number;
}

export interface ProgresoExploracion {
  exploradas: number;
  total: number;
  porcentaje: number;
  completo: boolean;
}

export const ETIQUETAS_MARCO: Record<MarcoEtico, { nombre: string; enfoque: string }> = {
  consecuencialismo: {
    nombre: 'Consecuencialismo',
    enfoque: 'Evalúa la decisión por sus resultados netos y el daño o beneficio que produce a todas las personas afectadas.',
  },
  deontologia: {
    nombre: 'Deontología',
    enfoque: 'Evalúa si la acción respeta deberes, derechos y reglas universales sin importar si conviene a corto plazo.',
  },
  virtud: {
    nombre: 'Ética de la virtud',
    enfoque: 'Evalúa qué tipo de profesional construye esa acción: honestidad, prudencia, coraje y responsabilidad.',
  },
};

export const ETIQUETAS_RIESGO: Record<NivelRiesgo, string> = {
  bajo: 'Riesgo ético bajo',
  medio: 'Riesgo ético medio',
  alto: 'Riesgo ético alto',
};

export const ESCENARIOS_FO18: Record<string, EscenarioEtico> = {
  emisiones: {
    id: 'emisiones',
    titulo: 'Código que detecta una prueba de laboratorio',
    contexto:
      'Formas parte de un equipo de software embebido automotriz. El calendario de entrega está retrasado y la gerencia pide añadir una rutina que reduzca emisiones solo cuando el vehículo detecta patrones de prueba en dinamómetro.',
    pregunta: '¿Qué haces ante esta solicitud técnica?',
    opciones: [
      {
        id: 'implementar',
        etiqueta: 'Implementar la rutina y cumplir la fecha',
        resumen: 'Escribes el código tal como lo pide la gerencia para evitar conflictos internos y entregar a tiempo.',
        consecuenciaInmediata: 'El proyecto cumple el calendario y pasa las pruebas regulatorias iniciales sin fricción.',
        consecuenciaLargoPlazo:
          'Millones de vehículos emiten contaminantes muy por encima del límite legal; al descubrirse, hay multas multimillonarias, daño a la salud pública y responsabilidad penal para ingenieros involucrados.',
        marcoPrincipal: 'consecuencialismo',
        explicacionMarco:
          'Desde el consecuencialismo, el beneficio comercial a corto plazo queda completamente superado por el daño masivo a la salud pública y la pérdida de confianza.',
        principioAcm: 'ACM 1.2 (Evitar el daño) y 1.3 (Ser honesto y digno de confianza) — ambos vulnerados.',
        riesgo: 'alto',
        actoresAfectados: ['Población expuesta a contaminación', 'Compradores engañados', 'Reguladores', 'Equipo de ingeniería'],
      },
      {
        id: 'documentar-escalar',
        etiqueta: 'Negarte por escrito y escalar el riesgo',
        resumen: 'Documentas técnicamente por qué el mecanismo constituye engaño regulatorio y lo escalas a cumplimiento y dirección.',
        consecuenciaInmediata: 'Generas tensión con tu gerencia directa y el lanzamiento se retrasa mientras se busca una solución real.',
        consecuenciaLargoPlazo:
          'Proteges a la sociedad de emisiones ilegales, dejas constancia profesional de tu postura y reduces la probabilidad de un fraude sistemático.',
        marcoPrincipal: 'deontologia',
        explicacionMarco:
          'Desde la deontología, engañar a una prueba de seguridad o salud pública viola un deber básico de veracidad; ningún plazo justifica falsificar resultados.',
        principioAcm: 'ACM 1.1 (Contribuir a la sociedad), 1.3 (Honestidad) y 2.5 (Evaluaciones exhaustivas de riesgos).',
        riesgo: 'bajo',
        actoresAfectados: ['Población general', 'Equipo de cumplimiento', 'Tu trayectoria profesional'],
      },
      {
        id: 'pedir-cambio',
        etiqueta: 'Pedir cambio de equipo sin reportar el motivo',
        resumen: 'Evitas escribir la rutina personalmente, pero no dejas registro ni alertas sobre la práctica.',
        consecuenciaInmediata: 'Te desligas del código problemático y mantienes una relación cordial en la empresa.',
        consecuenciaLargoPlazo:
          'Otra persona del equipo implementa el engaño y el daño ocurre de todas formas; el silencio permite que la práctica escale.',
        marcoPrincipal: 'virtud',
        explicacionMarco:
          'La ética de la virtud examina el coraje moral: lavarse las manos protege tu comodidad, pero renuncia a la responsabilidad de frenar un daño evitable.',
        principioAcm: 'ACM 1.2 (Evitar el daño) exige mitigar o reportar daños previsibles, no solo evitar ejecutarlos directamente.',
        riesgo: 'medio',
        actoresAfectados: ['Compañero que hereda la tarea', 'Población afectada por emisiones', 'Empresa'],
      },
    ],
  },
  ubicacion: {
    id: 'ubicacion',
    titulo: 'App del clima que monetiza coordenadas GPS',
    contexto:
      'Desarrollas una app gratuita de pronóstico del clima. El área comercial propone integrar un SDK de terceros que recolecta coordenadas GPS cada 5 minutos en segundo plano y las vende a intermediarios de datos, mencionándolo solo en la página 14 de los términos.',
    pregunta: '¿Qué propuesta defiendes en la revisión de diseño?',
    opciones: [
      {
        id: 'ocultar-en-terminos',
        etiqueta: 'Integrar el SDK y ocultarlo en términos largos',
        resumen: 'Se activa la recolección continua por defecto y se justifica con un texto legal extenso que casi nadie lee.',
        consecuenciaInmediata: 'La app genera ingresos rápidos por venta de datos sin cambiar la interfaz principal.',
        consecuenciaLargoPlazo:
          'Las trayectorias GPS revelan domicilio, trabajo, clínicas y rutinas sensibles; la empresa se expone a sanciones legales y pérdida total de usuarios.',
        marcoPrincipal: 'deontologia',
        explicacionMarco:
          'La deontología rechaza tratar a las personas como un simple medio de extracción sin consentimiento informado y libre.',
        principioAcm: 'ACM 1.6 (Respetar la privacidad) — vulnerado al recolectar datos innecesarios sin consentimiento claro.',
        riesgo: 'alto',
        actoresAfectados: ['Personas usuarias', 'Familias y contactos', 'Reputación del equipo'],
      },
      {
        id: 'minimizar-datos',
        etiqueta: 'Pedir solo ciudad aproximada y sin SDK de venta',
        resumen: 'Usas ubicación aproximada solo al abrir la app (o código postal manual) y propones monetización sin rastreo.',
        consecuenciaInmediata: 'Los ingresos iniciales son menores y el área comercial debe probar otro modelo (suscripción o patrocinio contextual).',
        consecuenciaLargoPlazo:
          'Cumples el principio de minimización y la LFPDPPP, reduces drásticamente el riesgo de filtración y construyes confianza duradera.',
        marcoPrincipal: 'consecuencialismo',
        explicacionMarco:
          'El consecuencialismo compara el ingreso marginal con el daño severo de exponer ubicaciones exactas; minimizar datos reduce el riesgo global.',
        principioAcm: 'ACM 1.6 (Respetar la privacidad): recolectar únicamente el mínimo necesario para el propósito legítimo.',
        riesgo: 'bajo',
        actoresAfectados: ['Personas usuarias', 'Equipo comercial', 'Cumplimiento legal'],
      },
      {
        id: 'opt-in-claro',
        etiqueta: 'Consentimiento explícito, desactivado por defecto',
        resumen: 'La app funciona con ciudad manual; si el usuario activa ubicación precisa, se explica claramente para qué se usa y nunca se vende a terceros.',
        consecuenciaInmediata: 'Requiere diseñar una pantalla clara de permisos y controles sencillos de revocación.',
        consecuenciaLargoPlazo:
          'Respeta la autonomía de la persona usuaria y habilita los derechos ARCO (acceso, rectificación, cancelación y oposición) desde el diseño.',
        marcoPrincipal: 'virtud',
        explicacionMarco:
          'Refleja transparencia y respeto como hábitos profesionales: diseñar controles honestos en vez de patrones oscuros.',
        principioAcm: 'ACM 1.6 (Respetar la privacidad) y 1.3 (Ser honesto y digno de confianza).',
        riesgo: 'bajo',
        actoresAfectados: ['Personas usuarias', 'Equipo de diseño e ingeniería'],
      },
    ],
  },
  sesgoIa: {
    id: 'sesgoIa',
    titulo: 'Modelo de filtrado de currículums con sesgo histórico',
    contexto:
      'Tu equipo entrenó un modelo con 10 años de contrataciones pasadas para ordenar solicitudes de empleo. Al auditarlo, descubres que penaliza currículums que mencionan actividades o escuelas asociadas con mujeres, porque el historial tenía mayoría masculina.',
    pregunta: '¿Qué recomendación llevas antes de salir a producción?',
    opciones: [
      {
        id: 'lanzar-igual',
        etiqueta: 'Lanzarlo porque tiene alta precisión global',
        resumen: 'Priorizas la métrica promedio sobre datos históricos y ahorras horas de revisión manual.',
        consecuenciaInmediata: 'Recursos Humanos procesa solicitudes más rápido desde la primera semana.',
        consecuenciaLargoPlazo:
          'El sistema automatiza y amplifica la discriminación pasada, descarta talento calificado y expone a la organización a demandas laborales.',
        marcoPrincipal: 'deontologia',
        explicacionMarco:
          'Desde la deontología, discriminar sistemáticamente a un grupo viola el principio de trato justo e igual dignidad, sin importar la eficiencia ganada.',
        principioAcm: 'ACM 1.4 (Ser justo y tomar medidas para no discriminar) — vulnerado directamente.',
        riesgo: 'alto',
        actoresAfectados: ['Personas candidatas descartadas', 'Equipo de Recursos Humanos', 'Organización'],
      },
      {
        id: 'quitar-columna-genero',
        etiqueta: 'Borrar solo la columna de género y lanzar',
        resumen: 'Eliminas el atributo explícito de género pero dejas el texto libre y los datos históricos sin reequilibrar.',
        consecuenciaInmediata: 'Parece una corrección rápida y permite cumplir la fecha de entrega.',
        consecuenciaLargoPlazo:
          'El sesgo persiste a través de variables sustitutas (proxies) como nombres de organizaciones o redacción; el problema solo queda oculto.',
        marcoPrincipal: 'consecuencialismo',
        explicacionMarco:
          'Las consecuencias reales casi no mejoran porque el daño discriminatorio continúa operando por variables correlacionadas.',
        principioAcm: 'ACM 2.5 (Dar evaluaciones exhaustivas y completas de los sistemas y sus impactos).',
        riesgo: 'medio',
        actoresAfectados: ['Personas candidatas', 'Auditores internos', 'Equipo de datos'],
      },
      {
        id: 'detener-auditar',
        etiqueta: 'Frenar el despliegue, auditar métricas por grupo y mantener decisión humana',
        resumen: 'Detienes el lanzamiento, evalúas tasas de falsos negativos por subgrupo y limitas el software a tareas administrativas sin puntaje opaco.',
        consecuenciaInmediata: 'Se pospone la automatización del filtrado y se invierte tiempo en pruebas de equidad y revisión del proceso.',
        consecuenciaLargoPlazo:
          'Evitas institucionalizar un sesgo injusto, mejoras la calidad del proceso de selección y cumples con el marco NIST AI RMF.',
        marcoPrincipal: 'virtud',
        explicacionMarco:
          'Demuestra rigor técnico y responsabilidad profesional: reconocer cuándo un modelo no es apto para decidir sobre oportunidades humanas.',
        principioAcm: 'ACM 1.4 (Equidad y no discriminación) y 2.5 (Evaluación rigurosa de impactos).',
        riesgo: 'bajo',
        actoresAfectados: ['Personas candidatas', 'Recursos Humanos', 'Equipo de ciencia de datos'],
      },
    ],
  },
  vulnerabilidad: {
    id: 'vulnerabilidad',
    titulo: 'Hallazgo de una falla crítica en un portal público',
    contexto:
      'Mientras revisas una consulta legítima en un portal universitario, notas que cambiar un parámetro en la URL expone datos personales de otros estudiantes (IDOR). No tienes autorización escrita para hacer pruebas de penetración.',
    pregunta: '¿Cómo actúas tras detectar el comportamiento anómalo?',
    opciones: [
      {
        id: 'descargar-base',
        etiqueta: 'Descargar cientos de registros para demostrar la gravedad',
        resumen: 'Automatizas un script para extraer la base completa y probar que la falla es crítica.',
        consecuenciaInmediata: 'Obtienes evidencia irrefutable, pero accedes sin permiso a datos personales de terceros.',
        consecuenciaLargoPlazo:
          'Cruzas la línea del acceso ilícito a sistemas informáticos, causas una exposición real de datos y puedes enfrentar sanciones legales y disciplinarias.',
        marcoPrincipal: 'deontologia',
        explicacionMarco:
          'La deontología subraya que un fin bueno (mejorar la seguridad) no autoriza invadir la privacidad ni exceder el acceso permitido.',
        principioAcm: 'ACM 1.6 (Privacidad) y 2.8 (Acceder a recursos solo con autorización) — vulnerados.',
        riesgo: 'alto',
        actoresAfectados: ['Estudiantes expuestos', 'Institución', 'Tu situación legal'],
      },
      {
        id: 'publicar-redes',
        etiqueta: 'Publicar los detalles técnicos en redes sociales el mismo día',
        resumen: 'Haces público el fallo de inmediato para presionar a la institución a corregirlo rápido.',
        consecuenciaInmediata: 'Generas atención pública rápida, pero también entregas un ataque listo a actores maliciosos antes de que exista parche.',
        consecuenciaLargoPlazo:
          'Aumenta la probabilidad de explotación activa y robo masivo de datos antes de que el equipo técnico pueda cerrar la brecha.',
        marcoPrincipal: 'consecuencialismo',
        explicacionMarco:
          'El daño previsible de exponer a miles de personas sin ventana de corrección supera el beneficio de presionar públicamente.',
        principioAcm: 'ACM 1.2 (Evitar el daño): la divulgación sin aviso previo multiplica el riesgo para víctimas inocentes.',
        riesgo: 'alto',
        actoresAfectados: ['Estudiantes', 'Equipo de TI', 'Comunidad universitaria'],
      },
      {
        id: 'divulgacion-coordinada',
        etiqueta: 'Detener pruebas, documentar el mínimo necesario y reportar por canal oficial',
        resumen: 'No accedes a datos de terceros, redactas un reporte técnico claro con pasos mínimos y lo envías al contacto de seguridad con un plazo razonable.',
        consecuenciaInmediata: 'El equipo responsable recibe información accionable sin pánico ni explotación externa.',
        consecuenciaLargoPlazo:
          'La vulnerabilidad se corrige de forma ordenada, se protege a los estudiantes y actúas bajo estándares de divulgación coordinada (CVD).',
        marcoPrincipal: 'virtud',
        explicacionMarco:
          'Combina prudencia, honestidad y responsabilidad ciudadana: priorizas proteger a las personas por encima del protagonismo.',
        principioAcm: 'ACM 1.2 (Evitar el daño), 1.6 (Privacidad) y 2.8 (Respetar autorización de acceso).',
        riesgo: 'bajo',
        actoresAfectados: ['Estudiantes protegidos', 'Equipo de seguridad institucional'],
      },
    ],
  },
  licencia: {
    id: 'licencia',
    titulo: 'Biblioteca con licencia GPL en un producto cerrado',
    contexto:
      'Para entregar a tiempo una aplicación comercial de código cerrado, un compañero copia varios archivos de una biblioteca publicada bajo GPLv3, quita los encabezados de copyright y propone subirlos al repositorio privado.',
    pregunta: '¿Qué decisión tomas en la revisión de código (PR)?',
    opciones: [
      {
        id: 'aprobar-pr',
        etiqueta: 'Aprobar el PR porque nadie verá el repositorio privado',
        resumen: 'Ignoras la licencia y los encabezados eliminados para no retrasar el lanzamiento.',
        consecuenciaInmediata: 'La funcionalidad queda lista hoy sin escribir código adicional.',
        consecuenciaLargoPlazo:
          'Infringes derechos de autor y la licencia GPLv3; si se distribuye el producto, la empresa enfrenta demandas, retiro forzoso del software y pérdida de credibilidad.',
        marcoPrincipal: 'deontologia',
        explicacionMarco:
          'Respetar la autoría y los términos de una licencia es un deber jurídico y ético; la probabilidad de no ser descubierto no vuelve justa la acción.',
        principioAcm: 'ACM 1.5 (Respetar el trabajo necesario para producir nuevas ideas y obras creativas) — vulnerado.',
        riesgo: 'alto',
        actoresAfectados: ['Autores originales', 'Empresa y clientes', 'Equipo de desarrollo'],
      },
      {
        id: 'pedir-alternativa',
        etiqueta: 'Rechazar el PR y elegir una alternativa compatible o cumplir GPLv3',
        resumen: 'Explicas el conflicto de licencia, pides retirar el código copiado y propones usar una biblioteca MIT/Apache-2.0, escribir una implementación propia o abrir el código bajo GPLv3.',
        consecuenciaInmediata: 'El PR se detiene uno o dos días mientras se sustituye la dependencia o se acuerda la licencia del proyecto.',
        consecuenciaLargoPlazo:
          'El producto nace legalmente limpio, se respeta el ecosistema de software libre y el equipo aprende a auditar licencias antes de copiar código.',
        marcoPrincipal: 'virtud',
        explicacionMarco:
          'Practicas la integridad profesional en la revisión de código: corriges un problema a tiempo en vez de heredar deuda legal.',
        principioAcm: 'ACM 1.5 (Respetar la propiedad intelectual y dar crédito adecuado).',
        riesgo: 'bajo',
        actoresAfectados: ['Autores de software libre', 'Equipo de ingeniería', 'Clientes'],
      },
      {
        id: 'dejar-comentario-y-aprobar',
        etiqueta: 'Dejar un comentario avisando pero aprobar de todas formas',
        resumen: 'Mencionas la licencia en el PR para cubrirte, pero apruebas el merge para no frenar el sprint.',
        consecuenciaInmediata: 'Evitas una discusión incómoda en el momento y el código entra a la rama principal.',
        consecuenciaLargoPlazo:
          'La infracción llega a producción y resulta mucho más cara de corregir después del lanzamiento.',
        marcoPrincipal: 'consecuencialismo',
        explicacionMarco:
          'El costo de arreglar una infracción en producción es mucho mayor que corregirla en un PR antes de integrar.',
        principioAcm: 'ACM 2.5 y 1.5: una revisión responsable frena riesgos legales y éticos antes de integrarlos.',
        riesgo: 'medio',
        actoresAfectados: ['Equipo', 'Empresa', 'Autores originales'],
      },
    ],
  },
};

export function obtenerEscenario(escenarioId?: string, personalizado?: EscenarioEtico): EscenarioEtico | undefined {
  if (personalizado) return personalizado;
  if (!escenarioId) return undefined;
  return ESCENARIOS_FO18[escenarioId];
}

export function evaluarDecision(escenario: EscenarioEtico, opcionId: string): ResultadoDecision | undefined {
  const opcion = escenario.opciones.find((item) => item.id === opcionId);
  if (!opcion) return undefined;

  return {
    opcion,
    marco: ETIQUETAS_MARCO[opcion.marcoPrincipal],
    etiquetaRiesgo: ETIQUETAS_RIESGO[opcion.riesgo],
    alternativasRestantes: Math.max(0, escenario.opciones.length - 1),
  };
}

export function contarOpcionesExploradas(
  exploradas: ReadonlySet<string>,
  total: number,
): ProgresoExploracion {
  const seguroTotal = Math.max(0, total);
  const cantidad = Math.min(exploradas.size, seguroTotal);
  const porcentaje = seguroTotal === 0 ? 0 : Math.round((cantidad / seguroTotal) * 100);

  return {
    exploradas: cantidad,
    total: seguroTotal,
    porcentaje,
    completo: seguroTotal > 0 && cantidad >= seguroTotal,
  };
}
