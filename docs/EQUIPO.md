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
4. PR con: qué cambia, cómo se probó y qué falta. Marca la tarea como `en revisión`.
5. Revisión cruzada: quien escribió no revisa. Claude revisa lo de Codex, Gemini y Copilot; Codex revisa lo de Claude.
6. Howard hace el merge con la CI en verde. Al integrar, la tarea pasa a `hecha` y se actualiza el **Estado** del `README.md` si cambió algo visible.

## Lo que ninguna IA hace sin preguntar

- Merge a `main` o cambiar la configuración de Cloudflare.
- Crear cuentas, pagar servicios o agregar uno que cueste dinero.
- Tocar secretos o `.env` reales.
- Marcar una lección como `revisada` (solo Howard).

## Commits

Mensaje en español, una línea que diga qué cambia. **Sin líneas de coautoría** (`Co-Authored-By`) ni menciones a la IA que lo escribió.

## No pisarse
Cada tarea toca su propia carpeta (un interactivo, una materia, un módulo de `src/lib`). Si necesitas cambiar algo compartido (tokens, el esquema de contenido, el diseño base), hazlo en un PR pequeño aparte y avísalo en la tarea.

En `docs/TAREAS.md` cambia **solo la línea de estado de tu tarea**: así los PRs en paralelo no chocan.
