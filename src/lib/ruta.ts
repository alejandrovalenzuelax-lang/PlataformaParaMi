export const caminos = [
  { clave: 'fundamentos', titulo: 'Fundamentos', descripcion: 'Terminal, Git, matemáticas discretas, Python, redes, C y algoritmos.' },
  { clave: 'fullstack', titulo: 'Fullstack', descripcion: 'Web, bases de datos, APIs, autenticación y despliegue.' },
  { clave: 'ml', titulo: 'Machine Learning', descripcion: 'Datos con Python, matemáticas, modelos clásicos y redes neuronales.' },
  { clave: 'seguridad', titulo: 'Ciberseguridad', descripcion: 'Ética, OWASP Top 10, criptografía, redes y CTFs.' },
] as const;

export type Camino = (typeof caminos)[number]['clave'];

type LeccionRuta = { id: string; data: { ruta: string; orden: number } };

/** Lecciones de un camino en su orden; a igual orden, por id para que el resultado sea estable. */
export function leccionesDeCamino<T extends LeccionRuta>(lecciones: T[], camino: Camino): T[] {
  return lecciones
    .filter(({ data }) => data.ruta === camino)
    .sort((a, b) => a.data.orden - b.data.orden || a.id.localeCompare(b.id, 'es-MX'));
}
