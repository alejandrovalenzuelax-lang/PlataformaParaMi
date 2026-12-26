/**
 * Plan de estudio de Howard: qué lección sigue y para qué sirve.
 *
 * Aquí solo se decide el orden. El título, la duración y los enlaces salen de cada
 * lección, y las fechas las calcula `src/lib/plan-estudio.ts` según lo que ya se leyó.
 *
 * Cómo cambiarlo:
 * - Para mover una lección del tronco, cambia su renglón de lugar en `tronco`.
 * - Cada `turnoParalelo` es un hueco para una materia de la universidad. La que toca
 *   sale de `turnos`, en rueda; al terminarse el tronco, siguen las que falten.
 * - Cuando lleguen los temarios oficiales basta con reordenar `turnos` o la lista
 *   de esa materia en `paralelas`, sin tocar el tronco.
 * - Dentro de una misma materia las lecciones van en su orden, salvo las de `ordenPropio`
 *   (lo revisa una prueba).
 */

export const fases = {
  vacaciones: 'Vacaciones: bases para programar',
  web: 'Web y APIs',
  datos: 'Bases de datos',
  apis: 'APIs por dentro',
  frameworks: 'Frameworks: entender cómo funcionan',
  universidad: 'Materias de la universidad, en paralelo',
} as const;

export type Fase = keyof typeof fases;
export type Paso = { fase: Fase; id: string; para: string };

/** Primer día del plan (lunes). */
export const inicioPlan = '2026-12-28';
/** Minutos por día. Las lecciones cortas seguidas se juntan mientras quepan. */
export const minutosPorDia = 60;
/** Tiempo sugerido para el día de repaso o práctica. */
export const minutosRepaso = 45;

export const turnoParalelo = 'turno-paralelo';

/**
 * Materias que el plan recorre en un orden distinto al de su temario, para no pedir algo que aún
 * no se explica: en FP26 el lenguaje JavaScript va antes de usarlo en la página, y en Fullstack
 * TypeScript se deja para cuando hace falta. Cada número es el `orden` de una lección.
 */
export const ordenPropio: Readonly<Record<string, readonly number[]>> = {
  'materias/fp26': [1, 2, 3, 5, 6, 4, 7, 8, 9],
  'ruta/fullstack': [6, 7, 3, 8],
};

