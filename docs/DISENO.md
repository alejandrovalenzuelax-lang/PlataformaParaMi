# PlataformaParaMi · Dirección visual y sistema de diseño

Dirección vigente: **Vino y Rosa**. Howard la eligió entre tres ambientes montados sobre pantallas reales (Biblioteca, Vino y Rosa, y Cacao y Salvia). Sustituye a «Papel y Pino», que se sentía fría, y a «Café y Miel», descartada por su acento naranja.

La plataforma se usa sobre todo de noche, en una pantalla de 1920 px y en sesiones largas, y también en un Android de gama media. Por eso el modo oscuro se diseñó primero.

Los valores viven en `src/estilos/tokens.css`. Si cambias uno, actualiza este documento.

---

## 1. Principios

1. **Ambiente, no adorno.** Una luz de vino arriba a la izquierda y otra violeta abajo a la derecha, quietas y detrás de todo. Las superficies son casi neutras para que el contenido lleve el color.
2. **Un solo lugar intenso por pantalla.** En Inicio es «Hoy te toca». Tarjetas, objetivos y avisos usan la superficie neutra; el acento queda para la acción principal, los enlaces y lo seleccionado.
3. **Sin naranja, ni blanco o negro puros.**
4. **El ancho se usa para poner cosas a la par,** no para estirar renglones. El texto corrido se queda en 65 a 80 caracteres; lo que crece son las columnas.
5. **El color nunca va solo.** Lectura, Dominio, acierto, error y aviso llevan siempre texto o icono.
6. **El diseño no toma partido.** Ninguna fuente de noticias recibe un color, un tamaño o un lugar mejor que otra.
7. **Pocas cajas y poco movimiento.** Bordes de 1 px, sin sombras en las tarjetas; solo se animan `transform` y `opacity`.

---

## 2. Paleta y contrastes medidos

Los contrastes son WCAG 2.1, redondeados hacia abajo. El mínimo es 4.5:1 para texto y 3:1 para contornos de controles. `src/estilos/tokens.test.ts` falla si alguno baja del mínimo, también sobre la luz de ambiente, si los dos bloques oscuros (sistema y manual) difieren, o si `theme-color` y `public/app.webmanifest` no coinciden con los fondos.

### Oscuro: vino profundo, crema y rosa viejo

| Token | Color | Uso | Fondo | Superficie | Superficie alt. | Su tono suave |
| --- | --- | --- | --- | --- | --- | --- |
| `--color-fondo` | `#1d1314` | Lienzo | — | — | — | — |
| `--color-superficie` | `#291c1d` | Tarjetas, barra y paneles | — | — | — | — |
| `--color-superficie-alt` | `#39292b` | Código, insignias y carril de las barras | — | — | — | — |
| `--color-texto` | `#f0e6dd` | Lectura y títulos | 14.77 | 13.35 | 11.18 | — |
| `--color-secundario` | `#d2bdb6` | Resúmenes y subtítulos | 10.12 | 9.14 | 7.66 | — |
| `--color-texto-tenue` | `#bea29d` | Fechas, créditos y metadatos | 7.65 | 6.91 | 5.79 | — |
| `--color-borde` | `#4d3a3c` | Divisores (decorativo) | — | — | — | — |
| `--color-borde-fuerte` | `#9f7b7e` | Contorno de campos y botones (mínimo 3:1) | 4.85 | 4.38 | 3.67 | — |
| `--color-acento` | `#f0b6bd` | Enlaces, acción principal, foco y **Lectura** | 10.49 | 9.49 | 7.94 | `#55252e` · 7.17 |
| `--color-acento-hover` | `#f9c9ce` | Botón principal al pasar el cursor | 12.35 | 11.16 | 9.35 | — |
| `--color-exito` | `#a4eeae` | Acierto | 13.34 | 12.06 | 10.10 | `#203524` · 9.66 |
| `--color-dominio` | `#bea6eb` | **Dominio** | 8.51 | 7.70 | 6.45 | `#352c47` · 6.14 |
| `--color-aviso` | `#e9d574` | Cuidado y fechas límite | 12.31 | 11.13 | 9.32 | `#3a341b` · 8.43 |
| `--color-error` | `#fe7174` | Error y borrado | 6.77 | 6.12 | 5.12 | `#4a191a` · 5.41 |
| `--color-info` | `#8cc8e0` | Información técnica | 9.91 | 8.96 | 7.50 | `#1f333d` · 7.16 |

