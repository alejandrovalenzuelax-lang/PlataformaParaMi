export type ElementoCorreo = {
  id: string;
  zona: 'Remitente' | 'Asunto' | 'Saludo' | 'Cuerpo' | 'Enlace';
  texto: string;
  esSenal: boolean;
  explicacion: string;
};

export type CasoCorreo = {
  id: string;
  titulo: string;
  esPhishing: boolean;
  resumen: string;
  elementos: ElementoCorreo[];
};

/**
 * Correos estrictamente ficticios con dominios reservados (.example / .invalid)
 * para entrenar la detección defensiva de señales de phishing.
 */
export const CASOS_CORREO: readonly CasoCorreo[] = [
  {
    id: 'cuenta-ficticia',
    titulo: 'Caso 1 · Aviso urgente de cuenta',
    esPhishing: true,
    resumen: 'Este correo ficticio combina dominio engañoso, urgencia artificial y solicitud de código MFA.',
    elementos: [
      {
        id: 'remitente',
        zona: 'Remitente',
        texto: 'Soporte Banco Imaginario <alertas@banc0-imaginario-seguro.invalid>',
        esSenal: true,
        explicacion: 'El dominio sustituye la «o» por un «0» y agrega guiones ajenos al dominio oficial.',
      },
      {
        id: 'asunto',
        zona: 'Asunto',
        texto: 'URGENTE: Su cuenta se cerrará en 2 horas si no verifica',
        esSenal: true,
        explicacion: 'La presión de tiempo extrema busca impedir que pienses o verifiques por un canal oficial.',
      },
      {
        id: 'saludo',
        zona: 'Saludo',
        texto: 'Estimado cliente,',
        esSenal: false,
        explicacion: 'Un saludo genérico por sí solo no prueba phishing, pero suma sospecha junto con otras señales.',
      },
      {
        id: 'cuerpo',
        zona: 'Cuerpo',
        texto: 'Para evitar el bloqueo definitivo, ingrese su contraseña actual y el código de 6 dígitos que recibirá por SMS.',
        esSenal: true,
        explicacion: 'Ninguna institución legítima te pide entregar tu contraseña ni códigos MFA por enlace o correo.',
      },
      {
        id: 'enlace',
        zona: 'Enlace',
        texto: 'Texto visible: «Ir a mi cuenta» → Destino real: https://acceso-rapido.ejemplo-externo.invalid/validar',
        esSenal: true,
        explicacion: 'El enlace apunta a un dominio distinto al de la organización que dice enviar el mensaje.',
      },
    ],
  },
  {
    id: 'paqueteria-ficticia',
    titulo: 'Caso 2 · Paquete retenido',
    esPhishing: true,
    resumen: 'Simula un cobro pequeño de aduana para capturar datos de tarjeta en un dominio inventado.',
    elementos: [
      {
        id: 'remitente',
        zona: 'Remitente',
        texto: 'Entregas Express Ficticias <envios@mensajeria-premio-hoy.invalid>',
        esSenal: true,
        explicacion: 'Dominio que no coincide con el nombre de la empresa de paquetería ficticia.',
      },
      {
        id: 'asunto',
        zona: 'Asunto',
        texto: 'Último aviso: pague $18 MXN hoy o su paquete será destruido',
        esSenal: true,
        explicacion: 'Combina miedo a perder algo con un monto pequeño para bajar tus defensas.',
      },
      {
        id: 'cuerpo',
        zona: 'Cuerpo',
        texto: 'Su envío #999-EJEMPLO requiere confirmación inmediata de tarjeta bancaria para reprogramar entrega.',
        esSenal: true,
        explicacion: 'Solicita datos bancarios sin haber realizado ningún pedido verificable en la app oficial.',
      },
      {
        id: 'enlace',
        zona: 'Enlace',
        texto: 'Destino real: http://cobro-paquete.ejemplo.invalid/pago (sin HTTPS)',
        esSenal: true,
        explicacion: 'Usa HTTP sin cifrado y un dominio externo no oficial.',
      },
    ],
  },
  {
    id: 'aviso-legitimo',
    titulo: 'Caso 3 · Recordatorio académico legítimo',
    esPhishing: false,
    resumen: 'Mensaje legítimo: dominio oficial consistente, sin amenazas ni petición de credenciales.',
    elementos: [
      {
        id: 'remitente',
        zona: 'Remitente',
        texto: 'Servicios Escolares <escolares@escuela-ejemplo.edu.example>',
        esSenal: false,
        explicacion: 'Coincide con el dominio institucional oficial y no usa imitaciones tipográficas.',
      },
      {
        id: 'asunto',
        zona: 'Asunto',
        texto: 'Calendario de inscripciones del próximo bloque',
        esSenal: false,
        explicacion: 'Asunto informativo y claro, sin amenazas ni urgencia artificial.',
      },
      {
        id: 'cuerpo',
        zona: 'Cuerpo',
        texto: 'Las fechas de inscripción estarán abiertas del 10 al 20 del mes. Para consultarlas, entra directamente desde tu marcador habitual del portal escolar.',
        esSenal: false,
        explicacion: 'Invita a acceder por tu canal habitual y nunca pide contraseñas ni códigos.',
      },
      {
        id: 'enlace',
        zona: 'Enlace',
        texto: 'Sin enlaces de inicio de sesión ni adjuntos ejecutables.',
        esSenal: false,
        explicacion: 'Evitar enlaces directos de acceso reduce el riesgo de suplantación.',
      },
    ],
  },
];

export type EvaluacionPhishing = {
  aciertos: number;
  totalSenales: number;
  falsosPositivos: number;
  faltantes: number;
  perfecto: boolean;
};

export function evaluarAnalisisCorreo(
  caso: CasoCorreo,
  marcados: readonly string[],
): EvaluacionPhishing {
  const setMarcados = new Set(marcados);
  const senalesReales = caso.elementos.filter((e) => e.esSenal);
  const aciertos = senalesReales.filter((e) => setMarcados.has(e.id)).length;
  const falsosPositivos = caso.elementos.filter((e) => !e.esSenal && setMarcados.has(e.id)).length;
  const faltantes = senalesReales.length - aciertos;

  return {
    aciertos,
    totalSenales: senalesReales.length,
    falsosPositivos,
    faltantes,
    perfecto: faltantes === 0 && falsosPositivos === 0,
  };
}