export const tronco: readonly (Paso | typeof turnoParalelo)[] = [
  // Semanas 1 y 2
  { fase: 'vacaciones', id: 'ruta/fundamentos/01-la-terminal', para: 'Moverte por la computadora sin depender del ratón.' },
  { fase: 'vacaciones', id: 'materias/fp26/01-como-funciona-la-web-http', para: 'Saber qué pasa entre tu navegador y un servidor.' },
  { fase: 'vacaciones', id: 'ruta/fundamentos/02-git-de-verdad', para: 'Guardar versiones de tu trabajo y no perder nada.' },
  { fase: 'vacaciones', id: 'materias/fp27/01-ejemplo', para: 'Ver cómo decide una computadora con unos y ceros.' },
  { fase: 'vacaciones', id: 'ruta/fundamentos/06-python-desde-cero', para: 'Escribir tus primeros programas útiles.' },
  { fase: 'vacaciones', id: 'materias/fp26/02-html-semantico-y-accesibilidad', para: 'Dar estructura a una página para que todos la entiendan.' },
  { fase: 'vacaciones', id: 'materias/fp27/02-informacion-en-bits', para: 'Entender cómo se guardan números y texto.' },
  { fase: 'vacaciones', id: 'ruta/fundamentos/07-pensar-como-programador', para: 'Partir un problema grande en pasos que sí puedes resolver.' },
  // Semana 3: todo el CSS junto
  { fase: 'web', id: 'materias/fp26/03-css-modelo-cajas-y-maquetacion', para: 'Acomodar los elementos de una página.' },
  { fase: 'universidad', id: 'materias/fp27/03-logica-digital', para: 'Armar decisiones combinando compuertas.' },
  { fase: 'web', id: 'materias/fp26/05-css-maquetacion-adaptable-y-variables', para: 'Lograr que un sitio se vea bien en celular y computadora.' },
  { fase: 'universidad', id: 'materias/fp27/04-aritmetica-y-alu', para: 'Ver cómo suma y resta el procesador.' },
  // Semana 4: el lenguaje JavaScript va antes de usarlo en la página. Entran las materias en paralelo
  { fase: 'web', id: 'materias/fp26/06-javascript-el-lenguaje-y-modulos', para: 'Leer y escribir JavaScript con confianza.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/01-conceptos-modelo-relacional', para: 'Saber por qué los datos se guardan en tablas relacionadas.' },
  turnoParalelo,
  // Semana 5
  { fase: 'web', id: 'materias/fp26/04-javascript-dom-apis-y-seguridad', para: 'Hacer que una página responda, sin abrir huecos de seguridad.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/02-modelo-entidad-relacion', para: 'Dibujar los datos antes de crear las tablas.' },
  turnoParalelo,
  // Semana 6: SQL y modelado caben en un mismo día
  { fase: 'universidad', id: 'materias/fp27/05-logica-secuencial-y-memoria', para: 'Entender cómo recuerda datos un circuito.' },
  turnoParalelo,
  { fase: 'datos', id: 'ruta/fullstack/06-sql', para: 'Hacerle preguntas a una base de datos.' },
  { fase: 'datos', id: 'ruta/fullstack/07-modelado-de-datos', para: 'Pasar de un problema real a tablas.' },
  turnoParalelo,
  // Semana 7
  { fase: 'web', id: 'materias/fp26/07-dom-formularios-y-almacenamiento', para: 'Recibir datos de una persona y guardarlos en el navegador.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/03-normalizacion-1fn-2fn-3fn', para: 'Evitar datos repetidos que luego se contradicen.' },
  turnoParalelo,
  // Semana 8
  { fase: 'web', id: 'materias/fp26/08-asincronia-apis-rest-y-cors', para: 'Pedir y enviar datos a otro sistema: esto es usar una API.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/04-sql-consultas-joins-y-vistas', para: 'Combinar tablas para responder preguntas reales.' },
  turnoParalelo,
  // Semana 9
  { fase: 'web', id: 'ruta/fundamentos/08-redes-del-cable-a-http', para: 'Seguir el camino de un dato por la red.' },
  turnoParalelo,
  { fase: 'universidad', id: 'materias/fp27/06-cpu-y-ensamblador', para: 'Seguir una instrucción por dentro del procesador.' },
  turnoParalelo,
  // Semana 10
  { fase: 'web', id: 'materias/fp26/09-calidad-seguridad-y-proyecto-final', para: 'Juntar todo en un proyecto web completo.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/05-integridad-y-transacciones', para: 'Evitar que un cambio a medias dañe los datos.' },
  turnoParalelo,
  // Semana 11
  { fase: 'universidad', id: 'materias/fp27/07-rendimiento-y-pipeline', para: 'Saber qué hace rápido a un procesador.' },
  turnoParalelo,
  { fase: 'datos', id: 'materias/fp32/07-nosql-y-cuando-usarlo', para: 'Saber cuándo conviene algo distinto a las tablas.' },
  turnoParalelo,
  // Semana 12: TypeScript va antes de las lecciones que lo usan
  { fase: 'apis', id: 'ruta/fullstack/03-typescript', para: 'Leer el código con tipos que aparece en servidores y frameworks.' },
  { fase: 'apis', id: 'materias/fp37/01-el-servidor-ciclo-http', para: 'Seguir una petición desde que llega hasta que se contesta.' },
  turnoParalelo,
  { fase: 'universidad', id: 'materias/fp27/08-jerarquia-de-memoria', para: 'Entender por qué existen la caché y la RAM.' },
  turnoParalelo,
  // Semana 13: primero qué es una API ordenada y luego cómo se programa
  { fase: 'apis', id: 'materias/fp37/02-apis-rest-validacion-openapi', para: 'Reconocer una API ordenada y bien documentada.' },
  { fase: 'apis', id: 'ruta/fullstack/08-backend-con-nodejs', para: 'Ver el otro lado de una API: quién responde y cómo.' },
  turnoParalelo,
  { fase: 'apis', id: 'materias/fp37/04-autenticacion-autorizacion', para: 'Distinguir quién eres de qué tienes permitido hacer.' },
  turnoParalelo,
  // Semanas 14 y 15: la idea de los frameworks, no dominar React. FP31 02 y 03 son más técnicas y quedan opcionales
  { fase: 'universidad', id: 'materias/fp27/09-entrada-salida-y-paralelismo', para: 'Ver cómo se conecta el procesador con todo lo demás.' },
  turnoParalelo,
  { fase: 'frameworks', id: 'materias/fp31/01-por-que-un-framework', para: 'Entender qué problema resuelve un framework.' },
  turnoParalelo,
  { fase: 'frameworks', id: 'materias/fp31/04-frameworks-completos-astro-islas', para: 'Ver cómo está hecha esta misma plataforma.' },
];

