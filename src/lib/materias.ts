export type BloqueMateria = 'actual' | 'bloque-2';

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
