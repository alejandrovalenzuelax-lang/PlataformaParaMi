# Mapa de la carrera

- **Estado:** propuesto. Los bloques siguen el orden de la lista de materias que pasó Howard el 2026-11-28; si la escuela agrupa los periodos de otra forma, se ajusta aquí.
- **Seriación** (columna "Requiere"): tomada de esa misma lista.

Sirve para dos cosas: saber qué materia abre a cuál y decidir qué adelantar en la **ruta** (`docs/RUTA.md`, tarea A-01) para llegar a cada materia con ventaja.

## Ya aprobadas
| Clave | Materia | Periodo | Calificación |
|---|---|---|---|
| 06 | Global Entrepreneur | ENE26 | 9.00 |
| 07 | Oxford Certification Course | MAY26 | 9.00 |

## Bloque actual (temarios propuestos en esta carpeta)
| Clave | Materia | Requiere | Abre a | Temario |
|---|---|---|---|---|
| FA05 | Prototipado | — | FA06, FA07, FP35 | [FA05](FA05.md) |
| FO18 | Ética profesional y valores | — | FP38, FO21, FI40 | [FO18](FO18.md) |
| FO19 | Analítica e inteligencia de negocios | — | FO20, FA08, FI44 | [FO19](FO19.md) |
| FP25 | Ingeniería de software | — | **FP29** | [FP25](FP25.md) |
| FP26 | Lenguajes de programación web | FO17 | **FP31**, **FP32** | [FP26](FP26.md) |
| FP27 | Arquitectura de computadoras | — | FP30, FP33, FI41 | [FP27](FP27.md) |

## Bloques siguientes
### Bloque 2 · [temarios](BLOQUE-2.md)
| Clave | Materia | Requiere | Qué adelantar en la ruta |
|---|---|---|---|
| A2 | Global Trainee 2 | — | — |
| FA06 | Testing | — | Fundamentos: pruebas unitarias y de extremo a extremo (las de este repo) |
| FP28 | Seguridad informática e ingeniería social | — | Seguridad: OWASP Top 10, phishing, contraseñas y MFA |
| FP29 | Administración de proyectos de software | FP25 | Fullstack: Git, PRs y tableros |
| FP30 | Sistemas operativos | — | Fundamentos: procesos, memoria virtual, terminal de Linux |
| FP31 | Frameworks de programación web | FP26 | Fullstack: un framework de componentes (React o Astro) |
| FP32 | Modelado y simulación de bases de datos | FP26 | Fullstack: modelo entidad-relación y SQL |

### Bloque 3 · [temarios](BLOQUE-3.md)
| Clave | Materia | Requiere | Qué adelantar en la ruta |
|---|---|---|---|
| B1 | Global Speaker 2 | — | — |
| FA07 | Lanzamiento de proyectos de innovación y emprendimiento | — | Proyecto puente: una app que se pueda lanzar |
| FI39 | Taller de proyecto social integrador (e-commerce e incidencia social) | — | Fullstack: pagos, autenticación y despliegue |
| FO20 | Big data para negocios | — | ML: Python con datos (pandas) |
| FP33 | Cloud computing | — | Fullstack: despliegue, contenedores y redes |
| FP34 | Estructura de datos y compiladores | FP32 | Fundamentos: estructuras de datos y algoritmos |
| FP35 | Desarrollo de aplicaciones móviles | — | Fullstack: web adaptable y PWA |

### Bloque 4 · [temarios](BLOQUE-4.md)
| Clave | Materia | Requiere | Qué adelantar en la ruta |
|---|---|---|---|
| C1 | Global Entrepreneur 2 | — | — |
| FA08 | Métricas aplicadas para la innovación y el emprendimiento | — | Lo de FO19 (KPIs y tableros) |
| FI40 | Ética hacking | — | Seguridad: redes, reconocimiento y CTFs en laboratorio |
| FI41 | Taller de proyecto orientado a centros de datos y redes | — | Fundamentos: redes (TCP/IP, subredes) |
| FO21 | Marco legal de la innovación | — | Lo de FO18 (propiedad intelectual) |
| FP36 | Criptografía | — | Seguridad: hash, cifrado simétrico y asimétrico, TLS |
| FP37 | Lenguajes de programación orientados al backend | — | Fullstack: APIs, autenticación y bases de datos |

### Bloque 5 · [temarios](BLOQUE-5.md)
| Clave | Materia | Requiere | Qué adelantar en la ruta |
|---|---|---|---|
| B2+ | Global Citizen 2 | — | — |
| C1+ | Oxford Certification Course 2 | — | — |
| FA09 | Comercialización | — | — |
| FI42 | Blockchain y bases de datos descentralizadas | — | Lo de FP36 (hash y firmas) |
| FI43 | Técnicas sistemáticas de hackeo | — | Seguridad: explotación web y de memoria (se apoya en FP27) |
| FI44 | Inteligencia artificial y machine learning | — | ML: modelos clásicos y redes neuronales |
| FI45 | Taller de proyecto orientado a la industria y seguridad informática | — | Proyecto puente: fullstack + seguridad |
| FP38 | Derecho informático y regulación ética en el manejo de la información | — | Lo de FO18 (datos personales) |

## Bases que complementar desde ahora
Lo que piden varias materias y no tiene materia propia (o llega tarde). Es lo que la ruta (`docs/RUTA.md`) cubre primero, en este orden:

| # | Base | La piden | Cuándo |
|---|---|---|---|
| 1 | **Terminal de Linux y Git** | FP25, FP29, FP30, FP33, FI40, FI43 | Ya, en paralelo con el bloque actual |
| 2 | **Matemáticas discretas** (lógica, conjuntos, aritmética modular, grafos) | FP27, FP32, FP34, FP36, FI42 | Ya; FP27 la usa desde la unidad 2 |
| 3 | **Python** (con NumPy y pandas después) | FO19, FO20, FP36, FI40, FI43, FI44 | Durante el bloque actual, para el proyecto de FO19 |
| 4 | **Redes** (modelo OSI y TCP/IP, subredes, DNS) | FP26, FP28, FP33, FI40, FI41 | Antes del bloque 2 |
| 5 | **SQL** | FO19, FP32, FP37, FO20 | Antes del bloque 2 |
| 6 | **Estructuras de datos y algoritmos** | FP34, entrevistas de trabajo | Bloque 2 |
| 7 | **C básico** (punteros y memoria) | FP27, FP30, FI43 | Bloque 2, antes de FP30 |
| 8 | **Álgebra lineal, cálculo y probabilidad** | FI44, FO20 | Bloques 2 a 4, sin prisa, para llegar a FI44 con ventaja |
| 9 | **Inglés técnico** | Todas: la documentación y los cursos están en inglés | Continuo (ya llevas los cursos de Oxford) |

## Lo que se ve en el mapa
- La carrera se inclina a **seguridad** (FP28, FP36, FI40, FI43, FI45) y a **fullstack** (FP26 → FP31, FP32, FP37, FP33, FP35). ML llega tarde (FI44, en el bloque 5): la ruta lo adelanta desde ahora con FO19 como puente.
- **FP26 es la materia más crítica del bloque actual**: abre FP31 y FP32, y FP32 abre FP34.
- **FP27 pesa en seguridad:** la explotación de memoria de FI43 parte de la pila y los registros que se ven aquí.

## Orden de estudio sugerido y horas estimadas

Las horas se suman directamente del campo `duracion_min` de las lecciones vigentes en el repositorio (incluyendo lectura, ejemplos resueltos, ejercicios y prácticas guiadas). El orden sugerido respeta la seriación y adelanta las bases de la ruta antes de cada bloque:

1. **Ruta base en paralelo con el Bloque 1:** Fundamentos (`14` lecciones · **13.3 h**) → Seguridad (`8` lecciones · **4.9 h**) → Fullstack (`13` lecciones · **12.1 h**) → ML (`13` lecciones · **12.3 h**). *Subtotal ruta: **42.6 h**.*
2. **Bloque 1 (actual):**
   - `FP26` Lenguajes de programación web (`9` lecciones · **8.1 h**) — *prioritaria, abre FP31 y FP32*
   - `FP27` Arquitectura de computadoras (`9` lecciones · **8.7 h**)
   - `FP25` Ingeniería de software (`9` lecciones · **8.4 h**) — *abre FP29*
   - `FO19` Analítica e inteligencia de negocios (`8` lecciones · **7.5 h**)
   - `FA05` Prototipado (`8` lecciones · **7.4 h**)
   - `FO18` Ética profesional y valores (`8` lecciones · **7.5 h**)
   - *Subtotal Bloque 1: **47.6 h**.*
3. **Bloque 2:**
   - `FP30` Sistemas operativos (`7` lecciones · **6.7 h**)
   - `FP31` Frameworks de programación web (`7` lecciones · **6.6 h**)
   - `FP32` Modelado y simulación de bases de datos (`8` lecciones · **7.7 h**) — *abre FP34*
   - `FP28` Seguridad informática e ingeniería social (`7` lecciones · **6.5 h**)
   - `FP29` Administración de proyectos de software (`7` lecciones · **6.5 h**)
   - `FA06` Testing (`7` lecciones · **6.7 h**)
   - *Subtotal Bloque 2: **40.7 h**.*
4. **Bloque 3:**
   - `FP33` Cloud computing (`6` lecciones · **5.3 h**)
   - `FP34` Estructura de datos y compiladores (`7` lecciones · **6.4 h**)
   - `FP35` Desarrollo de aplicaciones móviles (`6` lecciones · **5.2 h**)
   - `FA07` Lanzamiento de proyectos (`6` lecciones · **5.2 h**)
   - `FI39` E-commerce e incidencia social (`5` lecciones · **4.3 h**)
   - `FO20` Big data para negocios (`6` lecciones · **5.3 h**)
   - *Subtotal Bloque 3: **31.7 h**.*
5. **Bloque 4:**
   - `FP36` Criptografía (`6` lecciones · **4.9 h**)
   - `FP37` Backend (`6` lecciones · **5.3 h**)
   - `FI41` Centros de datos y redes (`5` lecciones · **4.4 h**)
   - `FI40` Ética hacking (`6` lecciones · **5.6 h**)
   - `FO21` Marco legal de la innovación (`5` lecciones · **4.3 h**)
   - `FA08` Métricas aplicadas (`5` lecciones · **4.7 h**)
   - *Subtotal Bloque 4: **29.2 h**.*
6. **Bloque 5 (borradores base, pendientes de profundización posterior):**
   - `FA09` Comercialización (`5` lecciones · **1.5 h**), `FI42` Blockchain (`6` lecciones · **1.9 h**), `FI43` Técnicas de hackeo defensivo (`6` lecciones · **1.9 h**), `FI44` IA y ML (`7` lecciones · **2.3 h**), `FI45` Taller industria y seguridad (`5` lecciones · **1.6 h**), `FP38` Derecho informático (`6` lecciones · **1.8 h**). *Subtotal Bloque 5: **11.0 h**.*
