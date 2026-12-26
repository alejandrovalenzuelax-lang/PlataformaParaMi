# PlataformaParaMi · Arquitectura

Lee primero [`VISION.md`](VISION.md). Aquí está **cómo** se construye. Si cambias algo de esta página, cámbiala primero aquí y anota la decisión en la sección final.

## 1. Principios
1. **$0 de operación.** Solo planes gratuitos: Cloudflare Pages, GitHub Actions, la API de Gemini en su nivel gratuito y nada más.
2. **Sitio estático + islas interactivas.** El contenido se compila a HTML; solo los interactivos cargan JavaScript.
3. **El contenido vive en el repo** (MDX y JSON), versionado y revisable en PRs.
4. **Los datos personales viven en el navegador** (notas, progreso, tarjetas), con exportar e importar. No hay servidor con datos de Howard.

## 2. Stack
| Pieza | Elección | Por qué |
|---|---|---|
| Sitio | **Astro** (última estable) con contenido en **MDX** (content collections) | Estático, rápido y con islas |
| Interactivos | **React** como islas (`client:visible`) | Las skills de GSAP y Three.js lo cubren |
| Estilos | **Tailwind CSS** + tokens en `src/estilos/tokens.css` | Un solo lugar para colores, tamaños y tiempos |
| Animación | **GSAP** (ScrollTrigger para lecciones que avanzan al desplazar) | Gratis, incluidos sus plugins |
| 3D | **Three.js / React Three Fiber**, solo donde aporte (CPU, memoria, redes) | Carga diferida |
| Diagramas | **Mermaid** compilado a SVG en build, o SVG a mano | Sin JS en el cliente |
| Búsqueda | **Pagefind** (índice estático) | Gratis, sin servidor |
| Notas, progreso y repaso | **IndexedDB** (con `idb`) | Sin cuentas ni servidor |
| Repaso espaciado | **ts-fsrs** | Algoritmo FSRS, código abierto |
| Fuera de línea | Service worker (Workbox o `@vite-pwa/astro`) | Lecciones abiertas sin red |
| Pruebas | **Vitest** (lógica), **Playwright** (flujos), **lychee** (enlaces rotos) | Todo gratis en CI |
| Hosting | **Cloudflare Pages** | Gratis, rápido en México |
| Noticias | **GitHub Actions** con cron + script Node | Gratis en repos |

Antes de usar una API de Astro, Tailwind, GSAP o Three.js, consulta la documentación de la versión instalada; no confíes en la memoria.

## 3. Estructura
```
src/
  content/
    materias/<clave>/            # FP27, FP26…: una carpeta por materia
      indice.mdx                 # descripción, temario, recursos
      <nn>-<tema>.mdx            # una lección
    ruta/<camino>/<nn>-<tema>.mdx  # fundamentos, fullstack, ml, seguridad
    recursos.json                # cursos y enlaces curados (ver esquema)
    noticias/<AAAA-MM-DD>.json   # lo escribe la automatización, no se edita a mano
  componentes/
    leccion/                     # Video, Imagen, Nota, Pregunta, Tarjetas, Recurso…
    interactivos/<nombre>/       # un simulador por carpeta, con su prueba
    noticias/
  datos/plan-estudio.ts          # orden del calendario de estudio de Inicio
  lib/                           # lógica pura: progreso, repaso, notas, filtros (con pruebas)
  paginas/ (src/pages)           # inicio, materias, ruta, noticias, cursos, apuntes, ajustes
  estilos/tokens.css
public/imagenes/<materia>/       # imágenes reales con su crédito en creditos.json
scripts/noticias/                # recolector de noticias
.github/workflows/               # ci.yml, noticias.yml, enlaces.yml
```

