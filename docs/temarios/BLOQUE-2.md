# Bloque 2 · Temarios propuestos

- **Estado:** propuesto (no son los temarios oficiales; se ajustan cuando Howard suba los de la escuela).
- Cada materia dice qué **bases** conviene tener antes y de qué materia del bloque actual vienen. Las bases se estudian en la ruta (`docs/RUTA.md`).
- Global Trainee 2 (A2) es inglés y no lleva temario técnico aquí.

## FA06 · Testing
**Bases antes:** FP25 unidad 6 (pruebas), JavaScript de FP26, Git.

| # | Unidad | Temas |
|---|---|---|
| 1 | Fundamentos | Error, defecto y falla; los 7 principios del testing (ISTQB); costo de un defecto tardío |
| 2 | Diseño de casos | Particiones de equivalencia, valores límite, tablas de decisión, transición de estados |
| 3 | Caja blanca | Cobertura de sentencias y ramas, complejidad ciclomática |
| 4 | Pruebas unitarias | Vitest o Jest, dobles de prueba (*mocks*, *stubs*), TDD |
| 5 | Integración y extremo a extremo | Playwright, pruebas de API, datos de prueba |
| 6 | Pruebas no funcionales | Rendimiento y carga, accesibilidad, seguridad básica |
| 7 | Gestión de pruebas | Plan de pruebas, reporte de defectos, automatización en CI |

**Proyecto:** suite de pruebas completa para un proyecto propio, corriendo en GitHub Actions.

## FP28 · Seguridad informática e ingeniería social
**Bases antes:** HTTP de FP26, redes básicas, terminal de Linux.

| # | Unidad | Temas |
|---|---|---|
| 1 | Conceptos | Tríada CIA, amenaza, vulnerabilidad, riesgo, superficie de ataque |
| 2 | Ingeniería social | Phishing, pretexting, vishing, sesgos que se explotan, concientización |
| 3 | Autenticación | Contraseñas y su almacenamiento (hash con sal), MFA, gestores de contraseñas |
| 4 | Seguridad web | OWASP Top 10: inyección, XSS, control de acceso, configuración insegura |
| 5 | Redes | Firewalls, segmentación, VPN, ataques comunes (MITM, DoS) |
| 6 | Malware y respuesta | Tipos de malware, ransomware, respuesta a incidentes, respaldos |
| 7 | Gestión | Políticas, análisis de riesgo, ISO/IEC 27001 en términos generales |

**Proyecto:** campaña simulada de concientización contra phishing (sin víctimas reales) y auditoría OWASP de una app propia en local.

## FP29 · Administración de proyectos de software (requiere FP25)
**Bases antes:** todo FP25, sobre todo requisitos y metodologías ágiles.

| # | Unidad | Temas |
|---|---|---|
| 1 | El proyecto | Ciclo de vida, acta de constitución, interesados |
| 2 | Alcance | EDT (WBS), historias y *backlog*, control de cambios |
| 3 | Tiempo y costo | Estimación (puntos, analogía, PERT), ruta crítica, presupuesto |
| 4 | Ágil a escala | Scrum, Kanban, métricas de flujo, *burndown* |
| 5 | Riesgos y calidad | Matriz de riesgos, plan de calidad |
| 6 | Equipo y comunicación | Roles, reuniones, herramientas (GitHub Projects, Jira) |
| 7 | Cierre | Entrega, lecciones aprendidas, cobro y contratos con clientes |

**Proyecto:** plan completo de un proyecto real para un cliente, con cotización.

## FP30 · Sistemas operativos
**Bases antes:** FP27 unidades 5, 7 y 8 (CPU, memoria virtual, E/S); terminal de Linux; C básico.

| # | Unidad | Temas |
|---|---|---|
| 1 | Qué hace un SO | Núcleo, modo usuario y núcleo, llamadas al sistema |
| 2 | Procesos e hilos | Estados, cambio de contexto, `fork`/`exec` |
| 3 | Planificación | FCFS, SJF, Round Robin, prioridades |
| 4 | Concurrencia | Condiciones de carrera, mutex, semáforos, interbloqueos |
| 5 | Memoria | Paginación, segmentación, memoria virtual, reemplazo de páginas |
| 6 | Archivos y almacenamiento | Sistemas de archivos, permisos, discos |
| 7 | Seguridad del SO | Usuarios y permisos, privilegios, aislamiento, contenedores |

**Proyecto:** un intérprete de comandos (*shell*) mínimo en C o un simulador de planificación.

## FP31 · Frameworks de programación web (requiere FP26)
**Bases antes:** todo FP26, sobre todo JavaScript, módulos y `fetch`; Git.

| # | Unidad | Temas |
|---|---|---|
| 1 | Por qué un framework | Componentes, estado, renderizado del lado del cliente y del servidor |
| 2 | React | JSX, props, estado, efectos, listas y formularios |
| 3 | Enrutamiento y datos | Rutas, carga de datos, manejo de errores |
| 4 | Frameworks completos | Next.js o Astro: páginas, islas, generación estática |
| 5 | Estilos y diseño | Tailwind, sistemas de diseño, accesibilidad |
| 6 | Calidad | Pruebas de componentes, TypeScript, rendimiento |
| 7 | Despliegue | Variables de entorno, CI/CD, hosting gratuito |

**Proyecto:** una aplicación completa con React (puede ser una sección nueva de PlataformaParaMi).

## FP32 · Modelado y simulación de bases de datos (requiere FP26)
**Bases antes:** lógica y conjuntos (matemáticas discretas), FO19 unidad 4 (SQL básico).

| # | Unidad | Temas |
|---|---|---|
| 1 | Conceptos | Datos, SGBD, modelo relacional, llaves |
| 2 | Modelo entidad-relación | Entidades, relaciones, cardinalidad, del diagrama a tablas |
| 3 | Normalización | 1FN, 2FN, 3FN y BCNF, cuándo desnormalizar |
| 4 | SQL | DDL, DML, `JOIN`, subconsultas, agregación, vistas |
| 5 | Integridad y transacciones | Restricciones, ACID, niveles de aislamiento |
| 6 | Rendimiento | Índices, planes de ejecución |
| 7 | Más allá de lo relacional | NoSQL (documentos, clave-valor), cuándo usarlos |
| 8 | Simulación | Datos de prueba, carga simulada, respaldo y recuperación |

**Proyecto:** base de datos de un negocio real (inventario o ventas) con su modelo, consultas y respaldo.
