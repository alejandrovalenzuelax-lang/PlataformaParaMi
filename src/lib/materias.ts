export type BloqueMateria = 'actual' | 'bloque-2' | 'bloque-3';

export const materias = {
  // Bloque actual
  fa05: 'Prototipado',
  fo18: 'Ética profesional y valores',
  fo19: 'Analítica e inteligencia de negocios',
  fp25: 'Ingeniería de software',
  fp26: 'Lenguajes de programación web',
  fp27: 'Arquitectura de computadoras',
  // Bloque 2
  fa06: 'Testing',
  fp28: 'Seguridad informática e ingeniería social',
  fp29: 'Administración de proyectos de software',
  fp30: 'Sistemas operativos',
  fp31: 'Frameworks de programación web',
  fp32: 'Modelado y simulación de bases de datos',
  // Bloque 3
  fa07: 'Lanzamiento de proyectos de innovación y emprendimiento',
  fi39: 'Taller de proyecto social integrador (e-commerce e incidencia social)',
  fo20: 'Big data para negocios',
  fp33: 'Cloud computing',
  fp34: 'Estructura de datos y compiladores',
  fp35: 'Desarrollo de aplicaciones móviles',
} as const;

export type ClaveMateria = keyof typeof materias;

export type BloqueCatalogo = {
  id: BloqueMateria;
  titulo: string;
  descripcion: string;
  claves: readonly ClaveMateria[];
};

export const bloquesMaterias: readonly BloqueCatalogo[] = [
  {
    id: 'actual',
    titulo: 'Bloque actual',
    descripcion: 'Materias del periodo en curso.',
    claves: ['fa05', 'fo18', 'fo19', 'fp25', 'fp26', 'fp27'],
  },
  {
    id: 'bloque-2',
    titulo: 'Bloque 2 (adelanto)',
    descripcion: 'Materias del siguiente bloque con temarios propuestos.',
    claves: ['fa06', 'fp28', 'fp29', 'fp30', 'fp31', 'fp32'],
  },
  {
    id: 'bloque-3',
    titulo: 'Bloque 3 (adelanto)',
    descripcion: 'Materias del tercer bloque con temarios propuestos.',
    claves: ['fa07', 'fi39', 'fo20', 'fp33', 'fp34', 'fp35'],
  },
];

export type InfoMateria = {
  clave: ClaveMateria;
  nombre: string;
  bloque: BloqueMateria;
  etiquetaBloque: string;
};

export const catalogoMaterias: readonly InfoMateria[] = bloquesMaterias.flatMap((bloque) =>
  bloque.claves.map((clave) => ({
    clave,
    nombre: materias[clave],
    bloque: bloque.id,
    etiquetaBloque: bloque.titulo,
  })),
);
