# Fuentes de noticias

Solo entra lo que está en esta lista. La lista real que usa el recolector es `scripts/noticias/fuentes.json`; esta página explica el criterio.

## Criterio para aceptar una fuente
- Medio, laboratorio, institución o blog oficial **reconocido**, con autor y fecha.
- Corrige sus errores y separa noticia de opinión.
- No vive del clickbait ("no vas a creer…", "¡urgente!", "esto lo cambia todo").
- Tiene RSS o Atom público.

## Lista activa

Feeds verificados con el recolector el 28 de noviembre de 2026.

| Categoría | Fuente | Feed | Idioma |
|---|---|---|---|
| IA | Google AI Blog | https://blog.google/innovation-and-ai/technology/ai/rss/ | en |
| IA | OpenAI News | https://openai.com/news/rss.xml | en |
| IA | Hugging Face Blog | https://huggingface.co/blog/feed.xml | en |
| IA | MIT Technology Review (IA) | https://www.technologyreview.com/topic/artificial-intelligence/feed | en |
| Tecnología | Ars Technica | https://feeds.arstechnica.com/arstechnica/index | en |
| Tecnología | The Verge | https://www.theverge.com/rss/index.xml | en |
| Tecnología | Hacker News (más de 300 puntos) | https://hnrss.org/frontpage?points=300 | en |
| Ciberseguridad | Krebs on Security | https://krebsonsecurity.com/feed/ | en |
| Ciberseguridad | BleepingComputer | https://www.bleepingcomputer.com/feed/ | en |
| Ciberseguridad | CISA Cybersecurity Advisories | https://www.cisa.gov/cybersecurity-advisories/all.xml | en |
| Cursos gratis | Class Central Report | https://www.classcentral.com/report/feed/ | en |
| Cursos gratis | freeCodeCamp News | https://www.freecodecamp.org/news/rss/ | en |
| México y Latam | El País Tecnología | https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/tecnologia/portada | es |
| México y Latam | El Economista | https://www.eleconomista.com.mx/rss/ultimas-noticias | es |

El feed general de El Economista se filtra por tema tecnológico. El de El País Tecnología se filtra por países y términos de México y Latinoamérica. Los feeds de cursos también pasan por un filtro temático.

La consulta a INCIBE no devolvió un feed comprobable. Las convocatorias de Becas Santander se agregan a mano en P-09.

Para comprobar la lista sin guardar noticias ni consultar Gemini, ejecuta `npm run noticias -- --sin-guardar`. `npm run noticias` guarda el lote del día. P-08 conecta esa salida con GitHub Actions y retira archivos de más de 30 días.

## Filtros
- **Palabras que descartan** (en `scripts/noticias/filtros.json`): frases de clickbait, sorteos, ofertas, "patrocinado".
- **Temas que suben la relevancia:** modelos de IA, lanzamientos de herramientas para desarrolladores, vulnerabilidades críticas (CVE, día cero), cursos gratis con certificado, becas, IA en México.
- Máximo 5 notas por fuente por corrida, para que ninguna domine.
- Duplicados: misma URL canónica, o títulos con similitud alta en 48 h → una tarjeta con "también en: …".

## Cómo agregar o quitar una fuente
Un PR que cambie `fuentes.json` y esta tabla, explicando por qué cumple el criterio.
