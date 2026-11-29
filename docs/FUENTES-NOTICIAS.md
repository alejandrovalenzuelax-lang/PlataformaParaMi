# Fuentes de noticias

Solo entra lo que está en esta lista. La lista real que usa el recolector es `scripts/noticias/fuentes.json`; esta página explica el criterio.

## Criterio para aceptar una fuente
- Medio, laboratorio, institución o blog oficial **reconocido**, con autor y fecha.
- Corrige sus errores y separa noticia de opinión.
- No vive del clickbait ("no vas a creer…", "¡urgente!", "esto lo cambia todo").
- Tiene RSS o Atom público.

## Lista inicial
Las URL de los feeds hay que **comprobarlas** en la tarea P-07; si una no responde, se busca la oficial en el sitio o se quita.

| Categoría | Fuente | Feed (a comprobar) | Idioma |
|---|---|---|---|
| IA | Google AI Blog | https://blog.google/technology/ai/rss/ | en |
| IA | OpenAI News | https://openai.com/news/rss.xml | en |
| IA | Hugging Face Blog | https://huggingface.co/blog/feed.xml | en |
| IA | MIT Technology Review (IA) | https://www.technologyreview.com/topic/artificial-intelligence/feed | en |
| Tecnología | Ars Technica | https://feeds.arstechnica.com/arstechnica/index | en |
| Tecnología | The Verge | https://www.theverge.com/rss/index.xml | en |
| Tecnología | Hacker News (más de 300 puntos) | https://hnrss.org/frontpage?points=300 | en |
| Ciberseguridad | Krebs on Security | https://krebsonsecurity.com/feed/ | en |
| Ciberseguridad | BleepingComputer | https://www.bleepingcomputer.com/feed/ | en |
| Ciberseguridad | CISA Cybersecurity Advisories | https://www.cisa.gov/cybersecurity-advisories/all.xml | en |
| Ciberseguridad | INCIBE (avisos) | buscar el RSS oficial en incibe.es | es |
| Cursos gratis | Class Central Report | https://www.classcentral.com/report/feed/ | en |
| Cursos gratis | freeCodeCamp News | https://www.freecodecamp.org/news/rss/ | en |
| Cursos gratis | Becas Santander | sin RSS: revisar la página de convocatorias (ver P-09) | es |
| México y Latam | El País Tecnología | buscar el RSS de la sección | es |
| México y Latam | El Economista (Tecnología) | buscar el RSS de la sección | es |

## Filtros
- **Palabras que descartan** (en `scripts/noticias/filtros.json`): frases de clickbait, sorteos, ofertas, "patrocinado".
- **Temas que suben la relevancia:** modelos de IA, lanzamientos de herramientas para desarrolladores, vulnerabilidades críticas (CVE, día cero), cursos gratis con certificado, becas, IA en México.
- Máximo 5 notas por fuente por corrida, para que ninguna domine.
- Duplicados: misma URL canónica, o títulos con similitud alta en 48 h → una tarjeta con "también en: …".

## Cómo agregar o quitar una fuente
Un PR que cambie `fuentes.json` y esta tabla, explicando por qué cumple el criterio.
