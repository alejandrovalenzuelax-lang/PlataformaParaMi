export type MetodoHttp = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface EscenarioRest {
  id: string;
  titulo: string;
  metodo: MetodoHttp;
  ruta: string;
  descripcion: string;
  codigoCorrecto: number;
  textoEstado: string;
  cabeceraClave: string;
  cuerpoEjemplo: string;
  explicacion: string;
  opcionesCodigo: number[];
}

export const ESCENARIOS_REST: EscenarioRest[] = [
  {
    id: 'crear-pedido',
    titulo: 'Crear un pedido nuevo válido',
    metodo: 'POST',
    ruta: '/api/pedidos',
    descripcion: 'El cliente autenticado envía un JSON válido (validado con Zod) y el servidor inserta el pedido.',
    codigoCorrecto: 201,
    textoEstado: 'Created',
    cabeceraClave: 'Location: /api/pedidos/482',
    cuerpoEjemplo: '{"id":482,"estado":"pendiente","total":185}',
    explicacion: '201 Created indica que el recurso fue creado correctamente e incluye la ubicación del recurso nuevo.',
    opcionesCodigo: [200, 201, 204, 400],
  },
  {
    id: 'zod-invalido',
    titulo: 'Cuerpo JSON con campos inválidos',
    metodo: 'POST',
    ruta: '/api/pedidos',
    descripcion: 'El cliente envía cantidad = -3 y un correo mal formado; la validación de esquema rechaza la petición.',
    codigoCorrecto: 400,
    textoEstado: 'Bad Request',
    cabeceraClave: 'Content-Type: application/json',
    cuerpoEjemplo: '{"error":"Validación fallida","campos":["cantidad","correo"]}',
    explicacion: '400 Bad Request (o 422 cuando la sintaxis es válida pero la semántica falla) comunica al cliente qué corregir sin culpar al servidor.',
    opcionesCodigo: [200, 400, 401, 500],
  },
  {
    id: 'sin-token',
    titulo: 'Acceso a ruta protegida sin credenciales',
    metodo: 'GET',
    ruta: '/api/pedidos',
    descripcion: 'La petición llega sin cookie de sesión ni encabezado Authorization válido.',
    codigoCorrecto: 401,
    textoEstado: 'Unauthorized',
    cabeceraClave: 'WWW-Authenticate: Bearer',
    cuerpoEjemplo: '{"error":"Autenticación requerida"}',
    explicacion: '401 Unauthorized significa que el servidor no sabe quién eres; falta autenticarte.',
    opcionesCodigo: [401, 403, 404, 429],
  },
  {
    id: 'bola-ajeno',
    titulo: 'Usuario autenticado pide el pedido de otro cliente',
    metodo: 'GET',
    ruta: '/api/pedidos/999',
    descripcion: 'Ana está autenticada, pero intenta leer un pedido que pertenece a Beto (prevención de BOLA / OWASP API1).',
    codigoCorrecto: 403,
    textoEstado: 'Forbidden',
    cabeceraClave: 'Cache-Control: no-store',
    cuerpoEjemplo: '{"error":"No tienes permiso para acceder a este recurso"}',
    explicacion: '403 Forbidden indica que sí estás autenticado, pero no autorizado para ese recurso (en APIs muy sensibles también puede usarse 404 para no revelar existencia).',
    opcionesCodigo: [401, 403, 409, 500],
  },
  {
    id: 'no-encontrado',
    titulo: 'Recurso inexistente',
    metodo: 'GET',
    ruta: '/api/pedidos/999999',
    descripcion: 'El identificador tiene formato válido, pero no existe ningún registro con ese ID en la base de datos.',
    codigoCorrecto: 404,
    textoEstado: 'Not Found',
    cabeceraClave: 'Content-Type: application/json',
    cuerpoEjemplo: '{"error":"Pedido no encontrado"}',
    explicacion: '404 Not Found señala que la ruta o recurso solicitado no existe.',
    opcionesCodigo: [204, 400, 404, 500],
  },
  {
    id: 'correo-duplicado',
    titulo: 'Registro con correo ya existente',
    metodo: 'POST',
    ruta: '/api/usuarios',
    descripcion: 'La restricción UNIQUE en la base de datos impide crear dos cuentas con el mismo correo.',
    codigoCorrecto: 409,
    textoEstado: 'Conflict',
    cabeceraClave: 'Content-Type: application/json',
    cuerpoEjemplo: '{"error":"El recurso ya existe con ese identificador"}',
    explicacion: '409 Conflict comunica un choque con el estado actual del recurso (por ejemplo, clave única duplicada o edición concurrente).',
    opcionesCodigo: [400, 403, 409, 500],
  },
  {
    id: 'eliminar-pedido',
    titulo: 'Cancelar y borrar un pedido propio',
    metodo: 'DELETE',
    ruta: '/api/pedidos/482',
    descripcion: 'El usuario dueño elimina su pedido y el servidor no necesita devolver cuerpo de respuesta.',
    codigoCorrecto: 204,
    textoEstado: 'No Content',
    cabeceraClave: 'X-Request-Id: req-7f2a',
    cuerpoEjemplo: '(sin cuerpo)',
    explicacion: '204 No Content confirma éxito en una eliminación o actualización cuando no hay contenido que retornar.',
    opcionesCodigo: [200, 201, 204, 404],
  },
  {
    id: 'rate-limit',
    titulo: 'Demasiadas peticiones por minuto',
    metodo: 'POST',
    ruta: '/api/sesion/login',
    descripcion: 'Un mismo cliente supera el límite de 10 intentos por minuto configurado en el limitador de tasa.',
    codigoCorrecto: 429,
    textoEstado: 'Too Many Requests',
    cabeceraClave: 'Retry-After: 60',
    cuerpoEjemplo: '{"error":"Demasiadas solicitudes, intenta en 60 segundos"}',
    explicacion: '429 Too Many Requests protege la API contra abuso y fuerza bruta (OWASP API4) indicando cuándo reintentar con Retry-After.',
    opcionesCodigo: [401, 403, 429, 503],
  },
];

export function evaluarCodigoHttp(escenarioId: string, codigoElegido: number): {
  correcto: boolean;
  escenario: EscenarioRest;
} {
  const escenario = ESCENARIOS_REST.find((e) => e.id === escenarioId) ?? ESCENARIOS_REST[0];
  return {
    correcto: escenario.codigoCorrecto === codigoElegido,
    escenario,
  };
}
