# Tareas

Cola de trabajo. Cómo se toma y se entrega cada una: [`EQUIPO.md`](EQUIPO.md). Qué se construye: [`VISION.md`](VISION.md) y [`ARQUITECTURA.md`](ARQUITECTURA.md).

Estados: `pendiente` · `en curso (quién)` · `en revisión` · `hecha` · `bloqueada: motivo`.

**Reparto (2026-12-10):** solo Antigravity (Gemini) programa y escribe contenido en este repo; Codex no trabaja aquí. Gemini toma G-34 a G-40 (bloques 4 y 5 de la carrera). Claude revisa e integra.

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
- **Estado:** hecha · Gemini no tiene tokens; trabaja en la rama de #14 (`gemini/G-04-interactivos-fp26`)
- **Hecho cuando:** la vista previa del editor ya no usa `srcdoc` (hereda la CSP del sitio y el código de Howard no corre). En su lugar, `public/vista-previa.html` con su script en `public/vista-previa.js`, que escucha `message`, comprueba `event.source === window.parent` y escribe el documento recibido. En `public/_headers`, una regla para `/vista-previa.html` que reemplaza la CSP general (`! Content-Security-Policy`) por `default-src 'none'; script-src 'unsafe-inline' 'self'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'self'`, sin `connect-src`. El componente usa `<iframe src="/vista-previa.html" sandbox="allow-scripts">` y envía `{html, css, js}` con `postMessage`. Prueba e2e: un script escrito en el editor corre dentro del iframe y `parent.document` lanza error. Como el servidor de vista previa no lee `_headers`, la prueba inyecta esa CSP igual que `csp.spec.ts`.

### P-15 · Accesibilidad automática
- **Estado:** hecha
- **Hecho cuando:** `@axe-core/playwright` recorre todas las páginas de `dist/` (como `csp.spec.ts`), en claro y en oscuro y a 320 px, y falla con cualquier violación `serious` o `critical`. Se corrige todo lo que salga. Cubre parte de C-04.

### P-16 · Presupuesto de rendimiento en la CI
- **Estado:** hecha
- **Hecho cuando:** un script sobre `dist/` suma el JS que carga cada página de lección (lo que referencia su HTML, sin `three`) y falla si pasa de 150 KB comprimido (`ARQUITECTURA.md` §8). Además, Lighthouse CI corre en la CI sobre el inicio, una lección y `/noticias` con mínimo 90 en rendimiento y accesibilidad en perfil móvil (`VISION.md`). Todo gratis y sin servicios externos de pago.

### P-17 · Mantenimiento de recursos
- **Estado:** hecha
- **Hecho cuando:** `npm run recursos` revisa `src/content/recursos.json`: los que ya vencieron (`fecha_limite` pasada), los que no se comprueban hace más de 90 días (`comprobado_el`) y los enlaces que no responden (con tiempo límite y User-Agent genérico). Un workflow semanal (`.github/workflows/recursos.yml`, solo `issues: write`) abre o actualiza un Issue con la lista. No modifica el archivo: los cambios entran por PR. Lógica en `src/lib/` con prueba.

### P-18 · Contenido FP25 · Ingeniería de software
- **Estado:** en curso (gemini) · en revisión · viene de A-02
- **Hecho cuando:** una lección por unidad de `docs/temarios/FP25.md` (9 unidades) en `src/content/materias/fp25/`, más su `indice.mdx`, según `GUIA-LECCIONES.md` y en `borrador`. Cada unidad usa como ejemplo real este repo: `docs/VISION.md` y los "Hecho cuando" (requisitos), el recolector de noticias (UML de secuencia), `ARQUITECTURA.md` §9 (decisiones), `EQUIPO.md` (Git, PRs y revisión), Vitest y Playwright (pruebas), `ci.yml` (CI/CD) y `TAREAS.md` (Kanban). Diagramas como SVG propios, sin JS en el cliente.

### P-19 · Lecciones de fundamentos, etapa 1
- **Estado:** en curso (gemini) · en revisión · viene de A-05
- **Hecho cuando:** lecciones 01 a 07 del camino de fundamentos de `docs/RUTA.md` en `src/content/ruta/fundamentos/` (terminal, Git, lógica, conjuntos y grafos, aritmética modular, Python, pensar como programador), con `ruta: fundamentos` y el `orden` de RUTA.md, ejercicios para hacer en la terminal o en Python y los recursos de RUTA.md comprobados.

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
- **Estado:** hecha · depende de G-02 y H-01 (con el temario propuesto de docs/temarios/FP27.md)
- **Hecho cuando:** lecciones según el temario, usando los interactivos de G-02, con imágenes reales (chips, obleas, placas) y videos de apoyo comprobados.