`--color-sobre-acento` (`#261115`), el texto del botón principal, da 10.33 sobre el acento y 12.16 al pasar el cursor. `--color-seleccion` es igual a `--color-acento-suave`; el texto encima da 10.09.

Luz de ambiente: `--color-luz` `#57252d` y `--color-luz-baja` `#3e1f32`. En su punto más intenso, el texto tenue da 5.17 y el estado con menos contraste, 4.58.

### Claro: crema, tinta vino y vino

| Token | Color | Uso | Fondo | Superficie | Superficie alt. | Su tono suave |
| --- | --- | --- | --- | --- | --- | --- |
| `--color-fondo` | `#f9f2ee` | Lienzo | — | — | — | — |
| `--color-superficie` | `#fefaf7` | Tarjetas, barra y paneles | — | — | — | — |
| `--color-superficie-alt` | `#f1e3df` | Código, insignias y carril de las barras | — | — | — | — |
| `--color-texto` | `#301a1e` | Lectura y títulos | 14.67 | 15.65 | 12.99 | — |
| `--color-secundario` | `#614447` | Resúmenes y subtítulos | 7.81 | 8.33 | 6.92 | — |
| `--color-texto-tenue` | `#735456` | Fechas, créditos y metadatos | 6.05 | 6.46 | 5.36 | — |
| `--color-borde` | `#e1ceca` | Divisores (decorativo) | — | — | — | — |
| `--color-borde-fuerte` | `#926c6f` | Contorno de campos y botones (mínimo 3:1) | 4.12 | 4.40 | 3.65 | — |
| `--color-acento` | `#7b293e` | Enlaces, acción principal, foco y **Lectura** | 8.50 | 9.07 | 7.53 | `#f4d7da` · 6.98 |
| `--color-acento-hover` | `#601f30` | Botón principal al pasar el cursor | 10.92 | 11.65 | 9.67 | — |
| `--color-exito` | `#296e38` | Acierto | 5.60 | 5.98 | 4.96 | `#d3f1d9` · 5.13 |
| `--color-dominio` | `#614092` | **Dominio** | 7.13 | 7.61 | 6.32 | `#e9e1fb` · 6.25 |
| `--color-aviso` | `#6e5803` | Cuidado y fechas límite | 6.19 | 6.61 | 5.48 | `#f6ecc2` · 5.78 |
| `--color-error` | `#bb1423` | Error y borrado | 5.85 | 6.24 | 5.18 | `#ffe2e0` · 5.31 |
| `--color-info` | `#245c79` | Información técnica | 6.58 | 7.02 | 5.82 | `#daebf4` · 5.95 |

`--color-sobre-acento` (`#fefaf7`), el texto del botón principal, da 9.07 sobre el acento y 11.65 al pasar el cursor. `--color-seleccion` es igual a `--color-acento-suave`; el texto encima da 12.05.

Luz de ambiente: `--color-luz` `#f8e3e2` y `--color-luz-baja` `#f3e6ed`. En su punto más intenso, el texto tenue da 5.45 y el estado con menos contraste, 5.04.

### Subrayados de Apuntes

| Token | Oscuro | Texto encima | Claro | Texto encima |
| --- | --- | --- | --- | --- |
| `--color-subrayado-amarillo` | `#5c4f1d` | 6.58 | `#f2df87` | 12.13 |
| `--color-subrayado-verde` | `#315038` | 7.30 | `#b8e9c1` | 11.96 |
| `--color-subrayado-azul` | `#2e4b60` | 7.44 | `#bfdef4` | 11.58 |
| `--color-subrayado-durazno` | `#7a3a33` | 6.88 | `#fec0b0` | 10.35 |

### Qué significa cada color

| Tono | Significado | Cómo se distingue sin color |
| --- | --- | --- |
| Rosa viejo / vino | Acción, enlace, foco y **Lectura** | Subrayado en enlaces; etiqueta «Lectura» |
| Violeta | **Dominio** | Etiqueta «Dominio» |
| Verde | Acierto | Texto e icono |
| Rojo | Error y borrado | Texto e icono |
| Amarillo | Aviso y fechas límite | Texto e icono |
| Azul | Información técnica | Texto e icono |

