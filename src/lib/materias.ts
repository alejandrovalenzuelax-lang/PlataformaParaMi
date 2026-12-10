export type BloqueMateria = 'actual' | 'bloque-2' | 'bloque-3' | 'bloque-4' | 'bloque-5';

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
  // Bloque 4
  fa08: 'Métricas aplicadas para la innovación y el emprendimiento',
  fi40: 'Ética hacking',
  fi41: 'Taller de proyecto orientado a centros de datos y redes',
  fo21: 'Marco legal de la innovación',
  fp36: 'Criptografía',
  fp37: 'Lenguajes de programación orientados al backend',
  // Bloque 5
  fa09: 'Comercialización',
  fi42: 'Blockchain y bases de datos descentralizadas',
  fi43: 'Técnicas sistemáticas de hackeo',
  fi44: 'Inteligencia artificial y machine learning',
  fi45: 'Taller de proyecto orientado a la industria y seguridad informática',
  fp38: 'Derecho informático y regulación ética en el manejo de la información',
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
  {
    id: 'bloque-4',
    titulo: 'Bloque 4 (adelanto)',
    descripcion: 'Materias del cuarto bloque con temarios propuestos.',
    claves: ['fa08', 'fi40', 'fi41', 'fo21', 'fp36', 'fp37'],
  },
  {
    id: 'bloque-5',
    titulo: 'Bloque 5 (adelanto)',
    descripcion: 'Materias del quinto bloque con temarios propuestos.',
    claves: ['fa09', 'fi42', 'fi43', 'fi44', 'fi45', 'fp38'],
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