### G-04 · Interactivos y contenido FP26 · Lenguajes de programación web
- **Estado:** hecha · depende de P-02 y H-01 (basado en temario propuesto de docs/temarios/FP26.md)
- **Hecho cuando:** editor HTML/CSS/JS con vista previa **en un `iframe` con `sandbox`** (sin `allow-same-origin`), animación de una petición HTTP de ida y vuelta, explorador del modelo de cajas; lecciones del temario.

### G-05 · Contenido FA05 · Prototipado
- **Estado:** hecha · depende de P-02 y H-01 (con el temario propuesto de docs/temarios/FA05.md)
- **Hecho cuando:** lecciones con galerías comparativas (boceto, wireframe, alta fidelidad), ejemplos reales y guía de pruebas con usuarios.

### G-06 · Interactivos de la ruta de ML
- **Estado:** hecha · depende de P-02 y A-01
- **Hecho cuando:** un perceptrón que se entrena en vivo con puntos que se pueden mover, un árbol de decisión que divide datos y una regresión lineal con deslizadores.

### G-07 · Lecciones de la ruta fullstack, etapa 1
- **Estado:** hecha · depende de A-01 y G-04
- **Hecho cuando:** lecciones 01 a 04 del camino fullstack de `docs/RUTA.md` en `src/content/ruta/fullstack/`, según `GUIA-LECCIONES.md`, usando el editor web y el modelo de cajas de G-04; la 04 guía el sitio para un negocio local de principio a fin.

### G-08 · Lecciones de la ruta de ML, etapa 2
- **Estado:** hecha · depende de A-01 y G-06
- **Hecho cuando:** lecciones 01 a 05 del camino de ML de `docs/RUTA.md` en `src/content/ruta/ml/`, con datos reales (INEGI o datos.gob.mx) y los interactivos de G-06.

### G-09 · Pendientes de diseño
- **Estado:** hecha · depende de G-01 y G-02
- **Hecho cuando:** IBM Plex Sans y Mono autoalojadas con `@fontsource` (solo `latin` y `latin-ext`), colores de `computadora-3d/logica.ts` leídos de tokens con `getComputedStyle` sin hex, token duplicado `--color-texto-secundario` eliminado y `src/estilos/codigo.css` con la paleta de la dirección visual.

### G-10 · Contenido FO18 · Ética profesional y valores
- **Estado:** en revisión · viene de C-01
- **Hecho cuando:** una lección por unidad de `docs/temarios/FO18.md` (8 unidades) en `src/content/materias/fo18/`, más su `indice.mdx`, en `borrador`. Cada lección gira en torno a uno o dos casos reales y documentados de tecnología (con fuente confiable enlazada), con decisiones que se eligen en `<Pregunta>` y la explicación de cada opción según los marcos de la unidad 2 y el Código de Ética de la ACM. Un interactivo reutilizable de "decisión con consecuencias" en `src/componentes/interactivos/`.

### G-11 · Videos de apoyo comprobados
- **Estado:** en revisión
- **Hecho cuando:** cada lección sin `<Video>` (FP26, FP27, FA05 y las rutas de seguridad, fullstack y ML) tiene 1 o 2 videos de canales reconocidos, con el minuto de inicio y fin que importa. Cada ID se comprueba con el oEmbed de YouTube (que exista y que título y canal coincidan) y se anota en el PR. Si no hay un video bueno, la lección se queda sin él.

### G-12 · Completar FP26 · Lenguajes de programación web
- **Estado:** en revisión
- **Hecho cuando:** las 8 unidades de `docs/temarios/FP26.md` quedan cubiertas. Hoy hay 4 lecciones (01 a 04): léelas primero y escribe las que faltan (desde la 05) sin repetir lo que ya explican, más `indice.mdx` con el temario. Usa el editor web, la petición HTTP y el modelo de cajas donde ayuden. Proyecto final de la materia descrito paso a paso.

