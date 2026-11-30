# Equipo y forma de trabajo

Cuatro IAs y una persona trabajan en este repo al mismo tiempo. Este archivo dice quién hace qué y cómo se pasan el trabajo sin pisarse.

## Quién es quién

| Quién | Rol | Rama | Toma tareas marcadas |
|---|---|---|---|
| **Howard** | Dueño y único usuario. Decide, revisa el contenido, hace el merge final | — | `howard` |
| **Claude** (Claude Code) | Arquitecto. Escribe la ruta y lo delicado (seguridad), revisa los PRs de los demás | `claude/…` | `claude` |
| **Codex** | Programador principal. Construye la plataforma: componentes, notas, repaso, noticias; hace la mayor parte del código | `codex/…` | `codex` |
| **Gemini** (Antigravity) | Diseño, interactivos, animaciones, 3D y contenido visual de las lecciones. Tiene las skills de diseño, GSAP y Three.js | `gemini/…` | `gemini` |
| **Copilot** | Tareas chicas desde un Issue (coding agent) y primera revisión de cada PR | `copilot/…` | `copilot` |

Si a una IA se le acaban los tokens, otra puede tomar su tarea: todo el contexto está en el repo, no en la conversación.

El prompt con el que cada IA trabaja sola (revisa lo suyo, espera la CI y sigue) está en [`PROMPTS.md`](PROMPTS.md).

## La cola de trabajo

Las tareas viven en [`docs/TAREAS.md`](TAREAS.md). Cada una dice responsable, de qué depende y cómo se sabe que está terminada.

**Al empezar una sesión:**
1. Lee `AGENTS.md`, `docs/CONVENCIONES.md` y esta página.
2. Abre `docs/TAREAS.md` y toma la **primera tarea `pendiente` con tu nombre** cuyas dependencias estén hechas.
3. Cámbiala a `en curso (tu-nombre)` en el mismo PR donde la trabajas.

**Trabajo largo:** cuando termines una tarea, abre su PR y **sigue con la siguiente tarea tuya sin esperar**, en una rama nueva salida de `main`. No te detengas a preguntar salvo que la tarea diga "pregunta a Howard" o falte una decisión. Si te bloqueas, anótalo en la tarea (`bloqueada: motivo`) y pasa a la siguiente.

## El ciclo de cada tarea

1. Rama nueva desde `main`: `<tu-nombre>/<id>-<nombre-corto>` (ej. `codex/P-03-anotaciones`).
2. Si la tarea es de contenido, sigue `docs/GUIA-LECCIONES.md`.
3. Código + pruebas. `npm run check` en verde antes de abrir el PR.
4. PR con: qué cambia, cómo se probó y qué falta. **Toda rama terminada lleva PR.**
5. **Espera a que la CI termine** antes de seguir. Consulta los checks del último commit de tu rama por la API de GitHub (`GET /repos/{dueño}/{repo}/commits/{sha}/check-runs`) o con `gh pr checks <número> --watch`:
   - **Roja:** lee el registro del job que falló, arréglalo **en la misma rama** y vuelve a esperar. No abras otro PR.
   - **Verde:** marca la tarea como `en revisión` y sigue con tu siguiente tarea **sin esperar** la revisión.
   - Un check `skipped` (por ejemplo CodeQL en un repo privado) no cuenta como rojo.
6. Revisión cruzada: quien escribió no revisa. Claude revisa lo de Codex, Gemini y Copilot; Codex revisa lo de Claude. Los comentarios de la revisión se atienden en la misma rama.
7. Howard hace el merge con la CI en verde y la revisión aprobada. Al integrar, la tarea pasa a `hecha` y se actualiza el **Estado** del `README.md` si cambió algo visible.

**Nadie hace push directo a `main`**, ni siquiera para cambiar una línea de `docs/TAREAS.md`: también va en un PR (puede ser el mismo de la tarea). `main` solo cambia por merges que hace Howard.

**Única excepción: el bot de noticias.** El workflow `.github/workflows/noticias.yml` hace commit directo a `main` (decisión de Howard del 2026-11-28), porque las noticias deben actualizarse solas varias veces al día y un PR creado por el bot no dispara la CI. Condiciones:
- El commit solo puede tocar `src/content/noticias/**`; si toca cualquier otro archivo, el workflow falla antes del push.
- El contenido pasa por el esquema Zod del recolector y se muestra como texto plano.
- Cuando se proteja `main`, `github-actions` tiene permiso de salto solo para este workflow.

## Lo que ninguna IA hace sin preguntar

- Merge a `main`, push directo a `main` o cambiar la configuración de Cloudflare o de GitHub.
- Crear cuentas, pagar servicios o agregar uno que cueste dinero.
- Tocar secretos o `.env` reales.
- Marcar una lección como `revisada` (solo Howard).

## Commits

Mensaje en español, una línea que diga qué cambia. **Sin líneas de coautoría** (`Co-Authored-By`) ni menciones a la IA que lo escribió.

## No pisarse
Cada tarea toca su propia carpeta (un interactivo, una materia, un módulo de `src/lib`). Si necesitas cambiar algo compartido (tokens, el esquema de contenido, el diseño base), hazlo en un PR pequeño aparte y avísalo en la tarea.

En `docs/TAREAS.md` cambia **solo la línea de estado de tu tarea**: así los PRs en paralelo no chocan.
