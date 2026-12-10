export interface EntradaRuta {
  id: string;
  destino: string;
  prefijo: number;
  siguienteSalto: string;
  interfaz: string;
  etiqueta: string;
}

export interface ResultadoEnrutamiento {
  valida: boolean;
  error?: string;
  coincidencias: EntradaRuta[];
  ganadora: EntradaRuta | null;
}

export const TABLA_RUTAS_EJEMPLO: EntradaRuta[] = [
  {
    id: 'r-vlan-servidores',
    destino: '10.20.30.0',
    prefijo: 24,
    siguienteSalto: 'Directamente conectada',
    interfaz: 'eth1 (VLAN 30 · Servidores)',
    etiqueta: 'Red de servidores de aplicaciones',
  },
  {
    id: 'r-campus-general',
    destino: '10.20.0.0',
    prefijo: 16,
    siguienteSalto: '10.0.0.2',
    interfaz: 'eth2 (Enlace troncal)',
    etiqueta: 'Resumen del campus completo',
  },
  {
    id: 'r-oficina-remota',
    destino: '172.16.4.0',
    prefijo: 26,
    siguienteSalto: '10.0.0.14',
    interfaz: 'tun0 (VPN sitio a sitio)',
    etiqueta: 'Subred pequeña de sucursal (/26)',
  },
  {
    id: 'r-dmz',
    destino: '192.168.10.0',
    prefijo: 24,
    siguienteSalto: 'Directamente conectada',
    interfaz: 'eth3 (DMZ)',
    etiqueta: 'Zona desmilitarizada de balanceadores',
  },
  {
    id: 'r-defecto',
    destino: '0.0.0.0',
    prefijo: 0,
    siguienteSalto: '203.0.113.1',
    interfaz: 'eth0 (Salida WAN / ISP)',
    etiqueta: 'Ruta por defecto (Internet)',
  },
];

export const IPS_EJEMPLO = [
  { ip: '10.20.30.45', nota: 'Coincide con /24, /16 y /0 → gana /24' },
  { ip: '10.20.88.12', nota: 'Coincide con /16 y /0 → gana /16' },
  { ip: '172.16.4.50', nota: 'Coincide con /26 (VPN) y /0 → gana /26' },
  { ip: '198.51.100.20', nota: 'Solo coincide con la ruta por defecto /0' },
];

export function parsearIpv4(ip: string): number | null {
  const partes = ip.trim().split('.');
  if (partes.length !== 4) return null;
  let valor = 0;
  for (const p of partes) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    valor = ((valor << 8) | n) >>> 0;
  }
  return valor;
}

export function coincidePrefijo(ipNum: number, redNum: number, prefijo: number): boolean {
  if (prefijo === 0) return true;
  const mascara = (~0 << (32 - prefijo)) >>> 0;
  return (ipNum & mascara) === (redNum & mascara);
}

export function resolverRuta(
  ipDestino: string,
  tabla: EntradaRuta[] = TABLA_RUTAS_EJEMPLO,
): ResultadoEnrutamiento {
  const ipNum = parsearIpv4(ipDestino);
  if (ipNum === null) {
    return {
      valida: false,
      error: 'Escribe una dirección IPv4 válida con cuatro octetos entre 0 y 255 (por ejemplo, 10.20.30.45).',
      coincidencias: [],
      ganadora: null,
    };
  }

  const coincidencias = tabla
    .filter((ruta) => {
      const redNum = parsearIpv4(ruta.destino);
      return redNum !== null && coincidePrefijo(ipNum, redNum, ruta.prefijo);
    })
    .sort((a, b) => b.prefijo - a.prefijo);

  return {
    valida: true,
    coincidencias,
    ganadora: coincidencias[0] ?? null,
  };
}