### G-13 · Completar FA05 · Prototipado
- **Estado:** en revisión
- **Hecho cuando:** las 8 unidades de `docs/temarios/FA05.md` quedan cubiertas. Hoy hay 3 lecciones (01 a 03): léelas primero y escribe las que faltan (desde la 04) sin repetir, más `indice.mdx`. Plantillas descargables (persona, mapa de empatía, plan de prueba con usuarios) como Markdown o PDF propios en `public/descargas/fa05/`. Ejemplos visuales como SVG propios; nada de capturas de productos ajenos sin licencia.

### G-14 · Ruta fullstack, etapa 2
- **Estado:** en revisión
- **Hecho cuando:** lecciones 05 a 08 del camino fullstack de `docs/RUTA.md` (React, SQL, modelado de datos, backend con Node.js) en `src/content/ruta/fullstack/`. Un interactivo de consultas SQL en `src/componentes/interactivos/consultas-sql/` sobre una base de ejemplo con datos ficticios (nombres como "Café de ejemplo A"): si `sql.js` cabe en el presupuesto de JS (o carga diferida) y la CSP lo permite, úsalo; si no, un evaluador propio de `SELECT` con `WHERE`, `JOIN` y `GROUP BY` sobre arreglos. Lógica con prueba.

### G-15 · Ruta de fundamentos, etapa 2
- **Estado:** en revisión
- **Hecho cuando:** lecciones 08 a 12 del camino de fundamentos de `docs/RUTA.md` (redes del cable a HTTP, redes en la práctica, C y la memoria, complejidad, estructuras de datos) en `src/content/ruta/fundamentos/`. Dos interactivos con lógica y prueba: calculadora de subredes (IP, máscara, red, difusión, rango de hosts) y visualizador de pila, cola y tabla hash con pasos.

### G-16 · Ruta de ML, etapa 3
- **Estado:** en revisión
- **Hecho cuando:** lecciones 06 a 09 del camino de ML de `docs/RUTA.md` (clasificación, árboles y ensambles, scikit-learn, cálculo para ML) en `src/content/ruta/ml/`, con los datos de `public/datos/ml/` u otros datos abiertos reales y chicos guardados en el repo con su fuente. Usa el árbol de decisión y el perceptrón existentes. Una matriz de confusión interactiva (precisión, exhaustividad) con lógica y prueba.

### G-17 · Imágenes reales en las lecciones
- **Estado:** pendiente
- **Hecho cuando:** cada materia y camino tiene fotos reales donde ayudan (chips, obleas, placas y servidores en FP27 y fundamentos; centros de datos y cables en redes; bocetos y pruebas con usuarios en FA05), sacadas de Wikimedia Commons, Unsplash o Pexels con licencia que lo permita. Cada una en `public/imagenes/<materia>/`, optimizada (AVIF o WebP, ancho máximo 1600 px), con texto alternativo útil y su registro en `creditos.json` (autor, licencia, URL de origen). Nada de imágenes generadas por IA.

### G-18 · Exámenes de práctica por materia
- **Estado:** pendiente
- **Hecho cuando:** página `/practicar/<materia>` que arma un examen con las `<Pregunta>` de las lecciones de esa materia (o camino), en orden aleatorio, con tiempo opcional y resultado por unidad al final. Las preguntas falladas pasan como tarjetas al repaso espaciado. Resultados guardados en IndexedDB e incluidos en el respaldo de Ajustes. Lógica en `src/lib/` con prueba; e2e del flujo completo.

### G-19 · Página de progreso y dominio
- **Estado:** pendiente
- **Hecho cuando:** página `/progreso` con: dominio por lección (combina avance, aciertos de preguntas y estabilidad FSRS de sus tarjetas, con la regla documentada), avance por materia y camino, calendario de días de estudio de las últimas 12 semanas (la racha) y la lista de "lo que más te cuesta". Todo con texto accesible además de lo visual, sin `style` en línea. Lógica en `src/lib/` con prueba.

### G-20 · Mapa de la carrera interactivo
- **Estado:** pendiente
- **Hecho cuando:** página `/carrera` construida a partir de `docs/temarios/MAPA.md`: los bloques de la carrera, la seriación como diagrama SVG navegable con teclado, cada materia con su temario propuesto (de `docs/temarios/`) y las bases que conviene adelantar con enlace a la lección de la ruta. Se lee del Markdown en build; no se copia a mano.

