# Revisión de seguridad (A-03)

Revisión del 2026-12-05 contra [`ARQUITECTURA.md`](ARQUITECTURA.md) §7 y la sección de seguridad de [`CONVENCIONES.md`](CONVENCIONES.md). Cubre la CSP, el editor web, el recolector de noticias, los datos locales, los workflows y las dependencias.

Severidades: **alta** (se puede explotar hoy con daño real), **media** (un paso de distancia o daño acotado), **baja** (endurecimiento), **informativa** (riesgo aceptado o solo un aviso).

No hubo hallazgos de severidad alta.

## Hallazgos

| # | Severidad | Dónde | Estado |
|---|---|---|---|
| S-01 | media | `.github/workflows/noticias.yml` | arreglado (A-03 y A-06) |
| S-02 | baja | todos los workflows | arreglado |
| S-03 | baja | `.github/workflows/codeql.yml` | arreglado |
| S-04 | baja | `public/_headers` (vista previa) | arreglado |
| S-05 | informativa | `public/vista-previa.html` en Firefox y Safari | comprobado, sin cambio |
| S-06 | baja | `package-lock.json` (`minimatch`, solo desarrollo) | arreglado |
| S-07 | informativa | `src/lib/noticias.ts` (`canonizarUrl`) | aceptado |
| S-08 | informativa | `scripts/noticias/resumen.ts` (prompt a Gemini) | aceptado |
| S-09 | informativa | editor web (bucles infinitos) | aceptado |
| S-10 | informativa | `public/_headers` (HSTS, COOP) | pendiente de dominio propio |
| S-11 | informativa | `ci.yml` (Lighthouse con `npm exec`) | aceptado |

### S-01 · El token de escritura convive con código de terceros en `noticias.yml`
- **Severidad:** media.
- **Dónde:** `.github/workflows/noticias.yml`.
- **Qué pasa:** el único job tenía `contents: write` en todo el workflow, hace checkout con las credenciales guardadas en `.git/config` (hacen falta para el push) y en ese mismo job corre `npm ci` con los scripts de instalación y después el recolector, que procesa texto de feeds con librerías de terceros. Una dependencia comprometida podría leer el token (escritura directa en `main`) y la llave de Gemini.
- **Cómo se comprobó:** lectura del workflow; el permiso estaba en la raíz del archivo y `actions/checkout` guarda las credenciales por omisión.
- **Arreglo hecho:** permisos en `{}` a nivel workflow y `contents: write` solo en el job; `npm ci --ignore-scripts` (el recolector no necesita scripts de instalación: corre TypeScript nativo de Node con `@rowanmanning/feed-parser`, `html-to-text` y Zod, igual que `recursos.yml`); acciones fijadas por SHA (S-02).
- **Arreglo hecho en A-06:** dos jobs. `recolectar` tiene `contents: read`, `persist-credentials: false` y la llave de Gemini; corre `npm ci --ignore-scripts`, el recolector y la retención, y sube los `*.json` de `src/content/noticias/` como artefacto de un día. `publicar` tiene `contents: write` y no instala nada: baja el artefacto y corre `scripts/noticias/publicar.ts` (solo módulos de Node), que rechaza cualquier archivo que no sea un `AAAA-MM-DD.json` normal, de hasta 512 KiB, con JSON válido de forma `{ noticias: [...] }`, y deja la carpeta igual al artefacto sin tocar `.gitkeep`. Después sigue el commit con la misma revisión de rutas de antes. Ningún código de terceros corre junto al token.
- **Prueba:** `scripts/noticias/publicar.test.ts` (nombres, carpetas, enlaces simbólicos, tamaño, JSON y sincronización) y `scripts/seguridad/workflows.test.ts`, que falla si otro job de noticias pide escritura o si `publicar` usa `npm`, `npx` o secretos.
- **Falta:** lanzarlo una vez a mano con `workflow_dispatch` después de integrarlo, porque solo corre en `main`.

