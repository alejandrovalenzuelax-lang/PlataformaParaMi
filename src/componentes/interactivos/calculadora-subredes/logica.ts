export interface ResultadoSubred {
  ok: true;
  ip: string;
  prefijo: number;
  mascara: string;
  red: string;
  difusion: string;
  primerHost: string;
  ultimoHost: string;
  hostsUsables: number;
  ipBinario: string;
  mascaraBinario: string;
}

export interface ErrorSubred {
  ok: false;
  mensaje: string;
}

export type RespuestaSubred = ResultadoSubred | ErrorSubred;

export const EJEMPLOS_SUBRED = [
  { etiqueta: 'Red local /24', ip: '192.168.1.42', prefijo: 24 },
  { etiqueta: 'Subred /26 (62 hosts)', ip: '10.0.0.75', prefijo: 26 },
  { etiqueta: 'Enlace /30 (2 hosts)', ip: '192.168.10.5', prefijo: 30 },
  { etiqueta: 'Red corporativa /20', ip: '172.16.35.10', prefijo: 20 },
];

function enteroAIp(valor: number): string {
  return [
    (valor >>> 24) & 255,
    (valor >>> 16) & 255,
    (valor >>> 8) & 255,
    valor & 255,
  ].join('.');
}

function enteroABinarioPunteado(valor: number): string {
  return [
    ((valor >>> 24) & 255).toString(2).padStart(8, '0'),
    ((valor >>> 16) & 255).toString(2).padStart(8, '0'),
    ((valor >>> 8) & 255).toString(2).padStart(8, '0'),
    (valor & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

export function parsearIpv4(ip: string): number | null {
  const partes = ip.trim().split('.');
  if (partes.length !== 4) return null;

  let resultado = 0;
  for (const parte of partes) {
    if (!/^\d{1,3}$/.test(parte)) return null;
    const octeto = Number(parte);
    if (octeto < 0 || octeto > 255) return null;
    resultado = ((resultado << 8) | octeto) >>> 0;
  }
  return resultado;
}

export function calcularSubred(ip: string, prefijo: number): RespuestaSubred {
  const ipNum = parsearIpv4(ip);
  if (ipNum === null) {
    return {
      ok: false,
      mensaje: 'Escribe una dirección IPv4 válida (cuatro números entre 0 y 255 separados por puntos).',
    };
  }
  if (!Number.isInteger(prefijo) || prefijo < 0 || prefijo > 32) {
    return { ok: false, mensaje: 'El prefijo CIDR debe ser un entero entre 0 y 32.' };
  }

  const mascaraNum = prefijo === 0 ? 0 : (0xffffffff << (32 - prefijo)) >>> 0;
  const redNum = (ipNum & mascaraNum) >>> 0;
  const difusionNum = (redNum | (~mascaraNum >>> 0)) >>> 0;

  let primerHostNum = redNum;
  let ultimoHostNum = difusionNum;
  let hostsUsables = 1;

  if (prefijo <= 30) {
    primerHostNum = (redNum + 1) >>> 0;
    ultimoHostNum = (difusionNum - 1) >>> 0;
    hostsUsables = Math.pow(2, 32 - prefijo) - 2;
  } else if (prefijo === 31) {
    primerHostNum = redNum;
    ultimoHostNum = difusionNum;
    hostsUsables = 2;
  }

  return {
    ok: true,
    ip: enteroAIp(ipNum),
    prefijo,
    mascara: enteroAIp(mascaraNum),
    red: enteroAIp(redNum),
    difusion: enteroAIp(difusionNum),
    primerHost: enteroAIp(primerHostNum),
    ultimoHost: enteroAIp(ultimoHostNum),
    hostsUsables,
    ipBinario: enteroABinarioPunteado(ipNum),
    mascaraBinario: enteroABinarioPunteado(mascaraNum),
  };
}