## 4. Contenido de una lección
Frontmatter validado con Zod (esquema en `src/content.config.ts`):
```yaml
titulo: "La caché: por qué la memoria rápida es pequeña"
materia: FP27            # o ruta: fundamentos
orden: 4
duracion_min: 25
nivel: basico            # basico | intermedio
estado: borrador         # borrador | revisada   (solo Howard pone "revisada")
objetivos: ["Explicar la localidad", "Calcular aciertos y fallos"]
fuentes:
  - { titulo: "Computer Organization and Design", autor: "Patterson y Hennessy", url: "…" }
```
Componentes disponibles en MDX (ver `docs/GUIA-LECCIONES.md`):
`<Video>`, `<Imagen>`, `<Animacion>`, `<Interactivo>`, `<Pregunta>`, `<Tarjetas>`, `<Recurso>`, `<Clave>`, `<Cuidado>`.

## 5. Noticias
```
cron cada 6 h ─▶ scripts/noticias/recolectar.ts
   1. lee las fuentes de scripts/noticias/fuentes.json (lista blanca)
   2. descarga RSS/Atom (timeout, tope de tamaño, User-Agent genérico)
   3. limpia: solo texto plano, quita HTML y rastreadores de los enlaces (utm_*)
      y toma la imagen que publica la fuente (media:content, media:thumbnail,
      enclosure o, como último recurso, og:image de la nota con 6 s y 256 KB de tope)
   4. filtra: últimas 72 h, palabras de clickbait, temas fuera de interés
   5. agrupa el mismo hecho contado por varias fuentes (URL canónica, títulos
      parecidos o nombres propios y cifras en común, en 48 h)
   6. resume en español:
        - si existe el secreto GEMINI_API_KEY: resumen de 2-3 líneas a partir
          del título y la descripción del feed (nunca del artículo completo)
        - si no, o si falla: recorte limpio de la descripción del feed
   7. clasifica en categoría y calcula relevancia
   7b. contraste de fuentes por grupo (G-44, ver abajo)
   8. escribe src/content/noticias/<fecha>.json (se conservan 30 días)
   9. commit del bot ─▶ Cloudflare Pages vuelve a compilar
```
Reglas: nunca se guarda el artículo completo; el resumen es propio y corto; cada tarjeta lleva fuente, fecha y enlace. El texto del feed es **dato no confiable**: se muestra como texto plano y nunca se usa como instrucción para el modelo (el prompt lo envuelve como contenido a resumir).

### Contraste de fuentes (G-44)
Cada grupo guarda en `contraste` (esquema `contraste` de `src/lib/esquemas.ts`):
- **Cómo lo cuenta cada fuente:** su propio título, con enlace. Lo arma el recolector sin modelo (`src/lib/contraste.ts`).
- **Qué se sabe** (lo que dicen al menos dos fuentes, con sus nombres), **en qué difieren** (con qué dice cada una), **qué no está confirmado** (con su fuente), **estado** (`coinciden`, `difieren`, `se contradicen`) y **para pensar** (una o dos preguntas abiertas). Lo escribe Gemini (`contrastar` en `scripts/noticias/resumen.ts`) en una sola llamada por corrida, hasta 8 grupos, con salida JSON estricta.
- Con una sola fuente el estado es `una sola fuente` y no se llama al modelo. Sin `GEMINI_API_KEY`, o si la respuesta falla, el grupo queda solo con "cómo lo cuenta cada fuente". Que no haya conclusión es un resultado válido.
- **Neutralidad.** Las reglas van en el prompt y en `src/lib/neutralidad.ts`, que revisa cada respuesta antes de guardarla: atribución a fuentes del grupo, estado coherente con las diferencias, espacio proporcional entre versiones, preguntas que no sugieren respuesta, y sin adjetivos valorativos, verbos cargados ("admitió", "reconoció"), conclusiones propias ni enlaces. Si un análisis rompe una regla, se descarta entero y queda en el registro del job.
- Un análisis se reutiliza mientras el grupo tenga las mismas fuentes; si llega otra, se rehace. La imagen del grupo es la de la fuente con el extracto más largo.

