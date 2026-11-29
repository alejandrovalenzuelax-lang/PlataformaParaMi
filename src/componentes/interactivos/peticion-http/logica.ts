export type MetodoHttp = 'GET' | 'POST';

export interface EscenarioHttp {
  id: string;
  etiqueta: string;
  metodo: MetodoHttp;
  ruta: string;
  codigo: number;
  estadoTexto: string;
  encabezadosPeticion: string[];
  cuerpoPeticion: string | null;
  encabezadosRespuesta: string[];
  cuerpoRespuesta: string;
}

export interface PasoHttp {
  indice: number;
  titulo: string;
  direccion: 'ida' | 'servidor' | 'vuelta' | 'cliente';
  resumen: string;
}

export const ESCENARIOS_HTTP: EscenarioHttp[] = [
  {
    id: 'get-ok',
    etiqueta: 'GET /api/lecciones (200)',
    metodo: 'GET',
    ruta: '/api/lecciones?materia=fp26',
    codigo: 200,
    estadoTexto: '200 OK',
    encabezadosPeticion: ['Host: estudio.ejemplo', 'Accept: application/json'],
    cuerpoPeticion: null,
    encabezadosRespuesta: ['Content-Type: application/json; charset=utf-8', 'Cache-Control: max-age=300'],
    cuerpoRespuesta: '{"materia":"FP26","lecciones":6}',
  },
  {
    id: 'post-creado',
    etiqueta: 'POST /api/notas (201)',
    metodo: 'POST',
    ruta: '/api/notas',
    codigo: 201,
    estadoTexto: '201 Created',
    encabezadosPeticion: ['Host: estudio.ejemplo', 'Content-Type: application/json'],
    cuerpoPeticion: '{"leccion":"http","texto":"Repasar códigos 4xx y 5xx"}',
    encabezadosRespuesta: ['Content-Type: application/json', 'Location: /api/notas/42'],
    cuerpoRespuesta: '{"id":42,"guardado":true}',
  },
  {
    id: 'get-no-autorizado',
    etiqueta: 'GET /api/privado (401)',
    metodo: 'GET',
    ruta: '/api/privado',
    codigo: 401,
    estadoTexto: '401 Unauthorized',
    encabezadosPeticion: ['Host: estudio.ejemplo', 'Accept: application/json'],
    cuerpoPeticion: null,
    encabezadosRespuesta: ['WWW-Authenticate: Bearer', 'Content-Type: application/json'],
    cuerpoRespuesta: '{"error":"Falta credencial válida"}',
  },
  {
    id: 'get-no-encontrado',
    etiqueta: 'GET /api/inexistente (404)',
    metodo: 'GET',
    ruta: '/api/inexistente',
    codigo: 404,
    estadoTexto: '404 Not Found',
    encabezadosPeticion: ['Host: estudio.ejemplo', 'Accept: application/json'],
    cuerpoPeticion: null,
    encabezadosRespuesta: ['Content-Type: application/json'],
    cuerpoRespuesta: '{"error":"Recurso no encontrado"}',
  },
];

export function obtenerPasosHttp(escenario: EscenarioHttp): PasoHttp[] {
  return [
    {
      indice: 0,
      titulo: '1. Resolución DNS',
      direccion: 'ida',
      resumen: 'El navegador traduce el dominio "estudio.ejemplo" a una dirección IP para saber a qué servidor conectarse.',
    },
    {
      indice: 1,
      titulo: '2. Conexión TCP + TLS',
      direccion: 'ida',
      resumen: 'Cliente y servidor acuerdan una conexión confiable y cifrada (HTTPS) antes de enviar datos.',
    },
    {
      indice: 2,
      titulo: `3. Envío ${escenario.metodo}`,
      direccion: 'ida',
      resumen: `Viaja la petición "${escenario.metodo} ${escenario.ruta} HTTP/2" con sus encabezados${escenario.cuerpoPeticion ? ' y cuerpo JSON' : ''}.`,
    },
    {
      indice: 3,
      titulo: '4. Proceso en el servidor',
      direccion: 'servidor',
      resumen: `El servidor enruta ${escenario.ruta}, valida permisos y prepara la respuesta con código ${escenario.codigo}.`,
    },
    {
      indice: 4,
      titulo: `5. Respuesta ${escenario.estadoTexto}`,
      direccion: 'vuelta',
      resumen: `El servidor devuelve ${escenario.estadoTexto} junto con encabezados y cuerpo de respuesta.`,
    },
    {
      indice: 5,
      titulo: '6. Lectura en el navegador',
      direccion: 'cliente',
      resumen:
        escenario.codigo < 400
          ? 'El navegador recibe la respuesta exitosa y actualiza la interfaz con los datos.'
          : `El navegador detecta el código ${escenario.codigo} y muestra el aviso de error adecuado al usuario.`,
    },
  ];
}
