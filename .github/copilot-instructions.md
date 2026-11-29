PlataformaParaMi: sitio estático en Astro + MDX con islas React, Tailwind, GSAP y Three.js. Personal y de costo $0.

Sigue `docs/CONVENCIONES.md`. Lo esencial:
- Interfaz, contenido y commits en español de México.
- Lógica pura en `src/lib/` con prueba; valores de diseño solo en `src/estilos/tokens.css`.
- Texto externo (feeds, notas) siempre como texto plano; ningún secreto en el cliente.
- Sin atributos `style` en el marcado ni `style={{…}}` en React: la CSP los bloquea.
- Nada inventado: cada enlace, video y dato se comprueba y lleva fuente.

Antes de una tarea lee `docs/EQUIPO.md` y `docs/TAREAS.md`. Trabaja en ramas `copilot/<id>-<nombre>`.
Después de abrir el PR espera la CI: si sale roja, arréglala en la misma rama. Nunca push directo a `main` ni merge. Commits sin `Co-Authored-By`.
