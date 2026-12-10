export type Contexto = 'html' | 'atributo' | 'url' | 'js';

export interface DescripcionContexto {
  id: Contexto;
  nombre: string;
  ejemplo: string;
  explicacion: string;
}

export const CONTEXTOS: DescripcionContexto[] = [
  {
    id: 'html',
    nombre: 'Texto dentro de HTML',
    ejemplo: '<p>DATO</p>',
    explicacion: 'Los caracteres que abren etiquetas o entidades se vuelven entidades: el navegador los dibuja, no los interpreta.',
  },
  {
    id: 'atributo',
    nombre: 'Valor de un atributo',
    ejemplo: '<input value="DATO">',
    explicacion: 'Además de < y >, las comillas se codifican para que el dato no pueda cerrar el atributo. Siempre entre comillas.',
  },
  {
    id: 'url',
    nombre: 'Parámetro de una URL',
    ejemplo: '/buscar?q=DATO',
    explicacion: 'Se codifica con encodeURIComponent: &, = y ? dejan de separar parámetros.',
  },
  {
    id: 'js',
    nombre: 'Cadena dentro de JavaScript',
    ejemplo: 'const q = DATO;',
    explicacion: 'JSON.stringify produce una cadena válida y < se escapa para que el dato no cierre la etiqueta <script>.',
  },
];

const ENTIDADES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
};

export function codificarHtml(texto: string): string {
  return texto.replace(/[&<>]/g, (caracter) => ENTIDADES[caracter]);
}

export function codificarAtributo(texto: string): string {
  return texto.replace(/[&<>"']/g, (caracter) => ENTIDADES[caracter]);
}

export function codificarUrl(texto: string): string {
  return encodeURIComponent(texto);
}

export function codificarJs(texto: string): string {
  return JSON.stringify(texto)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function codificar(texto: string, contexto: Contexto): string {
  switch (contexto) {
    case 'html':
      return codificarHtml(texto);
    case 'atributo':
      return codificarAtributo(texto);
    case 'url':
      return codificarUrl(texto);
    case 'js':
      return codificarJs(texto);
  }
}