El rojo de error comparte familia con el vino, así que es mucho más saturado y siempre lleva texto. Con daltonismo rojo-verde, el acento y el acierto se separan por luminosidad.

Los diagramas SVG se dibujaron para fondo claro: en oscuro se muestran sobre `--color-superficie-diagrama` (`#f8edeb`).

### Luz de ambiente

Es `body::before` en `tokens.css`: fija, sin animación, sin eventos y con colores propios (`--color-luz`, `--color-luz-baja`). No se agregan otros degradados ni resplandores.

---

## 3. Uso del ancho

El contenido llega a `--container-contenido` (2200 px) con los mismos márgenes en todas las vistas. A partir de 1600 px (`100rem`) la letra crece 6.25 % (`--escala-pantalla`); se multiplica con el tamaño elegido en Ajustes.

| Vista | Celular | 1366 px | 1920 px |
| --- | --- | --- | --- |
| Lección | 1 columna, índice plegado | Índice, texto y apuntes | Igual, con más espacio para figuras y apuntes |
| Inicio | 1 columna | «Hoy te toca» y repaso; noticias y cursos | Igual, bloques plegables en fila |
| Materias · Practicar | 1 | 3 | 6 |
| Índice de materia | 1 | 3 lecciones por fila; presentación en 2 columnas y temario | Igual; 4 por fila si completan la última |
| Ruta | 1 | Una columna por etapa | Igual |
| Proyecto | 1 | 2 | 3 |
| Cursos | 1 | 4 | 5 |
| Glosario | 1 | Filtros y 3 | Filtros y 4 |
| Carrera | 1 | 3 | 4 |
| Progreso | 1 | 5 materias por fila | 6 |
| Examen, Repasar, Apuntes, Buscar, Ajustes, Sin conexión | 1 | 2: la tarea y su ayuda | 2 |

---

## 4. Portada de noticias (`src/estilos/portada.css`)

- **El lugar depende solo del orden:** primero la más reciente. Ni la fuente ni la etiqueta de contraste cambian el tamaño, y la etiqueta usa el mismo estilo en todos sus estados.
- **Desde 1280 px:** una nota principal (7 de 12 columnas), tres apiladas a su lado y filas de cuatro. Entre 1024 y 1279 px: principal a lo ancho, dos medianas y filas de tres. Entre 640 y 1023 px: principal y filas de dos.
- **Sin huecos:** si la última fila queda incompleta, sus notas se reparten el ancho.
- **Fotos:** se recortan a una proporción fija y la principal tiene tope (`--alto-foto-principal`), para que una foto vertical no ocupe la pantalla. El crédito va siempre debajo.
- **Sin foto:** la tarjeta usa un titular más grande; no se inventa una imagen. Si la principal no tiene foto, pasa a ser un titular a todo lo ancho.
- **Celular:** solo la principal lleva la foto a lo ancho; las demás, una miniatura a la derecha del titular. Las categorías se deslizan en una fila.
- **Comparación de fuentes:** «Comparar N fuentes» abre qué se sabe, en qué difieren y el enlace de cada una. Con una sola fuente no se repite un título y un enlace que ya están en la tarjeta.

---

## 5. Tipografía, controles y movimiento

- **Familias:** `IBM Plex Sans` (interfaz y prosa) e `IBM Plex Mono` (código, claves y datos), autoalojadas.
- **Lectura (`.prosa`):** 17 px en celular, 18 px en escritorio y 19 px (más la escala de pantalla) desde 1600 px; interlineado 1.72 y medida máxima de `66ch`. Ajustes ofrece Normal, Grande (112.5 %) y Muy grande (125 %).
- **Titulares:** `--text-titular` (18 px) y `--text-titular-principal` (30 px).
- **Métricas:** **Lectura** usa la barra rosa y **Dominio** (40 % lectura, 30 % preguntas y 30 % tarjetas) la barra violeta, siempre con etiqueta y ayuda accesible (`.ayuda-metrica`).
- **Controles:** al menos 44 px de alto (`--spacing-toque`) y foco visible con el acento.
- **Movimiento:** solo `transform` y `opacity`, con las duraciones de `tokens.css`; se apaga con `prefers-reduced-motion` o desde Ajustes.
- **Seguridad:** sin atributos `style` en línea (CSP estricta).