/** Orden en que se reparten los turnos paralelos. */
export const turnos = ['fp25', 'fo19', 'fo18', 'fa05'] as const;

export const paralelas: Record<(typeof turnos)[number], readonly Omit<Paso, 'fase'>[]> = {
  fp25: [
    { id: 'materias/fp25/01-que-es-ingenieria-de-software', para: 'Ver el software como un proceso y no solo como código.' },
    { id: 'materias/fp25/02-requisitos', para: 'Aclarar qué se necesita antes de construir.' },
    { id: 'materias/fp25/03-modelado-con-uml', para: 'Explicar un sistema con dibujos sencillos.' },
    { id: 'materias/fp25/04-arquitectura-y-diseno', para: 'Decidir cómo se organiza un sistema y dejar escrito por qué.' },
    { id: 'materias/fp25/05-construccion-git-y-revision', para: 'Trabajar en equipo sobre el mismo código.' },
    { id: 'materias/fp25/06-pruebas-de-software', para: 'Comprobar que algo funciona sin revisarlo a mano.' },
    { id: 'materias/fp25/07-integracion-y-entrega-continuas', para: 'Publicar cambios seguido y con menos riesgo.' },
    { id: 'materias/fp25/08-metodologias-agiles', para: 'Organizar el trabajo en entregas cortas.' },
    { id: 'materias/fp25/09-mantenimiento-y-calidad', para: 'Cuidar un sistema después de entregarlo.' },
  ],
  fo19: [
    { id: 'materias/fo19/01-datos-para-decidir', para: 'Usar datos para decidir y no solo para reportar.' },
    { id: 'materias/fo19/02-indicadores', para: 'Elegir números que sí ayuden a actuar.' },
    { id: 'materias/fo19/03-fuentes-y-calidad', para: 'Saber si puedes confiar en un dato.' },
    { id: 'materias/fo19/04-etl', para: 'Limpiar y juntar datos de varias fuentes.' },
    { id: 'materias/fo19/05-modelo-estrella', para: 'Ordenar tablas para analizarlas fácil.' },
    { id: 'materias/fo19/06-analisis', para: 'Encontrar patrones sin engañarte.' },
    { id: 'materias/fo19/07-visualizacion', para: 'Mostrar una respuesta en un tablero claro.' },
    { id: 'materias/fo19/08-etica-y-gobierno', para: 'Usar datos de personas con cuidado.' },
  ],
  fo18: [
    { id: 'materias/fo18/01-etica-moral-y-valores', para: 'Tener palabras claras para hablar de lo correcto.' },
    { id: 'materias/fo18/02-marcos-para-decidir', para: 'Analizar un dilema paso a paso.' },
    { id: 'materias/fo18/03-codigos-profesionales', para: 'Conocer lo que tu profesión espera de ti.' },
    { id: 'materias/fo18/04-privacidad-y-datos-personales', para: 'Tratar bien los datos de tus clientes.' },
    { id: 'materias/fo18/05-etica-en-ia', para: 'Reconocer sesgos al usar inteligencia artificial.' },
    { id: 'materias/fo18/06-etica-en-ciberseguridad', para: 'Saber cómo avisar de una falla de forma responsable.' },
    { id: 'materias/fo18/07-propiedad-intelectual-y-software-libre', para: 'Elegir licencias y proteger lo que creas.' },
    { id: 'materias/fo18/08-profesion-y-sociedad', para: 'Pensar en quién usa lo que construyes.' },
  ],
  fa05: [
    { id: 'materias/fa05/01-diseno-centrado-en-usuario', para: 'Empezar por la persona y no por la pantalla.' },
    { id: 'materias/fa05/02-fidelidad-boceto-a-alta', para: 'Probar una idea en papel antes de invertirle tiempo.' },
    { id: 'materias/fa05/03-heuristicas-y-pruebas-usuarios', para: 'Encontrar qué confunde a la gente.' },
    { id: 'materias/fa05/04-investigacion-personas-y-empatia', para: 'Entender qué necesita quien te va a usar.' },
    { id: 'materias/fa05/05-ideacion-y-priorizacion', para: 'Generar ideas y elegir la que vale la pena.' },
    { id: 'materias/fa05/06-arquitectura-informacion-y-flujos', para: 'Ordenar pantallas para que nadie se pierda.' },
    { id: 'materias/fa05/07-sistemas-componentes-y-figma', para: 'Diseñar con piezas que se reutilizan.' },
    { id: 'materias/fa05/08-plan-pruebas-iteracion-y-handoff', para: 'Mejorar un prototipo y entregarlo listo para programar.' },
  ],
};
