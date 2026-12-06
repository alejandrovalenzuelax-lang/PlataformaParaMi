# Tareas

Cola de trabajo. Cómo se toma y se entrega cada una: [`EQUIPO.md`](EQUIPO.md). Qué se construye: [`VISION.md`](VISION.md) y [`ARQUITECTURA.md`](ARQUITECTURA.md).

Estados: `pendiente` · `en curso (quién)` · `en revisión` · `hecha` · `bloqueada: motivo`.

**Relevos (2026-11-28):** Codex y Gemini se quedaron sin tokens. Claude toma la cola de Codex (P-13, P-10, P-11) además de la suya; una sesión de Claude en Antigravity toma la de Gemini (#14, #15, G-07, G-08, G-03). Si vuelven, retoman su cola desde la primera tarea `pendiente`.

**Trabajo en paralelo:** al inicio, Codex hace P-01 (el esqueleto) mientras Gemini hace G-01 (diseño) y Claude hace A-01 (la ruta). Al integrar P-01, todos los demás pueden avanzar a la vez sin tocar los mismos archivos.

---

## Howard

| Id | Tarea | Estado |
|---|---|---|
| H-01 | Subir a `docs/temarios/` el temario oficial de cada materia (PDF, foto o texto): FA05, FO18, FO19, FP25, FP26, FP27 | pendiente · mientras tanto hay temarios `propuesto` en `docs/temarios/`: las tareas que dependen de H-01 pueden avanzar con ellos y ajustarse cuando lleguen los oficiales |
| H-02 | Crear el proyecto en Cloudflare Pages conectado a este repo (plan gratis); comando `npm run build`, salida `dist` | pendiente |
| H-03 | Sacar una llave gratis de la API de Gemini en Google AI Studio y guardarla en GitHub → Settings → Secrets → Actions como `GEMINI_API_KEY` | pendiente |
| H-04 | Decidir D-05: ¿proteger el sitio con Cloudflare Access para que solo entres tú? | pendiente |
| H-05 | Revisar lecciones en `borrador` y pasarlas a `revisada` | continua |

## Codex — la plataforma (cola larga, en orden)

### P-01 · Esqueleto del proyecto
- **Estado:** hecha
- **Hecho cuando:**
  - Astro (última estable) con MDX, React y Tailwind; TypeScript estricto.
  - `src/content.config.ts` con las colecciones `materias`, `ruta`, `recursos` y `noticias`, y el esquema Zod de `ARQUITECTURA.md` §4.
  - `src/estilos/tokens.css` (colores, tipografía, espacios, duraciones) con modo claro y oscuro.
  - Diseño base: barra de navegación (Inicio, Materias, Ruta, Noticias, Cursos, Apuntes), adaptable desde 320 px.
  - Páginas vacías para cada sección y una lección de ejemplo en `src/content/materias/fp27/01-ejemplo.mdx`.
  - Vitest y Playwright configurados con una prueba cada uno.
  - `.github/workflows/ci.yml`: instalar, revisar tipos, pruebas, build, lychee (enlaces) y gitleaks. Dependabot y CodeQL activos.
  - `public/_headers` con la CSP y los encabezados de §7.
  - `npm run check` (tipos + pruebas + build) en verde. README con cómo correrlo.

### P-02 · Componentes de lección y página de materia
- **Estado:** hecha · depende de P-01
- **Hecho cuando:** existen `<Imagen>`, `<Video>`, `<Clave>`, `<Cuidado>`, `<Pregunta>`, `<Tarjetas>`, `<Recurso>` como en `GUIA-LECCIONES.md`; página de lección con tabla de contenido, barra de avance de lectura, fuentes al final y botón "Siguiente"; página de materia con su temario y el avance de cada lección. `<Video>` usa `youtube-nocookie.com` y carga el reproductor solo al tocarlo.

### P-03 · Anotaciones
- **Estado:** hecha · depende de P-02
- **Hecho cuando:** al seleccionar texto en una lección aparece "Subrayar / Nota"; se guarda en IndexedDB con un ancla estable al párrafo; los subrayados se vuelven a pintar al abrir; panel lateral con las notas de la lección; página `/apuntes` con todas las notas, búsqueda y filtro por materia; exportar a Markdown. Pruebas de la lógica de anclas.

### P-04 · Progreso y repaso espaciado
- **Estado:** hecha · depende de P-02
- **Hecho cuando:** se marca una lección como vista y su porcentaje; `<Pregunta>` registra aciertos; `<Tarjetas>` entra a FSRS (`ts-fsrs`); página `/repasar` con las tarjetas de hoy (Otra vez / Difícil / Bien / Fácil). Pruebas de la lógica.

### P-05 · Búsqueda
- **Estado:** hecha · depende de P-02
- **Hecho cuando:** Pagefind indexa lecciones y recursos; buscador con atajo `/` y resultados con su materia.

### P-06 · Fuera de línea (PWA)
- **Estado:** hecha · depende de P-02
- **Hecho cuando:** se puede instalar en el celular; las lecciones ya abiertas y sus imágenes funcionan sin red; aviso "Sin conexión".

### P-07 · Recolector de noticias
- **Estado:** hecha · depende de P-01
- **Hecho cuando:** `scripts/noticias/recolectar.ts` hace los 9 pasos de `ARQUITECTURA.md` §5; `fuentes.json` con las fuentes de `FUENTES-NOTICIAS.md` **comprobadas una por una** (quita o corrige las que no respondan y actualiza la tabla); `filtros.json`; resumen con Gemini si hay `GEMINI_API_KEY` y recorte del feed si no; pruebas con feeds de ejemplo guardados en `scripts/noticias/__fixtures__/` (limpieza, filtros, duplicados, respaldo sin llave, texto del feed tratado como dato). Se corre con `npm run noticias`.

### P-08 · Automatización y página de noticias
- **Estado:** hecha · depende de P-07
- **Hecho cuando:** `.github/workflows/noticias.yml` corre cada 6 horas y a mano, hace commit solo si hubo cambios y borra archivos de más de 30 días; página `/noticias` con pestañas por categoría, tarjetas (título, fuente, fecha, resumen, "también en", "Leer en la fuente"), guardar y "convertir en apunte"; vacía y error bien resueltos.

### P-09 · Cursos gratis y becas
- **Estado:** hecha · depende de P-01
- **Hecho cuando:** esquema de `recursos.json` (proveedor, tema, materia o camino, gratis, certificado, duración, idioma, fecha límite, url, comprobado_el); página `/cursos` con filtros; aviso de los que vencen en 14 días; las convocatorias de Becas Santander se agregan a mano o con un script que solo lee la página pública de convocatorias. Mínimo 30 recursos reales y comprobados.

### P-10 · Inicio
- **Estado:** hecha · depende de P-04, P-08 y P-09
- **Hecho cuando:** lo de `VISION.md` §3: siguiente lección, tarjetas de hoy, 5 noticias, cursos que vencen, racha y avance.

### P-11 · Ajustes y respaldo
- **Estado:** hecha · depende de P-03 y P-04
- **Hecho cuando:** exportar e importar todo (JSON), borrar datos, tema claro/oscuro/sistema, "Reducir movimiento".

### P-12 · Contenido FO19 · Analítica e inteligencia de negocios
- **Estado:** hecha · depende de P-02 y H-01
- **Hecho cuando:** temario de la materia y sus lecciones según `GUIA-LECCIONES.md`, con un tablero interactivo sobre datos abiertos reales (INEGI o datos.gob.mx).

### P-13 · Páginas de la ruta
- **Estado:** hecha · depende de A-01
- **Hecho cuando:** `/ruta` muestra los cuatro caminos de `docs/RUTA.md` con sus etapas y el avance de cada lección; `/ruta/<camino>/<lección>` usa el mismo `Leccion.astro` que las materias (tabla de contenido, avance de lectura, fuentes, "Siguiente", anotaciones y repaso). Prueba e2e que abra una lección de `src/content/ruta/seguridad/`.

### P-14 · Vista previa segura del editor web (toma #14)
- **Estado:** en revisión · Gemini no tiene tokens; trabaja en la rama de #14 (`gemini/G-04-interactivos-fp26`)
- **Hecho cuando:** la vista previa del editor ya no usa `srcdoc` (hereda la CSP del sitio y el código de Howard no corre). En su lugar, `public/vista-previa.html` con su script en `public/vista-previa.js`, que escucha `message`, comprueba `event.source === window.parent` y escribe el documento recibido. En `public/_headers`, una regla para `/vista-previa.html` que reemplaza la CSP general (`! Content-Security-Policy`) por `default-src 'none'; script-src 'unsafe-inline' 'self'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'self'`, sin `connect-src`. El componente usa `<iframe src="/vista-previa.html" sandbox="allow-scripts">` y envía `{html, css, js}` con `postMessage`. Prueba e2e: un script escrito en el editor corre dentro del iframe y `parent.document` lanza error. Como el servidor de vista previa no lee `_headers`, la prueba inyecta esa CSP igual que `csp.spec.ts`.

### P-15 · Accesibilidad automática
- **Estado:** en revisión
- **Hecho cuando:** `@axe-core/playwright` recorre todas las páginas de `dist/` (como `csp.spec.ts`), en claro y en oscuro y a 320 px, y falla con cualquier violación `serious` o `critical`. Se corrige todo lo que salga. Cubre parte de C-04.

### P-16 · Presupuesto de rendimiento en la CI
- **Estado:** en revisión
- **Hecho cuando:** un script sobre `dist/` suma el JS que carga cada página de lección (lo que referencia su HTML, sin `three`) y falla si pasa de 150 KB comprimido (`ARQUITECTURA.md` §8). Además, Lighthouse CI corre en la CI sobre el inicio, una lección y `/noticias` con mínimo 90 en rendimiento y accesibilidad en perfil móvil (`VISION.md`). Todo gratis y sin servicios externos de pago.

### P-17 · Mantenimiento de recursos
- **Estado:** en revisión
- **Hecho cuando:** `npm run recursos` revisa `src/content/recursos.json`: los que ya vencieron (`fecha_limite` pasada), los que no se comprueban hace más de 90 días (`comprobado_el`) y los enlaces que no responden (con tiempo límite y User-Agent genérico). Un workflow semanal (`.github/workflows/recursos.yml`, solo `issues: write`) abre o actualiza un Issue con la lista. No modifica el archivo: los cambios entran por PR. Lógica en `src/lib/` con prueba.

## Gemini — diseño, interactivos y contenido visual

### G-01 · Dirección visual
- **Estado:** hecha · no depende de nada; empieza ya
- **Skills:** `brainstorming`, `frontend-design`, `taste-skill`, `color-expert`, `theme-factory`.
- **Hecho cuando:** `docs/DISENO.md` con 2 o 3 direcciones propuestas y una elegida (con razones), paleta clara y oscura con contraste AA comprobado, tipografías gratuitas, escala de espacios, estilo de las tarjetas de lección y noticia, y las reglas de movimiento. Los valores pasan a `src/estilos/tokens.css` en cuanto exista P-01.

### G-02 · Interactivos de Arquitectura de computadoras (FP27)
- **Estado:** hecha · depende de P-02
- **Skills:** `gsap-*`, `threejs-*`.
- **Hecho cuando:** en `src/componentes/interactivos/`: compuertas lógicas para armar circuitos, sumador/ALU con bits que se encienden, ciclo de búsqueda y ejecución animado paso a paso, simulador de caché (aciertos y fallos) y un modelo 3D de las partes de una computadora. Cada uno con prueba de su lógica y versión sin movimiento.

### G-03 · Contenido FP27 · Arquitectura de computadoras
- **Estado:** en revisión · depende de G-02 y H-01 (con el temario propuesto de docs/temarios/FP27.md)
- **Hecho cuando:** lecciones según el temario, usando los interactivos de G-02, con imágenes reales (chips, obleas, placas) y videos de apoyo comprobados.

### G-04 · Interactivos y contenido FP26 · Lenguajes de programación web
- **Estado:** en revisión · depende de P-02 y H-01 (basado en temario propuesto de docs/temarios/FP26.md)
- **Hecho cuando:** editor HTML/CSS/JS con vista previa **en un `iframe` con `sandbox`** (sin `allow-same-origin`), animación de una petición HTTP de ida y vuelta, explorador del modelo de cajas; lecciones del temario.

### G-05 · Contenido FA05 · Prototipado
- **Estado:** hecha · depende de P-02 y H-01 (con el temario propuesto de docs/temarios/FA05.md)
- **Hecho cuando:** lecciones con galerías comparativas (boceto, wireframe, alta fidelidad), ejemplos reales y guía de pruebas con usuarios.

### G-06 · Interactivos de la ruta de ML
- **Estado:** hecha · depende de P-02 y A-01
- **Hecho cuando:** un perceptrón que se entrena en vivo con puntos que se pueden mover, un árbol de decisión que divide datos y una regresión lineal con deslizadores.

### G-07 · Lecciones de la ruta fullstack, etapa 1
- **Estado:** en revisión · depende de A-01 y G-04
- **Hecho cuando:** lecciones 01 a 04 del camino fullstack de `docs/RUTA.md` en `src/content/ruta/fullstack/`, según `GUIA-LECCIONES.md`, usando el editor web y el modelo de cajas de G-04; la 04 guía el sitio para un negocio local de principio a fin.

### G-08 · Lecciones de la ruta de ML, etapa 2
- **Estado:** en revisión · depende de A-01 y G-06
- **Hecho cuando:** lecciones 01 a 05 del camino de ML de `docs/RUTA.md` en `src/content/ruta/ml/`, con datos reales (INEGI o datos.gob.mx) y los interactivos de G-06.

### G-09 · Pendientes de diseño
- **Estado:** en revisión · depende de G-01 y G-02
- **Hecho cuando:** IBM Plex Sans y Mono autoalojadas con `@fontsource` (solo `latin` y `latin-ext`), colores de `computadora-3d/logica.ts` leídos de tokens con `getComputedStyle` sin hex, token duplicado `--color-texto-secundario` eliminado y `src/estilos/codigo.css` con la paleta de la dirección visual.

## Claude — arquitectura, ruta y seguridad

| Id | Tarea | Estado |
|---|---|---|
| A-01 | `docs/RUTA.md`: los cuatro caminos (fundamentos, fullstack, ML, seguridad), en orden, con lecciones, proyectos puente y recursos gratuitos comprobados | hecha |
| A-02 | Contenido FP25 · Ingeniería de software, con ejemplos de los proyectos de Howard (requisitos, arquitectura, pruebas) | pendiente · depende de P-02 y H-01 |
| A-03 | Revisión de seguridad: CSP, `sandbox` del editor de G-04, el recolector (solo fuentes de la lista, tope de tamaño, texto de feed como dato) | pendiente · depende de P-07 y G-04 |
| A-04 | Primeras lecciones de la ruta de seguridad (OWASP Top 10 con ejemplos que se pueden probar en local) | en curso (claude) · 01, 02 y 04 hechas; faltan 03, 05 y 06 |
| R-01 | Revisar cada PR de Codex, Gemini y Copilot | continua |
| A-05 | Lecciones de fundamentos 01 a 07 de `docs/RUTA.md` (etapa 1: terminal, Git, matemáticas discretas, Python) | pendiente · depende de A-01 |

## Copilot — tareas chicas (se asignan desde un Issue)

| Id | Tarea | Estado |
|---|---|---|
| C-01 | Contenido FO18 · Ética profesional: casos reales de tecnología con decisiones que se eligen (`<Pregunta>`) y fuentes | pendiente · depende de P-02 y H-01 |
| C-02 | Arreglar los enlaces rotos que reporte lychee | continua |
| C-03 | Pruebas que falten en `src/lib/` | pendiente · depende de P-03 |
| C-04 | Revisar `alt` de imágenes, etiquetas de botones y orden de foco en todas las páginas | pendiente · depende de P-02 |