### G-21 · Proyectos puente guiados
- **Estado:** pendiente
- **Hecho cuando:** los 5 proyectos puente de `docs/RUTA.md` tienen su página en `/ruta/proyectos/<nombre>`, con objetivo, requisitos, pasos con casillas que se guardan en IndexedDB, criterios de "terminado", recursos comprobados y qué lecciones conviene haber visto antes.

### G-22 · Glosario
- **Estado:** pendiente
- **Hecho cuando:** colección `glosario` (un JSON o MDX por término, con definición propia corta, materia o camino y enlace a la lección donde se explica), página `/glosario` con búsqueda y filtro, y los términos indexados en Pagefind. Mínimo 120 términos sacados de las lecciones existentes.

### G-23 · Resto de la ruta
- **Estado:** pendiente
- **Hecho cuando:** las lecciones que faltan de `docs/RUTA.md`: fundamentos 13 y 14, fullstack 09 a 13 y ML 10 a 13, según `GUIA-LECCIONES.md`. Las de ciberseguridad las escribe Claude (A-04).

### G-24 · Materias del bloque 2 en la plataforma
- **Estado:** pendiente
- **Hecho cuando:** el esquema y el catálogo aceptan las materias del bloque 2 de `docs/temarios/BLOQUE-2.md` (FA06, FP28, FP29, FP30, FP31, FP32) sin romper las actuales: `materia` en `src/lib/esquemas.ts`, `src/lib/materias.ts` (con un campo de bloque), `/materias` agrupado por bloque (el actual primero) y el inicio, búsqueda, exámenes y progreso funcionando con las nuevas. Cada materia nueva con su `indice.mdx` y su temario. Pruebas actualizadas.

### G-25 · Contenido FA06 · Testing y FP28 · Seguridad informática e ingeniería social
- **Estado:** pendiente · depende de G-24
- **Hecho cuando:** una lección por unidad de cada una según `BLOQUE-2.md`. Interactivos: diseñador de casos de prueba (particiones de equivalencia y valores límite sobre una función de ejemplo) y detector de phishing con correos ficticios (nombres y dominios inventados de forma evidente, nunca marcas reales) donde se marcan las señales. En FP28, línea defensiva: concientización y defensa, sin plantillas de phishing reutilizables ni pasos de ataque.

### G-26 · Contenido FP29 · Administración de proyectos de software y FP30 · Sistemas operativos
- **Estado:** pendiente · depende de G-24
- **Hecho cuando:** una lección por unidad de cada una según `BLOQUE-2.md`. Interactivos: estimador con ruta crítica y diagrama de Gantt sobre un proyecto de ejemplo, y simulador de planificación de procesos (FCFS, SJF y Round Robin con quantum ajustable, diagrama de tiempos, espera y retorno promedio). FP29 usa este repo y `TAREAS.md` como caso real.

### G-27 · Contenido FP31 · Frameworks de programación web y FP32 · Modelado y simulación de bases de datos
- **Estado:** pendiente · depende de G-24
- **Hecho cuando:** una lección por unidad de cada una según `BLOQUE-2.md`. FP31 usa esta misma plataforma (Astro con islas de React) como caso real. Interactivos: constructor de diagrama entidad-relación que propone las tablas, y asistente de normalización (de una tabla con dependencias a 1FN, 2FN y 3FN, mostrando cada paso). Reutiliza el interactivo de consultas SQL donde ayude.

### G-28 · Bancos de ejercicios y proyecto final por materia
- **Estado:** pendiente · depende de G-25, G-26 y G-27
- **Hecho cuando:** cada materia (bloque actual y bloque 2) tiene en su índice el proyecto final del temario explicado paso a paso con criterios de evaluación, y un banco de al menos 20 `<Pregunta>` repartidas en sus lecciones para que `/practicar/<materia>` arme exámenes útiles.

### G-29 · Interactivos del bloque 3 (segundo chat de Antigravity)
- **Estado:** pendiente · no depende de G-24: se puede empezar ya
- **Hecho cuando:** en `src/componentes/interactivos/`, cada uno con lógica separada y prueba, teclado y `usarReducirMovimiento`: constructor de Lean Canvas con punto de equilibrio (FA07); carrito y pedido de una tienda ficticia con inventario y totales, sin pagos reales (FI39); agrupador de datos estilo pandas sobre un CSV real y chico del INEGI (FO20); calculadora de costos de nube que compara niveles gratuitos con datos fechados y citados (FP33); analizador léxico y sintáctico de expresiones aritméticas que muestra tokens y árbol (FP34); y simulador de ciclo de vida de una app móvil y sus permisos (FP35).

