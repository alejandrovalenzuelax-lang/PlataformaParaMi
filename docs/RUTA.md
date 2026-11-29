# Ruta profesional · bases fuertes

La ruta complementa la carrera: cubre lo que piden varias materias y no tiene materia propia, o llega tarde (ver "Bases que complementar desde ahora" en `docs/temarios/MAPA.md`). Son cuatro caminos que se cruzan: **fundamentos**, **fullstack**, **machine learning** y **ciberseguridad**, y unos proyectos puente que los juntan.

- **Ritmo:** de 5 a 7 horas por semana durante el periodo escolar y más en vacaciones. Cada lección dura de 20 a 40 minutos; cada etapa cierra con un proyecto chico.
- **Orden:** las etapas avanzan juntas (columna "Etapa"). No hace falta terminar un camino para empezar otro: la etapa 1 de los cuatro va en paralelo con el bloque actual de la carrera.
- **Lecciones:** cada fila es una lección de `src/content/ruta/<camino>/<nn>-<tema>.mdx` (según `docs/GUIA-LECCIONES.md`). La columna "Adelanta" dice a qué materia llegas con ventaja.
- **Recursos:** todos son gratuitos y se comprobaron el 2026-11-28. Lo que escribe una IA queda en `borrador` hasta que Howard lo revisa.

## Etapas

| Etapa | Cuándo | Meta |
|---|---|---|
| 1 | Bloque actual | Terminal, Git, matemáticas discretas, Python y web sólida. Primer ingreso: sitios para negocios |
| 2 | Antes y durante el bloque 2 | Redes, SQL, algoritmos, C; backend básico; OWASP; datos con pandas |
| 3 | Bloques 3 y 4 | Fullstack completo con despliegue; ML clásico; CTFs y criptografía |
| 4 | Bloques 4 y 5 | Redes neuronales y MLOps básico; pruebas de penetración; proyectos puente |

## 1. Fundamentos

