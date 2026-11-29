# PlataformaParaMi · Visión y requisitos

## Qué es
Una plataforma web **personal** de Howard para dos cosas que usa todos los días:

1. **Estudiar:** sus materias de la universidad y una ruta propia para tener **bases fuertes** como desarrollador Fullstack, en Machine Learning y en ciberseguridad.
2. **Mantenerse al día:** noticias serias de IA, tecnología, ciberseguridad y cursos gratuitos, resumidas y con enlace a la fuente.

No se vende. Es una herramienta para que Howard estudie mejor y gaste menos tiempo buscando. **Costo de operación: $0.**

## Para quién
Howard: estudiante de ingeniería en México, con beca Santander, que estudia en la escuela, en el celular y en vacaciones. Lo abre en el celular y en la computadora.

## 1. Estudio: totalmente interactivo

Cada lección debe sentirse **viva**, no como un PDF:

- **Imágenes reales** (fotos de hardware, diagramas, capturas), con su crédito y licencia. Nada de imágenes genéricas de IA como sustituto de una foto real.
- **Animaciones** que explican: una instrucción recorriendo el CPU, una petición HTTP viajando del navegador al servidor, un árbol de decisión dividiendo datos.
- **Interactivos**: simuladores pequeños (compuertas lógicas, caché, ciclo de búsqueda y ejecución, cajas de CSS, consultas SQL, un perceptrón que se entrena en vivo), arrastrar y soltar, deslizadores.
- **Videos de apoyo** incrustados de cursos gratuitos reconocidos, con el minuto exacto que importa.
- **Anotaciones**: Howard subraya y escribe notas sobre cualquier párrafo. Las notas se guardan, se buscan y se exportan a Markdown.
- **Enlaces a recursos**: Coursera, Udemy, edX, freeCodeCamp, documentación oficial, libros gratuitos, Santander Open Academy. Cada uno dice si es gratis, si da certificado y cuánto dura.
- **Repaso**: preguntas de práctica al final de cada lección y tarjetas de repaso espaciado.
- **Progreso**: qué lecciones vio, cuáles domina y qué le toca repasar hoy.

### Materias del siguiente periodo
| Clave | Materia | Idea para hacerla interactiva |
|---|---|---|
| FA05 | Prototipado | Del boceto al prototipo en Figma; galería comparando baja y alta fidelidad; pruebas con usuarios |
| FO18 | Ética profesional y valores | Casos reales de tecnología (privacidad, sesgo en IA, divulgación de vulnerabilidades) con decisiones que se eligen y sus consecuencias |
| FO19 | Analítica e inteligencia de negocios | Tablero interactivo con datos abiertos (INEGI, datos.gob.mx); KPIs, ETL y modelos estrella explicados con arrastrar y soltar |
| FP25 | Ingeniería de software | Ciclo de vida, requisitos, UML, metodologías ágiles, pruebas; diagramas que se arman paso a paso |
| FP26 | Lenguajes de programación web | HTML, CSS, JavaScript, HTTP, APIs; editor en vivo con vista previa |
| FP27 | Arquitectura de computadoras | Compuertas → ALU → CPU (estilo *nand2tetris*), memoria y caché, pipeline; simuladores y modelos 3D |

### Ruta profesional (bases)
Cuatro caminos que se cruzan, de lo fundamental a lo aplicado:
1. **Fundamentos:** lógica, estructuras de datos, algoritmos, redes, sistemas operativos, Git, terminal.
2. **Fullstack:** web, bases de datos, APIs, autenticación, despliegue.
3. **Machine Learning:** matemáticas necesarias, Python con datos, modelos clásicos, redes neuronales, MLOps básico.
4. **Ciberseguridad:** OWASP Top 10, criptografía básica, redes, seguridad en el desarrollo, CTFs.

Y proyectos puente: fullstack + ML (una app que use un modelo) y cualquiera de los dos + seguridad.

### Cursos gratis y becas
Una sección con cursos gratuitos vigentes (de las noticias y de una lista curada): proveedor, tema, duración, si da certificado, fecha límite y enlace. Incluye las convocatorias de **Becas Santander**.

## 2. Noticias: informado, sin amarillismo

- Solo de **fuentes reconocidas** (lista blanca en `docs/FUENTES-NOTICIAS.md`). Nada de sitios de clickbait.
- Categorías: **IA**, **tecnología**, **ciberseguridad**, **cursos y educación gratis**, **México y Latinoamérica**.
- Cada nota: título, fuente, fecha, categoría y un **resumen de 2 o 3 líneas en español**, más el botón **"Leer en la fuente"**. No se copia el artículo.
- Sin duplicados: si cinco sitios cuentan lo mismo, se ve una tarjeta con "también en: …".
- Se actualiza sola varias veces al día.
- Puede marcar una nota como "guardar" o "convertir en apunte".

## 3. Inicio (lo que ve al abrir)
- Lo que le toca hoy: la siguiente lección y las tarjetas por repasar.
- Las 5 noticias más relevantes del día.
- Cursos gratis que vencen pronto.
- Su racha y avance por materia.

## Requisitos de calidad
- **Celular primero.** Rápida en un Android de gama media; Lighthouse ≥ 90 en rendimiento y accesibilidad.
- **Modo claro y oscuro.**
- **Funciona sin conexión** para las lecciones ya abiertas.
- **Accesible:** "Reducir movimiento" apaga las animaciones; todo se puede usar con teclado.
- **Contenido confiable:** cada lección cita sus fuentes. Lo escrito por una IA queda como `borrador` hasta que Howard lo revisa.
- **Gratis para siempre:** hosting, base y automatizaciones en planes gratuitos.

## Fuera de alcance (por ahora)
- Cuentas de otras personas, venderla o volverla red social.
- Generar contenido con IA dentro de la página en tiempo real (cuesta dinero).