### S-02 · Acciones fijadas por etiqueta
- **Severidad:** baja.
- **Dónde:** `ci.yml`, `codeql.yml`, `noticias.yml`, `recursos.yml`.
- **Qué pasa:** `uses: actions/checkout@v6` y similares siguen una etiqueta que su dueño puede mover. La imagen de gitleaks también iba solo por etiqueta.
- **Cómo se comprobó:** `gh api repos/<dueño>/<acción>/tags` para la última versión de la misma versión mayor y `gh api repos/<dueño>/<acción>/commits/<etiqueta>` para su SHA; el digest de gitleaks salió del registro de Docker Hub.
- **Arreglo hecho:** cada `uses:` apunta al SHA con la versión en un comentario (`# v6.1.0`), que Dependabot sabe actualizar. Gitleaks queda como `v8.30.0@sha256:…`. No se cambió de versión mayor.
- **Prueba:** `scripts/seguridad/workflows.test.ts` falla si una acción no va por SHA, si un workflow no empieza con `permissions: {}` o si un checkout deja el token en `.git/config` (salvo el job `publicar` de noticias, que lo necesita para el push).

### S-03 · CodeQL sin `permissions: {}` en la raíz
- **Severidad:** baja (el job ya pedía solo lo que necesita).
- **Arreglo hecho:** `permissions: {}` en la raíz, igual que los demás workflows. Lo cubre la misma prueba.

### S-04 · La vista previa dependía de JavaScript para quedar aislada
- **Severidad:** baja.
- **Dónde:** `public/_headers`, reglas de `/vista-previa.html` y `/vista-previa`.
- **Qué pasa:** el aislamiento venía del atributo `sandbox` del `iframe`. Si alguien abre `/vista-previa.html` directo o la incrusta otra página del mismo sitio sin `sandbox`, el documento tendría el origen del sitio. `vista-previa.js` ya se negaba a escuchar mensajes si `window.origin !== 'null'`, pero era la única barrera.
- **Arreglo hecho:** `sandbox allow-scripts` dentro de la CSP de esas dos reglas. El navegador le da origen opaco al documento aunque se abra solo, sin formularios, ventanas emergentes ni navegación de la página de arriba.
- **Prueba:** `pruebas/e2e/editor-web.spec.ts` abre `/vista-previa.html` fuera del `iframe` con esa CSP y comprueba que `window.origin` es `'null'`. Se corrió también en Firefox y WebKit (ver S-05).

### S-05 · `'self'` en un documento de origen opaco (Firefox y Safari)
- **Severidad:** informativa.
- **Duda:** la CSP de la vista previa permite `script-src 'self'` para cargar `/vista-previa.js`, pero el documento tiene origen opaco; algunos navegadores han interpretado `'self'` contra ese origen y bloquean el script.
- **Cómo se comprobó:** la prueba del editor (con la CSP de `_headers` inyectada) se corrió en Chromium, Firefox y WebKit de Playwright 1.65.1 (WebKit es el motor de Safari). En los tres el script carga, la vista previa pinta y ejecuta el código, y desde dentro del `iframe` fallan `window.parent.document` (`SecurityError`), `fetch('/')` (`TypeError` por la CSP) y `localStorage` (`SecurityError`). También con la directiva `sandbox` de S-04.
- **Resultado:** sin cambio. Si algún día falla en Safari real, el plan B es pasar el script de `vista-previa.js` a línea dentro de `vista-previa.html` y quitar `'self'`, porque ya se permite `'unsafe-inline'`.

### S-06 · `minimatch` con aviso de seguridad (solo desarrollo)
- **Severidad:** baja.
- **Cómo se comprobó:** `npm audit --omit=dev` da 0 vulnerabilidades. `npm audit` completo reportaba `minimatch` 11.0.9 ([GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w), baja), que llega por `workbox-build` → `glob` y solo corre al compilar.
- **Arreglo hecho:** `npm audit fix` subió `minimatch` a 11.0.10 en `package-lock.json`. `npm audit` queda en 0.

### S-07 · Los enlaces de noticias aceptan `http:`
- **Severidad:** informativa.
- **Dónde:** `canonizarUrl` en `src/lib/noticias.ts` y el esquema `noticia` en `src/lib/esquemas.ts`.
- **Por qué se acepta:** algunas fuentes todavía enlazan con `http:`. No hay ejecución posible: solo se aceptan `http:` y `https:` (sin usuario ni contraseña), la página vuelve a validar con `prepararEnlace` y los enlaces llevan `rel="noopener noreferrer"`. Los feeds de la lista blanca se descargan solo por `https:`.

### S-08 · Inyección de instrucciones en el resumen de Gemini
- **Severidad:** informativa.
- **Lo que ya está bien:** la instrucción va en `systemInstruction`; el texto del feed va aparte como un arreglo JSON marcado como dato no confiable; la respuesta debe cumplir un esquema JSON y Zod; solo se aceptan `id` que se enviaron; el resumen pasa por `textoPlano` y se recorta a 280 caracteres; la llave viaja en el encabezado `x-goog-api-key`, nunca en la URL ni en los mensajes de error.
- **Riesgo que queda:** un feed malicioso podría lograr que el modelo escriba un resumen engañoso. Nunca podrá meter HTML, enlaces activos ni código, y cada tarjeta lleva la fuente y el enlace original. Se acepta.

