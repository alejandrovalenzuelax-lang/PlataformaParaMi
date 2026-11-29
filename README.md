# PlataformaParaMi

Mi plataforma para estudiar y mantenerme al día:

- **Estudio interactivo:** materias de la universidad y una ruta de bases para Fullstack, Machine Learning y ciberseguridad, con imágenes reales, animaciones, simuladores, videos de apoyo, anotaciones, repaso espaciado y enlaces a cursos (Coursera, Udemy, Santander y más).
- **Noticias sin amarillismo:** IA, tecnología, ciberseguridad y cursos gratis, de fuentes reconocidas, con resumen corto y enlace a la nota original.

Costo de operación: $0 (Cloudflare Pages + GitHub Actions + nivel gratuito de Gemini).

## Documentación
| Archivo | Qué tiene |
|---|---|
| [docs/VISION.md](docs/VISION.md) | Qué se construye y por qué |
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Cómo se construye |
| [docs/CONVENCIONES.md](docs/CONVENCIONES.md) | Reglas de código, contenido y seguridad |
| [docs/EQUIPO.md](docs/EQUIPO.md) | Quién hace qué (Howard, Claude, Codex, Gemini, Copilot) |
| [docs/TAREAS.md](docs/TAREAS.md) | La cola de trabajo |
| [docs/GUIA-LECCIONES.md](docs/GUIA-LECCIONES.md) | Cómo se escribe una lección |
| [docs/FUENTES-NOTICIAS.md](docs/FUENTES-NOTICIAS.md) | Fuentes de noticias aceptadas |

## Estado
El sitio incluye páginas de materia, una lección de ejemplo de FP27 con avance de lectura y un catálogo de cursos y becas.

## Desarrollo local

Con Node.js 24 y npm instalados, ejecuta:

```sh
npm ci
npx playwright install chromium
npm run dev
```

Abre `http://localhost:4321`. En Linux, si faltan las bibliotecas de Chromium, usa `npx playwright install --with-deps chromium`.

`npm run check` valida tipos, ejecuta Vitest, compila el sitio en `dist/` y prueba el resultado con Playwright. `npm run preview` sirve la compilación local.

El esqueleto incluye una lección de ejemplo de FP27 en la sección Materias.

CodeQL se ejecuta en repositorios públicos o cuando el repositorio privado tiene GitHub Code Security habilitado y la variable de Actions `CODEQL_HABILITADO` vale `true`. CI ejecuta Gitleaks en ambos casos.
