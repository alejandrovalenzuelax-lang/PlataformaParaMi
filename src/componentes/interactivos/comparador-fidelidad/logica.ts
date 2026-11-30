export type NivelFidelidad = 'boceto' | 'wireframe' | 'alta-fidelidad';

export interface EtapaPrototipo {
  id: NivelFidelidad;
  titulo: string;
  tiempoTipico: string;
  herramienta: string;
  objetivo: string;
  queSeValida: string[];
  queEvitar: string;
}

export interface PasoPruebaUsuario {
  id: string;
  fase: 'Antes' | 'Durante' | 'Después';
  texto: string;
}

export const ETAPAS_PROTOTIPO: EtapaPrototipo[] = [
  {
    id: 'boceto',
    titulo: '1. Boceto (baja fidelidad)',
    tiempoTipico: '5 – 20 min',
    herramienta: 'Papel, plumón o pizarrón',
    objetivo: 'Explorar varias ideas rápido y descartar malas estructuras sin apego.',
    queSeValida: ['Flujo general de pantallas', 'Jerarquía básica de bloques', 'Qué sobra antes de diseñar'],
    queEvitar: 'Elegir colores, tipografías o detalles de íconos demasiado pronto.',
  },
  {
    id: 'wireframe',
    titulo: '2. Wireframe (fidelidad media)',
    tiempoTipico: '1 – 3 horas',
    herramienta: 'Figma (escala de grises)',
    objetivo: 'Definir estructura real, textos reales, estados vacíos y navegación en celular y escritorio.',
    queSeValida: ['Claridad de etiquetas y botones', 'Arquitectura de información', 'Flujos clicables con usuarios'],
    queEvitar: 'Usar "Lorem ipsum" en lugar de contenido real que revele desbordamientos.',
  },
  {
    id: 'alta-fidelidad',
    titulo: '3. Prototipo de alta fidelidad',
    tiempoTipico: '1 – 3 días',
    herramienta: 'Figma (tokens, componentes, estados)',
    objetivo: 'Simular el producto final con paleta, contraste AA, tipografía e interacciones reales.',
    queSeValida: ['Legibilidad y contraste real', 'Micro-interacciones y retroalimentación', 'Entrega precisa a desarrollo'],
    queEvitar: 'Invertir días en alta fidelidad sin haber probado antes el flujo en wireframe.',
  },
];

export const CHECKLIST_PRUEBA_USUARIOS: PasoPruebaUsuario[] = [
  { id: 'tarea', fase: 'Antes', texto: 'Definir 3 tareas concretas sin revelar los pasos ni el nombre del botón.' },
  { id: 'personas', fase: 'Antes', texto: 'Reclutar 5 personas del perfil real (con 5 suelen aparecer ~80% de fallos graves).' },
  { id: 'pensar', fase: 'Durante', texto: 'Pedir que piensen en voz alta y recordarles que se evalúa la interfaz, no a ellos.' },
  { id: 'silencio', fase: 'Durante', texto: 'Evitar guiar o defender el diseño; anotar dónde dudan o retroceden.' },
  { id: 'priorizar', fase: 'Después', texto: 'Agrupar hallazgos por severidad y corregir el prototipo antes de programar.' },
];

export function obtenerEtapaPorId(id: NivelFidelidad): EtapaPrototipo {
  return ETAPAS_PROTOTIPO.find((e) => e.id === id) ?? ETAPAS_PROTOTIPO[0];
}

export function calcularAvanceChecklist(marcados: Record<string, boolean>): {
  completados: number;
  total: number;
  porcentaje: number;
} {
  const total = CHECKLIST_PRUEBA_USUARIOS.length;
  const completados = CHECKLIST_PRUEBA_USUARIOS.filter((p) => Boolean(marcados[p.id])).length;
  return {
    completados,
    total,
    porcentaje: total === 0 ? 0 : Math.round((completados / total) * 100),
  };
}
