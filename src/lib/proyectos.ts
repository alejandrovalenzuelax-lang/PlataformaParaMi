export type PasoProyecto = {
  id: string;
  titulo: string;
  detalle: string;
};

export type RecursoProyecto = {
  titulo: string;
  url: string;
  nota: string;
};

export type ReferenciaLeccion = {
  coleccion: 'ruta' | 'materias';
  prefijo: string;
  respaldoHref: string;
  respaldoTitulo: string;
};

export type ProyectoPuente = {
  slug: string;
  titulo: string;
  une: string;
  etapa: number;
  resumen: string;
  objetivo: string;
  requisitos: string[];
  pasos: PasoProyecto[];
  criteriosTerminado: string[];
  recursos: RecursoProyecto[];
  leccionesPrevias: ReferenciaLeccion[];
};

export type EstadoProyecto = {
  proyecto: string;
  pasos: string[];
  actualizado: string;
};

export const proyectosPuente: ProyectoPuente[] = [
  {
    slug: 'sitios-para-negocios',
    titulo: 'Sitios para negocios',
    une: 'Fullstack',
    etapa: 1,
    resumen: 'Sitios estáticos rápidos y accesibles para negocios locales: primer ingreso y portafolio.',
    objetivo: 'Construir y publicar un sitio estático real para un negocio local (o un caso ficticio completo si aún no tienes cliente) con diseño adaptable, accesibilidad cuidada y tiempos de carga rápidos en celular.',
    requisitos: [
      'HTML semántico (encabezados ordenados, landmarks, formularios accesibles) y CSS adaptable desde 360 px.',
      'Contenido real del negocio: servicios, horarios, ubicación, contacto y preguntas frecuentes.',
      'Imágenes optimizadas (WebP o AVIF) con texto alternativo descriptivo.',
      'Despliegue público con HTTPS en GitHub Pages, Cloudflare Pages o Netlify.',
    ],
    pasos: [
      { id: 'entrevista', titulo: 'Definir alcance y contenido', detalle: 'Reúne servicios, precios o rangos, horarios, dirección y medios de contacto en un documento corto.' },
      { id: 'boceto', titulo: 'Bocetar versión móvil y escritorio', detalle: 'Dibuja la estructura de inicio, servicios y contacto priorizando la pantalla del teléfono.' },
      { id: 'maquetacion', titulo: 'Maquetar con HTML semántico y CSS', detalle: 'Construye la página sin frameworks pesados, verificando contraste y navegación con teclado.' },
      { id: 'imagenes', titulo: 'Optimizar fotos e íconos', detalle: 'Convierte imágenes a WebP/AVIF, fija dimensiones y escribe atributos alt útiles.' },
      { id: 'rendimiento', titulo: 'Medir rendimiento y accesibilidad', detalle: 'Corre Lighthouse en modo móvil y corrige alertas de contraste, peso o etiquetas faltantes.' },
      { id: 'publicacion', titulo: 'Publicar con HTTPS y documentar', detalle: 'Sube el repositorio a GitHub, activa el despliegue y redacta un README con capturas y decisiones.' },
    ],
    criteriosTerminado: [
      'Lighthouse móvil con 90 o más en rendimiento y accesibilidad.',
      'Se puede navegar todo el sitio usando únicamente el teclado (Tab, Shift+Tab, Enter).',
      'Funciona sin desbordamiento horizontal en 360 px de ancho.',
      'Publicado con URL accesible y repositorio limpio con README.',
    ],
    recursos: [
      { titulo: 'MDN · Desarrollo web desde cero', url: 'https://developer.mozilla.org/es/docs/Learn_web_development', nota: 'Guía base de HTML semántico, CSS adaptable y JavaScript.' },
      { titulo: 'web.dev · Learn Accessibility', url: 'https://web.dev/learn/accessibility', nota: 'Curso práctico y gratuito de accesibilidad web.' },
      { titulo: 'Astro · Getting Started', url: 'https://docs.astro.build/en/getting-started/', nota: 'Documentación oficial para sitios estáticos rápidos.' },
    ],
    leccionesPrevias: [
      { coleccion: 'ruta', prefijo: 'fullstack/01-', respaldoHref: '/ruta/#fullstack', respaldoTitulo: 'HTML, CSS y accesibilidad' },
      { coleccion: 'ruta', prefijo: 'fullstack/02-', respaldoHref: '/ruta/#fullstack', respaldoTitulo: 'JavaScript moderno' },
      { coleccion: 'materias', prefijo: 'fp26/02-', respaldoHref: '/materias/fp26/', respaldoTitulo: 'FP26 · HTML semántico y accesibilidad' },
    ],
  },
  {
    slug: 'tablero-datos-abiertos',
    titulo: 'Tablero de datos abiertos',
    une: 'ML + Fullstack',
    etapa: 2,
    resumen: 'Datos abiertos limpiados en Python y mostrados en un tablero web interactivo (puente con FO19).',
    objetivo: 'Descargar un conjunto real de datos abiertos públicos, documentar su limpieza reproducible en Python con pandas y publicar un tablero web accesible con indicadores claros y fuentes citadas.',
    requisitos: [
      'Fuente pública oficial con licencia clara y fecha de descarga documentada.',
      'Script reproducible en Python (pandas) que limpie nulos, tipos y duplicados y genere un JSON/CSV resumido.',
      'Tablero web con al menos 3 indicadores (KPIs), filtros interactivos y tabla o gráfica accesible.',
      'Sección de metodología y límites del conjunto de datos.',
    ],
    pasos: [
      { id: 'elegir-dataset', titulo: 'Elegir y documentar el conjunto de datos', detalle: 'Selecciona una tabla pública (por ejemplo, censos o economía), guarda su URL y fecha de descarga.' },
      { id: 'limpieza', titulo: 'Escribir el flujo de limpieza en Python', detalle: 'Automatiza normalización de columnas, manejo de nulos y verificación de totales con pandas.' },
      { id: 'indicadores', titulo: 'Definir preguntas e indicadores', detalle: 'Escoge 3 a 5 preguntas concretas que el tablero responderá sin saturar la pantalla.' },
      { id: 'exportar-resumen', titulo: 'Exportar datos ligeros para la web', detalle: 'Genera un archivo JSON compacto ya agregado para que el navegador cargue rápido.' },
      { id: 'interfaz', titulo: 'Construir el tablero web con filtros', detalle: 'Crea tarjetas de KPIs, filtros por categoría o año y una tabla equivalente en texto para accesibilidad.' },
      { id: 'publicar-tablero', titulo: 'Publicar y verificar enlaces y datos', detalle: 'Sube código y script reproducible al repo y comprueba que los totales coinciden con la fuente.' },
    ],
    criteriosTerminado: [
      'Ejecutar el script de Python desde cero reproduce exactamente el archivo que consume la web.',
      'Cada cifra mostrada tiene unidad, periodo y fuente citada.',
      'Los filtros funcionan con teclado y las gráficas tienen alternativa en tabla o texto.',
      'El tablero carga en menos de 2 segundos y no supera 150 KB de JS propio comprimido.',
    ],
    recursos: [
      { titulo: 'pandas · Intro Tutorials', url: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html', nota: 'Limpieza, filtrado y agregación paso a paso.' },
      { titulo: 'Python · Tutorial oficial', url: 'https://docs.python.org/3/tutorial/index.html', nota: 'Referencia de estructuras y lectura de archivos.' },
      { titulo: 'web.dev · Learn Accessibility', url: 'https://web.dev/learn/accessibility', nota: 'Cómo hacer tablas y controles accesibles.' },
    ],
    leccionesPrevias: [
      { coleccion: 'ruta', prefijo: 'ml/01-', respaldoHref: '/ruta/#ml', respaldoTitulo: 'Datos con pandas' },
      { coleccion: 'ruta', prefijo: 'ml/02-', respaldoHref: '/ruta/#ml', respaldoTitulo: 'Estadística y probabilidad' },
      { coleccion: 'materias', prefijo: 'fo19/04-', respaldoHref: '/materias/fo19/', respaldoTitulo: 'FO19 · ETL y limpieza de datos' },
    ],
  },
  {
    slug: 'app-con-modelo',
    titulo: 'App con modelo',
    une: 'Fullstack + ML',
    etapa: 3,
    resumen: 'Una aplicación web que consume un modelo propio servido por una API (por ejemplo, clasificar gastos).',
    objetivo: 'Entrenar un modelo clásico reproducible en scikit-learn, exponerlo mediante una API con validación de entrada y conectarlo a una interfaz web clara que muestre la predicción y sus límites.',
    requisitos: [
      'Modelo entrenado con división entrenamiento/validación/prueba y métricas reportadas (precisión, recall o MAE).',
      'API HTTP que valide el esquema de entrada, devuelva predicción y confianza, y maneje errores con códigos HTTP correctos.',
      'Interfaz web donde la persona usuaria pruebe casos reales y vea cuándo el modelo puede equivocarse.',
      'Pruebas automatizadas del endpoint y del preprocesamiento.',
    ],
    pasos: [
      { id: 'problema-datos', titulo: 'Acotar el problema y preparar datos', detalle: 'Define entradas, etiqueta objetivo y divide los datos sin fuga de información.' },
      { id: 'linea-base', titulo: 'Entrenar línea base y evaluar', detalle: 'Empieza con un modelo simple en scikit-learn y registra sus métricas en prueba.' },
      { id: 'pipeline-serializar', titulo: 'Empaquetar el pipeline', detalle: 'Incluye preprocesamiento y modelo en un solo Pipeline reproducible para evitar desajustes en producción.' },
      { id: 'api-prediccion', titulo: 'Crear la API con validación estricta', detalle: 'Expón POST /predecir validando tipos, rangos y tamaño de entrada.' },
      { id: 'frontend-modelo', titulo: 'Conectar la interfaz web', detalle: 'Construye el formulario accesible, muestra estado de carga, resultado y explicación de límites.' },
      { id: 'pruebas-api', titulo: 'Agregar pruebas y documentar despliegue', detalle: 'Prueba casos válidos e inválidos y documenta cómo levantar el servicio localmente.' },
    ],
    criteriosTerminado: [
      'El entrenamiento y la evaluación se reproducen con un solo comando.',
      'La API rechaza entradas mal formadas con 400/422 y responde en menos de 300 ms en local.',
      'La interfaz explica con claridad que la salida es una estimación probabilística, no una certeza.',
      'Incluye pruebas automatizadas en verde.',
    ],
    recursos: [
      { titulo: 'scikit-learn · Getting Started', url: 'https://scikit-learn.org/stable/getting_started.html', nota: 'Pipelines, validación cruzada y métricas.' },
      { titulo: 'MDN · Desarrollo web desde cero', url: 'https://developer.mozilla.org/es/docs/Learn_web_development', nota: 'Consumo de APIs con fetch y manejo de errores.' },
      { titulo: 'Playwright · Introducción', url: 'https://playwright.dev/docs/intro', nota: 'Pruebas de extremo a extremo para el flujo completo.' },
    ],
    leccionesPrevias: [
      { coleccion: 'ruta', prefijo: 'ml/04-', respaldoHref: '/ruta/#ml', respaldoTitulo: 'Qué es aprender' },
      { coleccion: 'ruta', prefijo: 'ml/05-', respaldoHref: '/ruta/#ml', respaldoTitulo: 'Regresión lineal' },
      { coleccion: 'ruta', prefijo: 'fullstack/04-', respaldoHref: '/ruta/#fullstack', respaldoTitulo: 'Tu primer cliente web' },
    ],
  },
  {
    slug: 'app-endurecida',
    titulo: 'App endurecida',
    une: 'Fullstack + Seguridad',
    etapa: 3,
    resumen: 'La aplicación de etapa 3 endurecida con modelado de amenazas, CSP, pruebas de seguridad y su informe.',
    objetivo: 'Auditar y endurecer una aplicación web propia contra los riesgos del OWASP Top 10: configurar encabezados de seguridad, validar entradas, proteger sesiones, automatizar pruebas y redactar un informe técnico.',
    requisitos: [
      'Modelado de amenazas escrito (activos, superficies de ataque, amenazas STRIDE y mitigaciones).',
      'Encabezados de seguridad verificados: Content-Security-Policy estricta, X-Content-Type-Options, Referrer-Policy.',
      'Validación de entradas en servidor, consultas parametrizadas y control de acceso verificado.',
      'Informe de hallazgos y correcciones probadas en entorno local controlado.',
    ],
    pasos: [
      { id: 'amenazas', titulo: 'Escribir el modelado de amenazas', detalle: 'Dibuja el flujo de datos y lista qué puede fallar en autenticación, entradas y dependencias.' },
      { id: 'encabezados', titulo: 'Configurar CSP y encabezados de respuesta', detalle: 'Elimina scripts o estilos en línea inseguros y comprueba que la CSP no bloquee funciones legítimas.' },
      { id: 'entradas-sesion', titulo: 'Revisar validación y control de acceso', detalle: 'Verifica que cada ruta protegida compruebe sesión y permisos en el servidor, sin confiar en el cliente.' },
      { id: 'dependencias', titulo: 'Auditar secretos y dependencias', detalle: 'Comprueba que no existan secretos en el historial de Git y actualiza paquetes vulnerables.' },
      { id: 'pruebas-seguridad', titulo: 'Automatizar pruebas de seguridad en local', detalle: 'Añade pruebas E2E que verifiquen CSP sin violaciones y rechazo de entradas maliciosas en local.' },
      { id: 'informe-seguridad', titulo: 'Redactar el informe final', detalle: 'Documenta cada hallazgo, severidad, corrección aplicada y evidencia de verificación.' },
    ],
    criteriosTerminado: [
      'Zero violaciones de CSP al recorrer todas las rutas en Playwright.',
      'Ningún secreto en código ni en historial; todas las entradas validadas con esquema.',
      'Modelado de amenazas e informe técnico claros y reproducibles en el repositorio.',
      'CI en verde ejecutando pruebas funcionales y de seguridad.',
    ],
    recursos: [
      { titulo: 'OWASP Top 10', url: 'https://owasp.org/Top10/', nota: 'Lista de referencia de los riesgos más críticos en aplicaciones web.' },
      { titulo: 'Playwright · Introducción', url: 'https://playwright.dev/docs/intro', nota: 'Automatización de verificaciones de CSP y flujos protegidos.' },
      { titulo: 'MDN · Desarrollo web desde cero', url: 'https://developer.mozilla.org/es/docs/Learn_web_development', nota: 'Referencia de encabezados HTTP y seguridad en navegadores.' },
    ],
    leccionesPrevias: [
      { coleccion: 'ruta', prefijo: 'seguridad/01-', respaldoHref: '/ruta/#seguridad', respaldoTitulo: 'Mentalidad y ética' },
      { coleccion: 'ruta', prefijo: 'seguridad/04-', respaldoHref: '/ruta/#seguridad', respaldoTitulo: 'OWASP Top 10' },
      { coleccion: 'materias', prefijo: 'fp26/04-', respaldoHref: '/materias/fp26/', respaldoTitulo: 'FP26 · JavaScript, DOM y seguridad' },
    ],
  },
  {
    slug: 'detector-de-phishing',
    titulo: 'Detector de phishing',
    une: 'ML + Seguridad',
    etapa: 4,
    resumen: 'Un clasificador de correos o URLs sospechosas con su evaluación, falsos positivos y límites.',
    objetivo: 'Construir un clasificador reproducible que identifique URLs o mensajes sospechosos de phishing usando características explicables, evaluando falsos positivos, falsos negativos y ataques de evasión.',
    requisitos: [
      'Dataset público etiquetado (solo ejemplos benignos y muestras públicas documentadas; nunca credenciales reales).',
      'Extracción de características interpretables (longitud de URL, subdominios, punycode, urgencia léxica).',
      'Evaluación con matriz de confusión, precisión, recall y análisis de errores.',
      'Documento honesto de límites: cómo un atacante podría evadir el clasificador y por qué no reemplaza a MFA ni capacitación.',
    ],
    pasos: [
      { id: 'dataset-phishing', titulo: 'Reunir y auditar el conjunto de datos', detalle: 'Usa muestras públicas etiquetadas, verifica balance de clases y elimina duplicados para evitar fuga.' },
      { id: 'caracteristicas', titulo: 'Extraer señales explicables', detalle: 'Implementa funciones puras para medir estructura de URL o señales textuales y pruébalas con casos unitarios.' },
      { id: 'modelos-comparar', titulo: 'Entrenar y comparar modelos', detalle: 'Compara regresión logística contra árboles o bosques aleatorios con validación cruzada.' },
      { id: 'matriz-errores', titulo: 'Analizar falsos positivos y falsos negativos', detalle: 'Explica qué cuesta más en este dominio y ajusta el umbral de decisión con criterio.' },
      { id: 'evasion-limites', titulo: 'Probar evasión y documentar límites', detalle: 'Construye casos borde benignos y adversarios en local para mostrar dónde falla el detector.' },
      { id: 'demo-informe', titulo: 'Entregar demo local e informe', detalle: 'Incluye una herramienta CLI o web local que explique qué señales activaron cada alerta.' },
    ],
    criteriosTerminado: [
      'Matriz de confusión, precisión y recall reportados sobre un conjunto de prueba separado.',
      'Cada predicción explica al menos 2 señales concretas que influyeron en el resultado.',
      'Sección explícita de riesgos, sesgos del dataset y límites frente a ataques nuevos.',
      'Código limpio con pruebas unitarias sobre la extracción de características.',
    ],
    recursos: [
      { titulo: 'scikit-learn · Getting Started', url: 'https://scikit-learn.org/stable/getting_started.html', nota: 'Clasificadores, pipelines y métricas de evaluación.' },
      { titulo: 'OWASP Top 10', url: 'https://owasp.org/Top10/', nota: 'Contexto de defensas complementarias en seguridad.' },
      { titulo: 'pandas · Intro Tutorials', url: 'https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html', nota: 'Exploración y balanceo de datos tabulares.' },
    ],
    leccionesPrevias: [
      { coleccion: 'ruta', prefijo: 'seguridad/02-', respaldoHref: '/ruta/#seguridad', respaldoTitulo: 'Higiene personal y phishing' },
      { coleccion: 'ruta', prefijo: 'ml/04-', respaldoHref: '/ruta/#ml', respaldoTitulo: 'Qué es aprender' },
      { coleccion: 'materias', prefijo: 'fo18/05-', respaldoHref: '/materias/fo18/', respaldoTitulo: 'FO18 · Ética en IA' },
    ],
  },
];

export function obtenerProyectoPorSlug(slug: string): ProyectoPuente | undefined {
  return proyectosPuente.find((p) => p.slug === slug);
}

export function alternarPaso(marcados: readonly string[], pasoId: string): string[] {
  const conjunto = new Set(marcados);
  if (conjunto.has(pasoId)) conjunto.delete(pasoId);
  else conjunto.add(pasoId);
  return [...conjunto].sort();
}

export function calcularAvanceProyecto(
  proyecto: ProyectoPuente,
  marcados: readonly string[],
): { completados: number; total: number; porcentaje: number; terminado: boolean } {
  const validos = new Set(proyecto.pasos.map((p) => p.id));
  const completados = marcados.filter((id) => validos.has(id)).length;
  const total = proyecto.pasos.length;
  const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0;
  return {
    completados,
    total,
    porcentaje,
    terminado: total > 0 && completados === total,
  };
}