### G-30 · Contenido FA07 · Lanzamiento y FO20 · Big data para negocios
- **Estado:** pendiente · depende de G-24 (materias nuevas en el esquema) y G-29
- **Hecho cuando:** una lección por unidad de cada una según `docs/temarios/BLOQUE-3.md`, con los interactivos de G-29. FA07 usa como caso el servicio de sitios para negocios locales de la ruta fullstack. FO20 con datos abiertos reales y chicos guardados en el repo con su fuente.

### G-31 · Contenido FP33 · Cloud computing y FP35 · Aplicaciones móviles
- **Estado:** pendiente · depende de G-24 y G-29
- **Hecho cuando:** una lección por unidad de cada una según `BLOQUE-3.md`. FP33 usa el despliegue de esta plataforma (Cloudflare Pages, GitHub Actions) como caso real; las cifras de niveles gratuitos van fechadas y con enlace a la página oficial. FP35 usa la PWA de esta plataforma como caso real.

### G-32 · Contenido FP34 · Estructura de datos y compiladores y FI39 · Taller de e-commerce
- **Estado:** pendiente · depende de G-24 y G-29
- **Hecho cuando:** una lección por unidad de cada una según `BLOQUE-3.md`. FP34 reutiliza el visualizador de estructuras y el analizador de G-29. FI39 explica pagos solo en modo de prueba y con documentación oficial; nada de datos de tarjetas reales.

### G-33 · Repaso del bloque 3 y su proyecto final
- **Estado:** pendiente · depende de G-30, G-31 y G-32
- **Hecho cuando:** cada materia del bloque 3 tiene en su índice el proyecto final paso a paso con criterios de evaluación y al menos 20 `<Pregunta>` repartidas en sus lecciones para `/practicar/<materia>`.

