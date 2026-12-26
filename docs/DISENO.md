# PlataformaParaMi · Dirección visual y sistema de diseño

Dirección vigente: **Café y Miel**. Sustituye a «Papel y Pino» (fondo carbón y acento verde), que se sentía fría y dejaba vacíos los lados en pantallas grandes.

La plataforma se usa sobre todo de noche, en una pantalla de 1920 px y en sesiones largas, y también en un Android de gama media. Por eso el modo oscuro se diseñó primero.

Los valores viven en `src/estilos/tokens.css`. Si cambias uno, actualiza este documento.

---

## 1. Principios

1. **Cálido de verdad.** Fondos espresso o crema, texto crema o café y acento de miel o caramelo. No hay blanco ni negro puros, ni grises neutros.
2. **El ancho se usa para poner cosas a la par,** no para estirar renglones. El texto corrido se queda en 65 a 80 caracteres; lo que crece son las columnas.
3. **El color nunca va solo.** Lectura, Dominio, acierto, error y aviso llevan siempre texto o icono.
4. **El diseño no toma partido.** Ninguna fuente de noticias recibe un color, un tamaño o un lugar mejor que otra.
5. **Pocas cajas y poco movimiento.** Bordes de 1 px, sin sombras en las tarjetas; solo se animan `transform` y `opacity`.

---

## 2. Paleta y contrastes medidos

Los contrastes son WCAG 2.1, redondeados hacia abajo. El mínimo es 4.5:1 para texto y 3:1 para contornos de controles. `src/estilos/tokens.test.ts` falla si alguno baja del mínimo, si los dos bloques oscuros (sistema y manual) difieren, o si `theme-color` y `public/app.webmanifest` no coinciden con los fondos.

### Oscuro: espresso, crema y miel

| Token | Color | Uso | Fondo | Superficie | Superficie alt. | Su tono suave |
| --- | --- | --- | --- | --- | --- | --- |
| `--color-fondo` | `#231812` | Lienzo | — | — | — | — |
| `--color-superficie` | `#2e221a` | Tarjetas, barra y paneles | — | — | — | — |
| `--color-superficie-alt` | `#3c2e24` | Código, insignias y carril de las barras | — | — | — | — |
| `--color-texto` | `#efe5d3` | Lectura y títulos | 13.88 | 12.36 | 10.45 | — |
| `--color-secundario` | `#cbbba6` | Resúmenes y subtítulos | 9.24 | 8.23 | 6.96 | — |
| `--color-texto-tenue` | `#ae9b87` | Fechas, créditos y metadatos | 6.47 | 5.76 | 4.87 | — |
| `--color-borde` | `#514033` | Divisores (decorativo) | — | — | — | — |
| `--color-borde-fuerte` | `#957c68` | Contorno de campos y botones (mínimo 3:1) | 4.42 | 3.94 | 3.33 | — |
| `--color-acento` | `#f1ae62` | Enlaces, acción principal, foco y **Lectura** | 9.06 | 8.06 | 6.82 | `#472e18` · 6.56 |
| `--color-acento-hover` | `#fac280` | Botón principal al pasar el cursor | 10.81 | 9.62 | 8.14 | — |
| `--color-exito` | `#95d181` | Acierto | 9.67 | 8.61 | 7.28 | `#253420` · 7.36 |
| `--color-dominio` | `#d7a4df` | **Dominio** | 8.47 | 7.54 | 6.38 | `#3c2a3f` · 6.43 |
| `--color-aviso` | `#eed161` | Cuidado y fechas límite | 11.50 | 10.24 | 8.65 | `#3f3218` · 8.28 |
| `--color-error` | `#fa8389` | Error y borrado | 7.16 | 6.37 | 5.39 | `#4c2426` · 5.46 |
| `--color-info` | `#85c5df` | Información técnica | 9.12 | 8.12 | 6.86 | `#1e343d` · 6.84 |

`--color-sobre-acento` (`#23140b`), el texto del botón principal, da 9.32 sobre el acento y 11.13 al pasar el cursor. `--color-seleccion` es igual a `--color-acento-suave`; el texto encima da 10.05.

### Claro: crema, tinta café y caramelo