## 6. Datos personales en el navegador
| Almacén (IndexedDB) | Guarda |
|---|---|
| `notas` | id, lección, ancla del párrafo, texto subrayado, nota, color, fecha |
| `progreso` | lección, vista, porcentaje, dominada, última visita, cuándo se terminó |
| `tarjetas` | estado FSRS de cada tarjeta |
| `guardados` | noticias guardadas |

- **Plan de estudio (Inicio):** el orden vive en `src/datos/plan-estudio.ts` y las fechas se calculan al abrir la página en `src/lib/plan-estudio.ts`, comparando el plan con `progreso`. No se guardan fechas. Los días de estudio son una preferencia (`diasEstudio` en `localStorage`) y van en el respaldo.
- **Exportar / importar** todo en un JSON desde Ajustes, y las notas también como Markdown.
- Aviso visible: "Tus notas viven en este navegador. Exporta un respaldo de vez en cuando."
- Sincronizar entre dispositivos queda como decisión futura (ver §9).

## 7. Seguridad
Aunque es personal, se hace bien:
- CSP estricta (solo `self` y los orígenes de video permitidos) en dos partes: Astro (`security.csp` en `astro.config.mjs`) escribe en cada página un `<meta>` con `script-src` y `style-src` por hashes y las directivas de recursos; `public/_headers` agrega lo que un `<meta>` no puede (`frame-ancestors`) y `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- Nada de atributos `style="…"` en el marcado (tampoco `style={{…}}` en React ni Shiki): la CSP los bloquea. Colores y tamaños con clases de Tailwind sobre los tokens; el código se resalta con Prism (clases). `pruebas/e2e/csp.spec.ts` recorre todas las páginas y falla si el navegador bloquea algo.
- Videos con `youtube-nocookie.com`; enlaces externos con `rel="noopener noreferrer"`.
- **Imágenes de las noticias (G-45):** `/noticias` amplía `img-src` a `'self' https:` con `Astro.csp.insertDirective`; el resto del sitio sigue con `img-src 'self'`. Se decidió así porque cada fuente sirve sus imágenes desde CDN distintos que cambian sin aviso (una lista de orígenes se rompería cada semana) y porque descargar las imágenes al repo copiaría material con derechos de terceros. Las imágenes no se copian: se muestran enlazadas a su origen, solo `https`, sin parámetros de rastreo, con `loading="lazy"`, tamaño fijo, `referrerpolicy="no-referrer"` (la fuente no ve desde qué página se pide) y crédito visible. Si una no carga, la tarjeta queda sin imagen. `img-src` no permite ejecutar código; el riesgo que queda es que una fuente sepa la IP de quien abre la página, igual que al visitar su sitio.
- Nada de `set:html` ni `dangerouslySetInnerHTML` con texto de feeds.
- La llave de Gemini solo como secreto de GitHub Actions; nunca en el cliente.
- CI con gitleaks, CodeQL y Dependabot. Acciones fijadas por SHA y `permissions: {}` en cada workflow.
- Hallazgos de la última revisión y cómo repetirla: [`SEGURIDAD.md`](SEGURIDAD.md).
- Opcional: proteger el sitio con **Cloudflare Access** (gratis) para que solo entre Howard.

## 8. Rendimiento y accesibilidad
- Imágenes con `astro:assets` (AVIF/WebP, tamaños por pantalla) y carga diferida.
- Interactivos con `client:visible`; Three.js solo en las páginas que lo usan.
- Animaciones solo con `transform` y `opacity`; `prefers-reduced-motion` las apaga.
- Presupuesto: menos de 150 KB de JS en una lección sin 3D.

## 9. Decisiones
| # | Decisión | Estado |
|---|---|---|
| D-01 | Astro + MDX + islas React, hospedado en Cloudflare Pages | tomada |
| D-02 | Datos personales en IndexedDB, sin servidor | tomada |
| D-03 | Resúmenes con Gemini (nivel gratuito) y recorte del feed como respaldo | tomada |
| D-04 | Sincronizar notas entre dispositivos (Supabase gratis o un repo privado) | abierta |
| D-05 | Proteger el sitio con Cloudflare Access | abierta, pregunta a Howard |