### S-09 · El código del editor puede congelar la pestaña
- **Severidad:** informativa.
- Un `while (true) {}` escrito en el editor puede trabar la pestaña, porque el `iframe` puede compartir proceso con la página. No expone datos; basta con recargar. Se acepta.

### S-10 · HSTS y COOP
- **Severidad:** informativa.
- `*.pages.dev` está bajo el dominio `.dev`, que ya está en la lista de precarga de HSTS de los navegadores. Si se usa un dominio propio, agregar `Strict-Transport-Security: max-age=31536000` en `public/_headers`. `Cross-Origin-Opener-Policy: same-origin` sería un endurecimiento extra; se deja para cuando exista el sitio en Cloudflare (H-02) y se pueda probar ahí.

### S-11 · Lighthouse se instala sin lockfile
- **Severidad:** informativa.
- `npm exec --package=@lhci/cli@0.16.1` fija la versión de Lighthouse CI, pero no la de sus dependencias. El job tiene solo `contents: read`, no guarda credenciales y no recibe secretos. Se acepta.

## Lo que se revisó y está bien

- **CSP general** (`astro.config.mjs` y `public/_headers`): sin `unsafe-inline` ni `unsafe-eval`; scripts y estilos por hash; `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`. Orígenes externos: solo `https://www.youtube-nocookie.com` en `frame-src`. `connect-src 'self'` lo usan Pagefind y el service worker. `pruebas/e2e/csp.spec.ts` pasa en las 78 páginas.
- **CSP de la vista previa:** `default-src 'none'`, sin `connect-src` (cae en `'none'`), `img-src data:`, `frame-ancestors 'self'`; existe la regla para `/vista-previa` porque Cloudflare Pages quita el `.html` de la URL.
- **Editor web:** `sandbox="allow-scripts"` sin `allow-same-origin`, `referrerPolicy="no-referrer"`; el padre solo responde a `'vista-previa-lista'` si `event.source` es su `iframe` y `event.origin` es `'null'`, una vez por documento; la vista previa solo acepta mensajes de `window.parent` con `html`, `css` y `js` de tipo texto; cada campo se recorta a 20 000 caracteres. Al cambiar el código se crea un `iframe` nuevo.
- **Recolector:** solo lee `fuentes.json`, validado con Zod (`https:`, sin usuario, contraseña ni `#`); `redirect: 'error'`; 12 s de tiempo límite que también corta la lectura del cuerpo; tope de 2 MiB por feed y 64 KiB para la respuesta de Gemini, revisando `content-length` y contando bytes; rechaza `DOCTYPE` y `ENTITY` (sin XXE ni expansión de entidades); el texto pasa por `html-to-text` sin imágenes, scripts ni estilos; el lote se valida con el esquema antes de escribirse.
- **Workflow de noticias:** solo hace commit de `src/content/noticias/` y falla si hay cambios fuera, también después de `git pull --rebase`.
- **Datos locales:** el respaldo se valida almacén por almacén con Zod y rechaza bases o almacenes desconocidos; las noticias guardadas usan el mismo esquema que el bot. Notas, noticias y resultados de búsqueda se pintan con `textContent`; los enlaces de notas solo se arman si la lección cumple `^(materias|ruta)/…$`; los de búsqueda solo si son del mismo origen. No hay `set:html`, `dangerouslySetInnerHTML` ni `innerHTML` con datos (el único `innerHTML = ''` limpia el contenedor 3D).
- **Secretos:** `GEMINI_API_KEY` solo entra como variable del paso que la usa; gitleaks revisa todo el historial en cada PR.
- **Dependencias:** `npm audit --omit=dev` en 0; Dependabot semanal para npm y GitHub Actions.

## Cómo repetir la revisión

```powershell
npm audit --omit=dev
npx.cmd vitest run scripts/seguridad
npx.cmd playwright test pruebas/e2e/editor-web.spec.ts pruebas/e2e/csp.spec.ts
```

Para Firefox y WebKit: `npx.cmd playwright install firefox webkit` y correr la prueba del editor con `--project` en una configuración con esos navegadores (la de Chromium usa una opción de lanzamiento propia).