| Token | Color | Uso | Fondo | Superficie | Superficie alt. | Su tono suave |
| --- | --- | --- | --- | --- | --- | --- |
| `--color-fondo` | `#f7efe3` | Lienzo | — | — | — | — |
| `--color-superficie` | `#fdf8f0` | Tarjetas, barra y paneles | — | — | — | — |
| `--color-superficie-alt` | `#ede1cf` | Código, insignias y carril de las barras | — | — | — | — |
| `--color-texto` | `#2d1f18` | Lectura y títulos | 13.93 | 15.03 | 12.32 | — |
| `--color-secundario` | `#5d483b` | Resúmenes y subtítulos | 7.49 | 8.08 | 6.62 | — |
| `--color-texto-tenue` | `#705a4a` | Fechas, créditos y metadatos | 5.66 | 6.11 | 5.00 | — |
| `--color-borde` | `#dccbb4` | Divisores (decorativo) | — | — | — | — |
| `--color-borde-fuerte` | `#886f59` | Contorno de campos y botones (mínimo 3:1) | 4.12 | 4.44 | 3.64 | — |
| `--color-acento` | `#904912` | Enlaces, acción principal, foco y **Lectura** | 5.84 | 6.31 | 5.16 | `#f7ddbe` · 5.09 |
| `--color-acento-hover` | `#773a10` | Botón principal al pasar el cursor | 7.68 | 8.28 | 6.78 | — |
| `--color-exito` | `#34622a` | Acierto | 6.29 | 6.78 | 5.56 | `#dbefd1` · 5.90 |
| `--color-dominio` | `#763e7f` | **Dominio** | 6.65 | 7.18 | 5.88 | `#f0e0f2` · 6.01 |
| `--color-aviso` | `#6e5803` | Cuidado y fechas límite | 6.01 | 6.49 | 5.31 | `#f6ecc2` · 5.78 |
| `--color-error` | `#a82037` | Error y borrado | 6.29 | 6.78 | 5.55 | `#fddddd` · 5.65 |
| `--color-info` | `#245c79` | Información técnica | 6.38 | 6.89 | 5.64 | `#daebf4` · 5.95 |

`--color-sobre-acento` (`#fefaf1`), el texto del botón principal, da 6.40 sobre el acento y 8.40 al pasar el cursor. `--color-seleccion` es igual a `--color-acento-suave`; el texto encima da 12.14.

### Subrayados de Apuntes

| Token | Oscuro | Texto encima | Claro | Texto encima |
| --- | --- | --- | --- | --- |
| `--color-subrayado-amarillo` | `#5d4f18` | 6.47 | `#f2df87` | 11.87 |
| `--color-subrayado-verde` | `#384f32` | 7.21 | `#c1e8b9` | 11.74 |
| `--color-subrayado-azul` | `#2f4c5d` | 7.27 | `#bddff3` | 11.36 |
| `--color-subrayado-durazno` | `#713e26` | 6.95 | `#fec7a2` | 10.52 |

### Qué significa cada color

| Tono | Significado | Cómo se distingue sin color |
| --- | --- | --- |
| Miel / caramelo | Acción, enlace, foco y **Lectura** | Subrayado en enlaces; etiqueta «Lectura» |
| Ciruela | **Dominio** | Etiqueta «Dominio» |
| Verde hoja | Acierto | Texto e icono |
| Frambuesa | Error y borrado | Texto e icono |
| Amarillo limón | Aviso y fechas límite | Texto e icono |
| Azul | Información técnica | Texto e icono |

El acento es naranja, así que el error se movió hacia el frambuesa y el aviso hacia el amarillo para que no se confundan con él. Dominio dejó de compartir el verde con el acierto.

Los diagramas SVG se dibujaron para fondo claro: en oscuro se muestran sobre `--color-superficie-diagrama` (`#f7efe3`).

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
- **Métricas:** **Lectura** usa la barra miel y **Dominio** (40 % lectura, 30 % preguntas y 30 % tarjetas) la barra ciruela, siempre con etiqueta y ayuda accesible (`.ayuda-metrica`).
- **Controles:** al menos 44 px de alto (`--spacing-toque`) y foco visible con el acento.
- **Movimiento:** solo `transform` y `opacity`, con las duraciones de `tokens.css`; se apaga con `prefers-reduced-motion` o desde Ajustes.
- **Seguridad:** sin atributos `style` en línea (CSP estricta).
