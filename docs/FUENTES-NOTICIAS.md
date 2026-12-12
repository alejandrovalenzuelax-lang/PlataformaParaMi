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

### México y mundo

Política, economía y sociedad de México y del mundo, en español. Se eligieron medios de propiedad y postura distintas para poder contrastar cómo cuentan el mismo hecho (G-44). La columna "Línea editorial" repite lo que dice la referencia pública enlazada, sin calificarla; cuando la referencia no le asigna una postura, solo se anota el tipo de propiedad. Feeds verificados con el recolector el 10 de diciembre de 2026.

| Fuente | Feed | Tipo | Línea editorial según la referencia | Referencia |
|---|---|---|---|---|
| La Jornada | https://www.jornada.com.mx/rss/edicion.xml | Diario privado, México | Postura política "izquierda" e ideología "socialdemocracia" en su ficha; "línea editorial progresista" | [Wikipedia](https://es.wikipedia.org/wiki/La_Jornada_(M%C3%A9xico)) |
| El Universal (Nación) | https://www.eluniversal.com.mx/arc/outboundfeeds/rss/category/nacion/?outputType=xml | Diario privado, México (1916) | La referencia no le asigna postura | [Wikipedia](https://es.wikipedia.org/wiki/El_Universal_(M%C3%A9xico)) |
| El Financiero (Nacional) | https://www.elfinanciero.com.mx/arc/outboundfeeds/rss/category/nacional/?outputType=xml | Diario privado de economía, México (Grupo Multimedia Lauman) | La referencia no le asigna postura | [Wikipedia](https://es.wikipedia.org/wiki/El_Financiero) |
| Excélsior | https://www.excelsior.com.mx/rss | Diario privado, México (Grupo Imagen) | Ideología "centro" en su ficha | [Wikipedia](https://es.wikipedia.org/wiki/Exc%C3%A9lsior) |
| El Sol de México | https://oem.com.mx/elsoldemexico/rss | Diario privado, México (Organización Editorial Mexicana) | La referencia no le asigna postura | [Wikipedia](https://es.wikipedia.org/wiki/El_Sol_de_M%C3%A9xico) |
| Expansión | https://expansion.mx/rss | Revista privada de negocios, México | La referencia la describe como "especializada en economía, finanzas y negocios" | [Wikipedia](https://es.wikipedia.org/wiki/Expansi%C3%B3n_(revista)) |
| El País México | https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/mexico/portada | Diario privado, España, con redacción en Ciudad de México (Prisa) | Postura "centroizquierda" en su ficha | [Wikipedia](https://es.wikipedia.org/wiki/El_Pa%C3%ADs) |
| BBC News Mundo | https://feeds.bbci.co.uk/mundo/rss.xml | Servicio público internacional, Reino Unido | Financiado por el Gobierno británico mediante un impuesto televisivo | [Wikipedia](https://es.wikipedia.org/wiki/BBC_News_Mundo) |
| DW Español | https://rss.dw.com/xml/rss-sp-all | Radiodifusión pública internacional, Alemania | Financiada por el presupuesto federal; según la referencia, su ley busca que el contenido sea "independiente de la influencia del gobierno" | [Wikipedia](https://es.wikipedia.org/wiki/Deutsche_Welle) |
| France 24 Español | https://www.france24.com/es/rss | Canal público internacional, Francia (France Médias Monde) | Financiado principalmente por el Estado francés | [Wikipedia](https://es.wikipedia.org/wiki/France_24) |
| RFI Español | https://www.rfi.fr/es/rss | Radio pública internacional, Francia (France Médias Monde) | Propiedad de una empresa estatal francesa | [Wikipedia](https://es.wikipedia.org/wiki/Radio_Francia_Internacional) |
| Chequeado | https://chequeado.com/feed/ | Verificador de datos, Argentina (Fundación La Voz Pública) | Sitio dedicado a la verificación del discurso público | [Wikipedia](https://es.wikipedia.org/wiki/Chequeado) |

Fuentes probadas y descartadas el 10 de diciembre de 2026: Proceso, Forbes México, La Silla Rota, Reporte Índigo y SinEmbargo responden 403 al recolector; Milenio no publica un feed en las rutas habituales; Animal Político (y su verificador El Sabueso) respondió 504; Aristegui Noticias devuelve HTML en lugar de RSS; los feeds de Verificado y Maldita pasan del tope de 2 MB del recolector. Reforma queda fuera por su muro de pago.

En todas las categorías se descartan opinión, columnas, editoriales y secciones ajenas (deportes, espectáculos, contenido patrocinado) por la ruta de la URL, la categoría del feed o el prefijo del título. La lista está en `secciones_descartadas` de `scripts/noticias/filtros.json`.

El feed general de El Economista se filtra por tema tecnológico. El de El País Tecnología se filtra por países y términos de México y Latinoamérica. Los feeds de cursos también pasan por un filtro temático.

La consulta a INCIBE no devolvió un feed comprobable. Las convocatorias de Becas Santander se agregan a mano en P-09.

Para comprobar la lista sin guardar noticias ni consultar Gemini, ejecuta `npm run noticias -- --sin-guardar`. `npm run noticias` guarda el lote del día. P-08 conecta esa salida con GitHub Actions y retira archivos de más de 30 días.

## Filtros
- **Palabras que descartan** (en `scripts/noticias/filtros.json`): frases de clickbait, sorteos, ofertas, "patrocinado".
- **Temas que suben la relevancia:** modelos de IA, lanzamientos de herramientas para desarrolladores, vulnerabilidades críticas (CVE, día cero), cursos gratis con certificado, becas, IA en México.
- **Secciones que descartan:** opinión, columnas, editoriales, deportes, espectáculos y contenido patrocinado (`secciones_descartadas`).
- Máximo 5 notas por fuente por corrida, para que ninguna domine.
- Duplicados: misma URL canónica, o títulos con similitud alta en 48 h → una tarjeta con "también en: …".

## Cómo agregar o quitar una fuente
Un PR que cambie `fuentes.json` y esta tabla, explicando por qué cumple el criterio.