### G-34 · Materias de los bloques 4 y 5 en la plataforma
- **Estado:** pendiente · depende de que G-24 (#75) y el esquema del bloque 3 (#88) estén en main
- **Hecho cuando:** el esquema y el catálogo aceptan las materias técnicas y de negocio de `docs/temarios/BLOQUE-4.md` (FA08, FI40, FI41, FO21, FP36, FP37) y `BLOQUE-5.md` (FA09, FI42, FI43, FI44, FI45, FP38), con su bloque, sin romper las anteriores; cada una con `indice.mdx` y su temario. Un solo PR chico, antes que el contenido.

### G-35 · Contenido FP36 · Criptografía y FI40 · Ética hacking
- **Estado:** pendiente · depende de G-34
- **Hecho cuando:** una lección por unidad de cada una. FP36 reutiliza el interactivo de efecto avalancha y agrega uno de cifrado clásico (César y Vigenère) y otro de intercambio de llaves Diffie-Hellman con números chicos. FI40 en línea defensiva y legal: permiso por escrito, alcance, metodología, reconocimiento pasivo con información pública, lectura de CVE y CVSS, informe; práctica solo en laboratorios locales o plataformas con permiso (OWASP Juice Shop, picoCTF), sin comandos de explotación listos para usar contra terceros.

### G-36 · Contenido FP37 · Backend y FI41 · Centros de datos y redes
- **Estado:** pendiente · depende de G-34
- **Hecho cuando:** una lección por unidad de cada una. FP37 con una API de ejemplo explicada paso a paso (validación con Zod, autenticación, OWASP API Top 10) y un interactivo de códigos de estado HTTP y diseño de rutas REST. FI41 reutiliza la calculadora de subredes y agrega un simulador de enrutamiento con tablas de rutas.

### G-37 · Contenido FA08 · Métricas, FO21 · Marco legal y FA09 · Comercialización
- **Estado:** pendiente · depende de G-34
- **Hecho cuando:** una lección por unidad de cada una. FA08 con un interactivo de embudo AARRR y unidad económica (CAC, LTV, churn) sobre datos ficticios. FO21 y su derecho mexicano (IMPI, INDAUTOR, contratos) con enlaces a las leyes y sitios oficiales y la nota de que no es asesoría legal. FA09 usa como caso el servicio de sitios para negocios locales.

### G-38 · Contenido FI42 · Blockchain, FI44 · IA y ML y FP38 · Derecho informático
- **Estado:** pendiente · depende de G-34
- **Hecho cuando:** una lección por unidad de cada una. FI42 con un interactivo de cadena de bloques mínima (hash, prueba de trabajo con dificultad baja, alterar un bloque rompe la cadena), sin criptomonedas reales ni consejos de inversión. FI44 reutiliza los interactivos de ML y la ruta de ML como base y suma las unidades que faltan. FP38 con leyes mexicanas y el Convenio de Budapest, enlazados a sus fuentes oficiales.

### G-39 · Contenido FI43 · Técnicas sistemáticas de hackeo y FI45 · Taller de industria y seguridad
- **Estado:** pendiente · depende de G-35
- **Hecho cuando:** una lección por unidad de cada una, en línea defensiva: modelado de amenazas, MITRE ATT&CK como marco de lectura, cómo funcionan las protecciones de memoria (ASLR, DEP, canarios) y cómo se detecta y reporta, sin exploits ni cargas útiles. Práctica solo en CTF legales. FI45 como proyecto puente fullstack y seguridad sobre una app propia, con su informe.

### G-40 · Proyecto final y preguntas de los bloques 4 y 5
- **Estado:** pendiente · depende de G-35 a G-39
- **Hecho cuando:** cada materia de los bloques 4 y 5 con su proyecto final paso a paso, criterios de evaluación y al menos 20 `<Pregunta>` para `/practicar/<materia>`.

### G-42 · Limpieza de contenido, enlaces y videos comprobados
- **Estado:** en revisión
- **Hecho cuando:** sin marcas `{/* VERIFICAR: … */}` pendientes en `src/content/`, enlaces externos comprobados (C-02) y todos los `<Video>` verificados vía oEmbed con tabla en el PR.

### G-43 · Más fuentes: México y mundo, con líneas editoriales distintas
- **Estado:** en revisión · Claude
- **Hecho cuando:** `fuentes.json` y `docs/FUENTES-NOTICIAS.md` suman una categoría `mexico-mundo` (política, economía y sociedad de México y del mundo) con al menos 10 fuentes en español de líneas editoriales distintas (medios nacionales de México de varias tendencias, públicos internacionales en español y al menos un verificador de datos). Cada feed se comprueba con `npm run noticias -- --sin-guardar` antes de agregarlo; nada de medios de pago con muro total ni sitios de clickbait. La tabla documenta la línea editorial de cada fuente citando una referencia pública, sin calificarla. Se descartan columnas y piezas de opinión (filtro por sección, URL o palabras como "opinión", "columna", "editorial").

### G-44 · Contraste de fuentes por noticia
- **Estado:** en revisión · Claude · depende de G-43
- **Hecho cuando:** el recolector agrupa las notas que hablan del mismo hecho (misma ventana de 48 h, similitud de título y entidades) y cada grupo guarda, en un JSON validado con Zod:
  - **Qué se sabe:** hechos en los que coinciden al menos dos fuentes, cada uno atribuido ("según A y B").
  - **En qué difieren:** cifras, causas, versiones o contexto que cambian de una fuente a otra, con quién dice qué.
  - **Qué no está confirmado:** lo que solo afirma una fuente o lo que las propias fuentes marcan como sin confirmar.
  - **Cómo lo cuenta cada fuente:** una línea por fuente con su enlace.
  - **Estado del contraste:** `coinciden`, `difieren`, `se contradicen` o `una sola fuente`. Que no haya conclusión es un resultado válido.
  - **Para pensar:** una o dos preguntas abiertas que ayuden a Howard a revisar sus propios supuestos (por ejemplo, qué dato faltaría para decidir), sin sugerir respuesta.
- El resumen lo hace Gemini (nivel gratis) con salida JSON estricta, en español, con estas reglas en el prompt y en una prueba: no toma partido, no usa adjetivos valorativos, atribuye cada afirmación, usa verbos neutros ("dijo", no "admitió" ni "reconoció"), no rellena huecos y da a cada versión un espacio proporcional. Sin llave de Gemini, el grupo se publica solo con "cómo lo cuenta cada fuente". Pruebas con fixtures que cubran coincidencia, contradicción y fuente única.

### G-45 · Imágenes en las noticias
- **Estado:** en revisión · Claude
- **Hecho cuando:** cada nota guarda, si existe, la imagen que publica la propia fuente (`media:content`, `media:thumbnail`, `enclosure` de imagen o, como último recurso, `og:image` de la página con tiempo límite), con `imagen.url` (solo `https`, sin parámetros de rastreo), `imagen.alt` y `imagen.credito` (la fuente). No se descargan ni se guardan en el repo: se muestran enlazadas a su origen, con `loading="lazy"`, tamaño fijo y crédito visible; si falla, la tarjeta queda sin imagen. La CSP (`astro.config.mjs`) permite `img-src https:` solo para esto, con la decisión anotada en `docs/ARQUITECTURA.md`. El grupo de G-44 usa la imagen de la fuente con más detalle.

### G-46 · Página de noticias con contraste e imágenes
- **Estado:** en revisión · Claude · depende de G-44 y G-45
- **Hecho cuando:** `/noticias` muestra cada grupo con su imagen y crédito, el estado del contraste como etiqueta discreta (sin colores que juzguen), "Qué se sabe", "En qué difieren", "Qué no está confirmado", las fuentes enlazadas y "Para pensar" plegable. Filtros por categoría. Sigue el diseño de `docs/DISENO.md` y del chat de diseño (G-41); el chat de diseño deja `/noticias` fuera de su grupo 5 para no chocar. Lighthouse ≥ 0.9 en `/noticias` con las imágenes.

### G-47 · Enlaces externos inestables en la CI
- **Estado:** en revisión · Claude
- **Hecho cuando:** lychee reintenta y acepta respuestas temporales (429 y 503) y excluye con comentario los sitios oficiales que cortan conexiones automáticas (por ejemplo `indautor.gob.mx`), para que una caída momentánea de NIST o de un sitio de gobierno no tumbe la CI. #97, #100 y #102 vuelven a verde.

### G-48 · Profundizar las 6 materias actuales
- **Estado por materia:**
  - `FP26`: en revisión (gemini)
  - `FP27`: en revisión (gemini)
  - `FP25`: en revisión (gemini)
  - `FO19`: en revisión (gemini)
  - `FA05`: en revisión (gemini)
  - `FO18`: en revisión (gemini)
- **Hecho cuando:** cada lección de las 6 materias del bloque actual cuenta con explicación profunda (por qué, errores comunes y conexión con unidades previas), al menos 2 ejemplos resueltos paso a paso, 4 a 6 ejercicios graduados con pista y solución plegables (`<Ejercicio>`), 6 a 8 `<Pregunta>` de aplicación/análisis, una práctica comprobable de 20 a 40 min, `duracion_min` realista y soluciones verificadas; además videos comprobados con oEmbed en FP25 y FO18. Todo conservando `id`, rutas, preguntas y párrafos existentes para no romper avance ni subrayados de Howard.

### G-49 · Profundizar la ruta de fundamentos y el bloque 2
- **Estado por bloque:**
  - `fundamentos-1` (ruta/fundamentos 01 a 07): en revisión (gemini)
  - `fundamentos-2` (ruta/fundamentos 08 a 14): en revisión (gemini)
  - `FP30` (Sistemas operativos): en revisión (gemini)
  - `FP31` (Frameworks de programación web): en revisión (gemini)
  - `FP32` (Modelado y simulación de bases de datos): en revisión (gemini)
  - `FP28` (Seguridad informática e ingeniería social): en revisión (gemini)
  - `FP29` (Administración de proyectos de software): en revisión (gemini)
  - `FA06` (Testing): en revisión (gemini)
- **Hecho cuando:** cada lección de `ruta/fundamentos` y de las 6 materias del bloque 2 cuenta con explicación completa, al menos 2 ejemplos resueltos paso a paso, 4 a 6 `<Ejercicio>` con `slot="solucion"` estructurado cuando hay varios pasos o código, 6 a 8 `<Pregunta>` con `correcta` bien distribuida y opciones de largo parecido, práctica comprobable de 20 a 40 min, `duracion_min` realista, 1 o 2 videos comprobados con oEmbed donde falten, soluciones verificadas ejecutando código/cálculos y conservación intacta de `id`, rutas, preguntas y párrafos existentes.

### G-50 · Profundizar la ruta (fullstack, ML) y los bloques 3 y 4 (95 lecciones)
- **Estado por parte:**
  - `fullstack` (ruta/fullstack, 13 lecciones): en revisión (gemini)
  - `ml` (ruta/ml, 13 lecciones): en revisión (gemini)
  - `bloque3-tecnico` (FP33, FP34, FP35 — 19 lecciones): en revisión (gemini)
  - `bloque3-negocio` (FA07, FI39, FO20 — 17 lecciones): en revisión (gemini)
  - `bloque4-tecnico` (FP36, FP37, FI41 — 17 lecciones): en revisión (gemini)
  - `bloque4-etica-negocio` (FI40, FO21, FA08 — 16 lecciones): en revisión (gemini)
- **Hecho cuando:** las 95 lecciones cuentan con explicación completa (qué, por qué, cómo, cuándo NO usarlo y errores comunes), conexión con la lección anterior y siguiente, al menos 2 ejemplos paso a paso, 4 a 6 `<Ejercicio>` graduados con `slot="solucion"`, 6 a 8 `<Pregunta>` con `correcta` bien repartida y distractores realistas, práctica comprobable de 20 a 40 min, 4 a 10 tarjetas conservando las existentes, `duracion_min` realista, videos oEmbed comprobados donde falten, código y cálculos verificados en script y conservación intacta de `id`, rutas, preguntas y párrafos existentes.

### G-51 · Auditoría de G-48 y G-49
- **Estado:** en revisión (gemini)
- **Hecho cuando:** las lecciones de G-48 y G-49 fueron auditadas resolviendo ejercicios y verificando consistencia, se dividieron en pasos las soluciones en párrafo largo usando `slot="solucion"`, se rebalanceó la posición de `correcta` en las preguntas nuevas de G-48 moviendo juntas opción y explicación sin alterar ningún enunciado, se corrigieron escapes `\$` dentro de código en línea y se agregó a `docs/temarios/MAPA.md` el orden de estudio sugerido con las horas sumadas de `duracion_min`.

## Claude — arquitectura, ruta y seguridad

| Id | Tarea | Estado |
|---|---|---|
| A-01 | `docs/RUTA.md`: los cuatro caminos (fundamentos, fullstack, ML, seguridad), en orden, con lecciones, proyectos puente y recursos gratuitos comprobados | hecha |
| A-02 | Contenido FP25 · Ingeniería de software, con ejemplos de los proyectos de Howard (requisitos, arquitectura, pruebas) | pasa a Codex como P-18 |
| A-03 | Revisión de seguridad: CSP, `sandbox` del editor de G-04, el recolector (solo fuentes de la lista, tope de tamaño, texto de feed como dato) | en revisión · hallazgos en [`SEGURIDAD.md`](SEGURIDAD.md) |
| A-04 | Primeras lecciones de la ruta de seguridad (OWASP Top 10 con ejemplos que se pueden probar en local) | en revisión · 01 a 06 escritas en `borrador`; 03, 05 y 06 en este PR |
| R-01 | Revisar cada PR de Codex, Gemini y Copilot | continua |
| A-05 | Lecciones de fundamentos 01 a 07 de `docs/RUTA.md` (etapa 1: terminal, Git, matemáticas discretas, Python) | pasa a Codex como P-19 |
| A-06 | Separar `noticias.yml` en dos jobs: `recolectar` (`contents: read`, `persist-credentials: false`, llave de Gemini, sube el lote como artefacto) y `publicar` (`contents: write`, sin `npm`, comprueba que solo trae `src/content/noticias/AAAA-MM-DD.json` válidos, hace commit y push). Probar con `workflow_dispatch` después de integrar. Ver S-01 en [`SEGURIDAD.md`](SEGURIDAD.md) | en revisión |
| A-07 | Lecciones 07 (desarrollo seguro) y 08 (criptografía aplicada) de la ruta de seguridad, con el interactivo de efecto avalancha de SHA-256 | en revisión |

## Copilot — tareas chicas (se asignan desde un Issue)

| Id | Tarea | Estado |
|---|---|---|
| C-01 | Contenido FO18 · Ética profesional: casos reales de tecnología con decisiones que se eligen (`<Pregunta>`) y fuentes | pasa a Gemini como G-10 |
| C-02 | Arreglar los enlaces rotos que reporte lychee | continua |
| C-03 | Pruebas que falten en `src/lib/` | en revisión (gemini) |
| C-04 | Revisar `alt` de imágenes, etiquetas de botones y orden de foco en todas las páginas | pendiente · depende de P-02 |