| # | Lección | Etapa | Objetivo | Adelanta | Recurso |
|---|---|---|---|---|---|
| 01 | La terminal | 1 | Moverte, buscar y editar archivos sin el ratón; tuberías y permisos | FP30, FI40 | [The Missing Semester](https://missing.csail.mit.edu/), [Bandit](https://overthewire.org/wargames/bandit/) |
| 02 | Git de verdad | 1 | Ramas, *merge*, *rebase*, PRs y resolver conflictos | FP25, FP29 | [Learn Git Branching](https://learngitbranching.js.org/?locale=es_AR) |
| 03 | Lógica y demostraciones | 1 | Proposiciones, cuantificadores, inducción | FP27, FP34 | [Mathematics for Computer Science (MIT OCW)](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) |
| 04 | Conjuntos, relaciones y grafos | 1 | Modelar problemas con conjuntos y grafos | FP32, FP34 | MIT OCW 6.042 |
| 05 | Aritmética modular | 1 | Divisibilidad, primos, módulo; base de la criptografía | FP36, FI42 | MIT OCW 6.042 |
| 06 | Python desde cero | 1 | Tipos, funciones, colecciones, archivos, módulos | FO19, FI44 | [Tutorial oficial de Python (en español)](https://docs.python.org/es/3/tutorial/) |
| 07 | Pensar como programador | 1 | Resolver problemas, depurar, pruebas simples | Todas | [CS50x](https://cs50.harvard.edu/x/) |
| 08 | Redes: del cable a HTTP | 2 | Modelo TCP/IP, IP y subredes, DNS, TCP frente a UDP | FP28, FI41 | [Cisco Networking Academy](https://www.netacad.com/) |
| 09 | Redes en la práctica | 2 | `ping`, `traceroute`, `dig`, `curl`, capturas con Wireshark | FI40, FI41 | [Guía de Beej](https://beej.us/guide/bgnet/) |
| 10 | C y la memoria | 2 | Punteros, pila y montículo, arreglos, `malloc` | FP30, FI43 | CS50x (semanas 1 a 5) |
| 11 | Complejidad | 2 | Notación O grande; medir antes de optimizar | FP34 | [Open Data Structures](https://opendatastructures.org/) |
| 12 | Estructuras de datos | 2 | Listas, pilas, colas, hash, árboles, montículos | FP34 | Open Data Structures |
| 13 | Algoritmos clásicos | 3 | Ordenamiento, búsqueda binaria, recorridos de grafos, programación dinámica | FP34, entrevistas | [NeetCode Roadmap](https://neetcode.io/roadmap) |
| 14 | Sistemas operativos por dentro | 3 | Procesos, hilos, memoria virtual, sistema de archivos | FP30 | The Missing Semester |

**Proyecto de etapa 1:** tus *dotfiles* y scripts de terminal en GitHub. **Etapa 2:** un programa en C que lea y procese un archivo grande sin fugas de memoria.

## 2. Fullstack

| # | Lección | Etapa | Objetivo | Adelanta | Recurso |
|---|---|---|---|---|---|
| 01 | HTML, CSS y accesibilidad | 1 | Páginas semánticas y adaptables | FP26 | [MDN](https://developer.mozilla.org/es/docs/Learn_web_development) |
| 02 | JavaScript moderno | 1 | Módulos, asincronía, `fetch`, DOM | FP26 | MDN, [freeCodeCamp](https://www.freecodecamp.org/espanol/) |
| 03 | TypeScript | 1 | Tipos, interfaces, genéricos; tipos estrictos | FP31 | [Full Stack Open](https://fullstackopen.com/es/) (parte 9) |
| 04 | Primer cliente | 1 | Sitio para un negocio local, publicado gratis | FP26, FA07 | — |
| 05 | React | 2 | Componentes, estado, efectos, formularios | FP31 | Full Stack Open (partes 1 y 2) |
| 06 | SQL | 2 | Consultas, `JOIN`, agregación, índices | FP32 | [SQLBolt](https://sqlbolt.com/), [tutorial de PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html) |
| 07 | Modelado de datos | 2 | Del problema al modelo entidad-relación y a tablas | FP32 | Tutorial de PostgreSQL |
| 08 | Backend con Node.js | 2 | API REST, validación, errores | FP37 | Full Stack Open (partes 3 y 4) |
| 09 | Autenticación | 3 | Contraseñas con hash, sesiones y tokens, roles | FP37, FP28 | Full Stack Open (parte 4) |
| 10 | Pruebas | 3 | Unitarias, de API y de extremo a extremo | FA06 | Full Stack Open (parte 5) |
| 11 | Despliegue y CI/CD | 3 | Contenedores, variables de entorno, GitHub Actions | FP33 | Full Stack Open (parte 11) |
| 12 | Un framework completo | 3 | Rutas, datos y renderizado del lado del servidor (Astro o Next.js) | FP31 | [The Odin Project](https://www.theodinproject.com/) |
| 13 | Móvil con web | 4 | PWA y fundamentos de React Native | FP35 | Full Stack Open (parte 10) |

**Proyecto de etapa 1:** el sitio de un cliente real (cobrado o como portafolio). **Etapa 3:** una app fullstack con autenticación, base de datos, pruebas y despliegue.

## 3. Machine Learning

| # | Lección | Etapa | Objetivo | Adelanta | Recurso |
|---|---|---|---|---|---|
| 01 | Datos con pandas | 2 | Cargar, limpiar, agrupar y graficar | FO19, FO20 | [Kaggle Learn](https://www.kaggle.com/learn) (Pandas) |
| 02 | Estadística y probabilidad | 2 | Distribuciones, media y varianza, probabilidad condicional | FO19, FI44 | [Khan Academy](https://es.khanacademy.org/math/statistics-probability) |
| 03 | Álgebra lineal | 2 | Vectores, matrices, producto punto, intuición geométrica | FI44 | [3Blue1Brown](https://www.3blue1brown.com/topics/linear-algebra) |
| 04 | Qué es aprender | 3 | Supervisado y no supervisado; entrenamiento, validación y prueba | FI44 | [Curso intensivo de ML de Google](https://developers.google.com/machine-learning/crash-course) |
| 05 | Regresión lineal | 3 | Ajustar una recta, error cuadrático, descenso de gradiente | FI44 | Interactivo **regresión lineal** (G-06) |
| 06 | Clasificación | 3 | Regresión logística, k-vecinos, métricas (precisión, exhaustividad) | FI44 | Curso de Google |
| 07 | Árboles y ensambles | 3 | Árboles de decisión, bosques aleatorios, sobreajuste | FI44 | Interactivo **árbol de decisión** (G-06) |
| 08 | scikit-learn | 3 | Flujo completo: datos, modelo, evaluación | FI44 | [scikit-learn](https://scikit-learn.org/stable/getting_started.html) |
| 09 | Cálculo para ML | 3 | Derivadas, regla de la cadena, gradiente | FI44 | 3Blue1Brown |
| 10 | Redes neuronales | 4 | Perceptrón, capas, retropropagación | FI44 | Interactivo **perceptrón** (G-06), [fast.ai](https://course.fast.ai/) |
| 11 | Aprendizaje profundo práctico | 4 | Visión y texto con modelos preentrenados | FI44 | fast.ai |
| 12 | Servir un modelo | 4 | Guardar, versionar y exponer un modelo en una API | FI44, FP37 | — |
| 13 | ML responsable | 4 | Sesgo, explicabilidad, ataques a modelos | FO18, FI44 | Curso de Google (módulo de equidad) |

**Proyecto de etapa 2:** análisis de datos abiertos del INEGI (sirve para FO19). **Etapa 3:** un modelo clásico con su evaluación honesta.

## 4. Ciberseguridad

| # | Lección | Etapa | Objetivo | Adelanta | Recurso |
|---|---|---|---|---|---|
| 01 | Mentalidad y ética | 1 | Tríada CIA, modelado de amenazas, permiso y legalidad | FO18, FP28 | — |
| 02 | Higiene personal | 1 | Gestor de contraseñas, MFA, phishing, respaldos | FP28 | — |
| 03 | Linux para seguridad | 1 | Usuarios, permisos, procesos, registros | FP28, FI40 | [Bandit](https://overthewire.org/wargames/bandit/) |
| 04 | OWASP Top 10 | 2 | Las 10 categorías con ejemplos que se prueban en local | FP28 | [OWASP Top 10](https://owasp.org/Top10/), [Juice Shop](https://owasp.org/www-project-juice-shop/) |
| 05 | Inyección y XSS | 2 | Explotarlas en laboratorio y corregirlas en código | FP28, FP37 | [Web Security Academy](https://portswigger.net/web-security) |
| 06 | Autenticación y control de acceso | 2 | Fallas de sesión, IDOR, escalamiento | FP28, FP37 | Web Security Academy |
| 07 | Desarrollo seguro | 3 | Validación, secretos, dependencias, CSP (como en esta plataforma) | FP37, FI45 | OWASP Top 10 |
| 08 | Criptografía aplicada | 3 | Hash, cifrado simétrico y asimétrico, TLS; no inventar criptografía | FP36 | [Crypto 101](https://www.crypto101.io/), [Cryptopals](https://cryptopals.com/) |
| 09 | Redes ofensivas y defensivas | 3 | Escaneo, servicios, firewall, detección | FI40, FI41 | [TryHackMe](https://tryhackme.com/) (salas gratuitas) |
| 10 | CTFs | 3 | Resolver retos de web, cripto, forense y binarios | FI40, FI43 | [picoCTF](https://picoctf.org/) |
| 11 | Explotación de memoria | 4 | Desbordamiento de búfer y sus protecciones | FI43 | picoCTF (binarios), lección 10 de fundamentos |
| 12 | Prueba de penetración completa | 4 | Metodología, evidencia e informe | FI40, FI45 | Juice Shop |

**Proyecto de etapa 2:** auditoría OWASP de tu propia app en local, con su informe. **Etapa 3:** 20 retos de picoCTF documentados en un blog o repo.

## Proyectos puente

| Proyecto | Une | Etapa | Idea |
|---|---|---|---|
| Sitios para negocios | Fullstack | 1 | Sitios estáticos rápidos y accesibles para negocios locales: primer ingreso y portafolio |
| Tablero de datos abiertos | ML + Fullstack | 2 | Datos del INEGI limpiados en Python y mostrados en un tablero web (FO19) |
| App con modelo | Fullstack + ML | 3 | Una app web que use un modelo propio servido por una API (por ejemplo, clasificar gastos) |
| App endurecida | Fullstack + Seguridad | 3 | La app de etapa 3 con su modelado de amenazas, CSP, pruebas de seguridad y su informe |
| Detector de phishing | ML + Seguridad | 4 | Un clasificador de correos o URLs sospechosas con su evaluación y sus límites |

## Siguientes pasos
- A-04: primeras lecciones de ciberseguridad (01 a 06), con ejemplos que se prueban en local.
- Las lecciones de fundamentos 01 a 07 y fullstack 01 a 04 (etapa 1) son las siguientes por escribir.
