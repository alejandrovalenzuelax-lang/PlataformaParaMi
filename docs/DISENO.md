# PlataformaParaMi · Dirección visual y sistema de diseño

Este documento define la identidad visual, los tokens, la tipografía, las tarjetas y las reglas de movimiento de **PlataformaParaMi**. Está pensado para que Codex (en P-01 y P-02) y Gemini (en G-02 a G-06) construyan una interfaz coherente sin inventar colores, tamaños ni animaciones sueltas.

Los valores de la sección 8 pasan directamente a `src/estilos/tokens.css` en cuanto exista P-01.

---

## 1. Punto de partida y restricciones

- **Contexto real:** Howard estudia en un Android de gama media (en la escuela, en el transporte y en casa) y en computadora. Lee lecciones técnicas de 15 a 40 minutos, subraya párrafos, interactúa con simuladores (compuertas, CPU, editor web, gráficas de ML) y revisa noticias serias en 5 minutos.
- **Prioridad:** lectura descansada en modo claro (salón o exterior) y modo oscuro (noche), claridad estructural sin ruido visual y rendimiento alto (cero dependencias pesadas de fuentes o sombras).
- **Lo que se evita a propósito:**
  - Estética genérica de "tarjeta SaaS" con sombras difusas idénticas, degradados decorativos o encabezados en mayúsculas con espaciado exagerado.
  - Fondos crema con acento terracota o fondos negro puro (`#000000`) con neones violeta/ácido.
  - Decoración que compita con diagramas, código, fotos reales de hardware o interactivos.

---

## 2. Direcciones propuestas y elección

Se evaluaron tres direcciones distintas para el proyecto:

### Dirección A · **Cuaderno de Ingeniería** *(Elegida)*
Inspirada en manuales técnicos bien editados, hojas de especificaciones y libretas de laboratorio limpias.
- **Superficies:** papel mineral frío en modo claro (`#F7F8FA` / `#FFFFFF`) y grafito pizarra en modo oscuro (`#0F131A` / `#161C26`, evitando el halado del negro puro).
- **Acento:** un solo color de acción disciplinado — **Cobalto Técnico** (`#1652C9` claro / `#6EA8FE` oscuro) — y **Ámbar de Señal** reservado únicamente para avisos (`<Cuidado>`), rachas y becas por vencer.
- **Tipografía:** `IBM Plex Sans` (interfaz, títulos y lectura) + `IBM Plex Mono` (código, bits, registros, direcciones de memoria, HTTP y atajos).
- **Estructura:** bordes limpios de `1 px` con jerarquía de superficie, radios moderados (`6–10 px`) y aire generoso alrededor del contenido interactivo.

### Dirección B · Editorial Académica *(Descartada)*
Cuerpo en serifa (`Source Serif 4`), interfaz en `Inter`, fondo marfil cálido (`#FAF9F6`) y acento verde bosque (`#1F5E43`).
- **Por qué se descarta:** funciona muy bien para ensayos largos (como FO18 Ética), pero choca con simuladores de bits, tableros de BI, inspectores HTTP y tablas densas en pantallas de 360 px. Además, exige cargar dos familias con varios pesos que aumentan el peso inicial en celular.

### Dirección C · Consola de Laboratorio *(Descartada)*
Oscuro por defecto (`#0A0D12`), encabezados en monoespaciada (`JetBrains Mono`) y acentos cian/esmeralda muy saturados.
- **Por qué se descarta:** se ve bien de noche en temas de ciberseguridad o arquitectura, pero cansa en sesiones largas de lectura a plena luz del día en celular, y su versión clara se siente forzada en lugar de nativa.

### Por qué gana la Dirección A
1. **Unifica estudio técnico y noticias serias** bajo el mismo lenguaje sobrio sin disfrazar la plataforma de red social ni de terminal hacker.
2. **Escala igual de bien en claro y oscuro**, porque toda la rampa neutra comparte el mismo matiz pizarra (hue ~261° en OKLCH) y contrastes simétricos.
3. **Resiste los interactivos complejos:** al mantener el fondo y los controles silenciosos, el color dentro de un circuito lógico, una gráfica de ML o una fotografía de hardware comunica estado real y no compite con el marco.
4. **Es ligera en celular:** solo dos familias gratuitas (OFL-1.1), autoalojables en WOFF2 con subconjunto latino.

---

## 3. Paleta de color (claro y oscuro) y contraste AA comprobado

La paleta sigue una arquitectura en dos capas: **tokens de referencia** (valores concretos en hex + OKLCH) y **tokens semánticos** (roles de interfaz que usan los componentes). Ningún componente escribe colores literales.

Todos los pares fueron verificados programáticamente contra **WCAG 2.1 AA** (mínimo `4.5:1` para texto normal, `3.0:1` para bordes/controles de interfaz). Ningún par baja de `4.0:1` en bordes activos ni de `5.4:1` en texto.

### 3.1 Modo claro (`:root` / `[data-tema="claro"]`)

| Token semántico | Hex | OKLCH | Uso | Contraste comprobado |
|---|---|---|---|---|
| `--color-fondo` | `#F7F8FA` | `oklch(97.9% 0.003 264.5)` | Lienzo principal de página | — |
| `--color-superficie` | `#FFFFFF` | `oklch(100.0% 0.000 0)` | Tarjetas, paneles, barra superior | — |
| `--color-superficie-alt` | `#EDF0F5` | `oklch(95.4% 0.007 260.7)` | Bloques de código, áreas de interactivos, pestañas inactivas | — |
| `--color-texto` | `#141923` | `oklch(21.3% 0.021 264.0)` | Títulos y lectura principal | `16.56:1` sobre fondo · `17.60:1` sobre superficie |
| `--color-texto-secundario` | `#434D5E` | `oklch(41.8% 0.031 261.0)` | Resúmenes, subtítulos, descripciones | `8.03:1` sobre fondo · `8.53:1` sobre superficie |
| `--color-texto-tenue` | `#556174` | `oklch(49.0% 0.034 259.5)` | Fechas, duración, metadatos, créditos | `5.90:1` sobre fondo · `6.27:1` sobre superficie |
| `--color-borde` | `#CBD3DF` | `oklch(86.4% 0.019 258.4)` | Divisores sutiles y bordes de tarjetas | Decorativo / estructural |
| `--color-borde-fuerte` | `#6D7A8F` | `oklch(57.6% 0.036 260.0)` | Campos de entrada, casillas, controles interactivos | `4.09:1` sobre fondo · `4.35:1` sobre superficie (AA UI ≥ 3:1) |
| `--color-acento` | `#1652C9` | `oklch(48.1% 0.195 262.1)` | Enlaces, botón principal, anillo de foco, avance | `6.41:1` sobre fondo · `6.81:1` sobre superficie |
| `--color-acento-hover` | `#103F9E` | `oklch(40.3% 0.162 262.2)` | Hover/activo del botón principal | `9.43:1` con `--color-sobre-acento` |
| `--color-acento-suave` | `#E6EEFC` | `oklch(94.7% 0.021 261.8)` | Fondo de `<Clave>`, chips seleccionados | `5.84:1` con `--color-acento` |
| `--color-sobre-acento` | `#FFFFFF` | `oklch(100.0% 0.000 0)` | Texto sobre botón de acento | `6.81:1` sobre `--color-acento` |
| `--color-exito` | `#156E3E` | `oklch(47.6% 0.111 153.9)` | Respuesta correcta, lección dominada, bit `1`, acierto de caché | `6.30:1` sobre superficie · `5.58:1` sobre éxito suave |
| `--color-exito-suave` | `#E5F5EC` | `oklch(95.6% 0.021 161.5)` | Fondo de retroalimentación correcta | — |
| `--color-aviso` | `#9A4A06` | `oklch(50.1% 0.127 51.7)` | `<Cuidado>`, beca por vencer, señal de reloj, racha | `6.26:1` sobre superficie · `5.70:1` sobre aviso suave |
| `--color-aviso-suave` | `#FEF3E2` | `oklch(96.8% 0.025 78.9)` | Fondo de `<Cuidado>` y alerta de vencimiento | — |
| `--color-error` | `#B91C1C` | `oklch(50.5% 0.190 27.5)` | Respuesta incorrecta, fallo de caché, error de red | `6.47:1` sobre superficie · `5.66:1` sobre error suave |
| `--color-error-suave` | `#FDECEC` | `oklch(95.7% 0.018 17.5)` | Fondo de error | — |
| `--color-info` | `#0E6278` | `oklch(46.1% 0.081 221.3)` | Etiquetas neutras de categoría, notas técnicas | `6.91:1` sobre superficie · `6.12:1` sobre info suave |
| `--color-info-suave` | `#E4F4F8` | `oklch(95.6% 0.018 214.4)` | Fondo informativo | — |

### 3.2 Modo oscuro (`[data-tema="oscuro"]` / `prefers-color-scheme: dark`)

| Token semántico | Hex | OKLCH | Uso | Contraste comprobado |
|---|---|---|---|---|
| `--color-fondo` | `#0F131A` | `oklch(18.6% 0.016 261.6)` | Lienzo principal | — |
| `--color-superficie` | `#161C26` | `oklch(22.5% 0.022 260.5)` | Tarjetas, paneles, barra superior | — |
| `--color-superficie-alt` | `#1E2633` | `oklch(26.7% 0.027 260.0)` | Código, áreas de interactivos, pestañas inactivas | — |
| `--color-texto` | `#EDF1F7` | `oklch(95.7% 0.009 258.3)` | Títulos y lectura principal | `16.42:1` sobre fondo · `15.08:1` sobre superficie |
| `--color-texto-secundario` | `#B2BDD0` | `oklch(79.6% 0.030 261.5)` | Resúmenes, subtítulos | `9.82:1` sobre fondo · `9.02:1` sobre superficie |
| `--color-texto-tenue` | `#8F9DB5` | `oklch(69.3% 0.039 261.2)` | Fechas, duración, metadatos | `6.79:1` sobre fondo · `6.24:1` sobre superficie |
| `--color-borde` | `#2D384B` | `oklch(33.9% 0.037 261.2)` | Divisores y bordes de tarjetas | Decorativo / estructural |
| `--color-borde-fuerte` | `#6F7F99` | `oklch(59.3% 0.044 260.1)` | Entradas, casillas, controles | `4.58:1` sobre fondo · `4.21:1` sobre superficie (AA UI ≥ 3:1) |
| `--color-acento` | `#6EA8FE` | `oklch(72.9% 0.140 258.1)` | Enlaces, botón principal, foco, avance | `7.71:1` sobre fondo · `7.08:1` sobre superficie |
| `--color-acento-hover` | `#93BFFF` | `oklch(79.7% 0.103 257.7)` | Hover/activo del botón principal | `9.93:1` con `--color-sobre-acento` |
| `--color-acento-suave` | `#182B49` | `oklch(28.9% 0.061 259.2)` | Fondo de `<Clave>`, chips seleccionados | `5.87:1` con `--color-acento` |
| `--color-sobre-acento` | `#0B1220` | `oklch(18.3% 0.031 263.4)` | Texto sobre botón de acento | `7.75:1` sobre `--color-acento` |
| `--color-exito` | `#4ADE80` | `oklch(80.0% 0.182 151.7)` | Acierto, dominada, bit `1` | `9.81:1` sobre superficie · `8.47:1` sobre éxito suave |
| `--color-exito-suave` | `#122D21` | `oklch(27.2% 0.040 162.8)` | Fondo correcto | — |
| `--color-aviso` | `#F5B041` | `oklch(80.4% 0.146 75.3)` | `<Cuidado>`, vencimientos, reloj | `9.09:1` sobre superficie · `7.98:1` sobre aviso suave |
| `--color-aviso-suave` | `#33240D` | `oklch(27.3% 0.043 75.9)` | Fondo de aviso | — |
| `--color-error` | `#F87171` | `oklch(71.1% 0.166 22.2)` | Incorrecto, fallo de caché, error | `6.18:1` sobre superficie · `5.80:1` sobre error suave |
| `--color-error-suave` | `#3A161A` | `oklch(25.6% 0.057 15.1)` | Fondo de error | — |
| `--color-info` | `#5CE1E6` | `oklch(83.9% 0.115 198.7)` | Categorías y notas técnicas | `10.88:1` sobre superficie · `9.34:1` sobre info suave |
| `--color-info-suave` | `#102C34` | `oklch(27.5% 0.037 219.2)` | Fondo informativo | — |

### 3.3 Colores de subrayado (anotaciones P-03)

Cuatro marcadores suaves diseñados para que `--color-texto` mantenga contraste AAA (`> 9:1`) encima en ambos temas:

| Token | Claro | Contraste texto claro | Oscuro | Contraste texto oscuro | Uso sugerido |
|---|---|---|---|---|---|
| `--color-subrayado-amarillo` | `#FEF08A` | `15.13:1` | `#4A3E0A` | `9.33:1` | Idea principal (por defecto) |
| `--color-subrayado-verde` | `#BBF7D0` | `14.52:1` | `#123824` | `11.46:1` | Definición o fórmula |
| `--color-subrayado-azul` | `#BFDBFE` | `12.39:1` | `#173259` | `11.32:1` | Ejemplo o referencia |
| `--color-subrayado-durazno` | `#FED7AA` | `13.00:1` | `#4A2712` | `11.65:1` | Duda para repasar |

### 3.4 Colores en interactivos y gráficas (sin depender solo del color)

- **Señales digitales (FP27):** bit alto (`1`) usa `--color-exito` + línea continua gruesa + etiqueta `1`; bit bajo (`0`) usa `--color-texto-tenue` + línea punteada + etiqueta `0`; pulso de reloj usa `--color-aviso` + marcador de flanco.
- **Gráficas y categorías (FO19, ML):** cada serie o barra lleva borde de `1 px` con `--color-superficie` (o `--color-texto` en modo alto contraste) para separar rellenos adyacentes sin exigir `3:1` entre cada par de colores, y siempre incluye etiqueta o patrón de trazo para daltonismo.

---

## 4. Tipografías gratuitas y escala tipográfica

### 4.1 Familias elegidas

| Rol | Familia | Licencia | Pesos a cargar | Respaldo del sistema |
|---|---|---|---|---|
| **Interfaz, títulos y lectura** | **IBM Plex Sans** | SIL OFL 1.1 (gratis) | `400`, `500`, `600`, `700` (+ cursiva `400`) | `system-ui, -apple-system, "Segoe UI", sans-serif` |
| **Código, bits, datos y atajos** | **IBM Plex Mono** | SIL OFL 1.1 (gratis) | `400`, `500`, `600` | `ui-monospace, "Cascadia Mono", Consolas, monospace` |

- **Por qué estas dos:** ambas cubren acentos y puntuación del español (`á é í ó ú ñ ü ¿ ¡`), distinguen claramente `I`, `l`, `1`, `0` y `O`, incluyen números tabulares (`font-variant-numeric: tabular-nums` para contadores, bits, fechas y tiempos) y se pueden autoalojar vía `@fontsource/ibm-plex-sans` y `@fontsource/ibm-plex-mono` sin depender de CDNs externos (clave para el modo sin conexión PWA de P-06 y la CSP estricta de `public/_headers`).
- **Cómo se cargan:** desde `src/estilos/fuentes.css`, con `unicode-range` por subconjunto. No importes los archivos sueltos de `@fontsource` (`latin-400.css`): no traen `unicode-range` y el navegador descarga `latin` y `latin-ext` en todas las páginas.
- **Carga:** `font-display: swap` y subconjunto `latin` + `latin-ext` únicamente.

### 4.2 Escala tipográfica

Basada en `16 px` (`1rem`) con salto fluido en títulos principales mediante `clamp()`:

| Token | Tamaño | Interlineado | Peso | Tracking | Uso |
|---|---|---|---|---|---|
| `--texto-xs` | `0.75rem` (12 px) | `1.4` | `500` | `0.01em` | Créditos de foto, atajos de teclado (`/`), etiquetas compactas |
| `--texto-sm` | `0.875rem` (14 px) | `1.5` | `400 / 500` | `0` | Metadatos, fechas, fuente de noticia, botones secundarios, tabla de contenido |
| `--texto-base` | `1rem` (16 px) | `1.65` | `400` | `0` | Cuerpo de lecciones, resúmenes de noticias, controles |
| `--texto-lg` | `1.125rem` (18 px) | `1.55` | `500 / 600` | `-0.005em` | Párrafo de gancho, título de tarjeta de noticia o lección |
| `--texto-xl` | `1.375rem` (22 px) | `1.3` | `600` | `-0.015em` | Subtítulos `h3` dentro de lección, títulos de bloque en Inicio |
| `--texto-2xl` | `clamp(1.5rem, 1.25rem + 1vw, 1.875rem)` | `1.22` | `600` | `-0.02em` | Encabezados `h2` de sección |
| `--texto-3xl` | `clamp(1.875rem, 1.45rem + 1.8vw, 2.5rem)` | `1.14` | `700` | `-0.025em` | Título `h1` de página o lección |

### 4.3 Reglas tipográficas

- **Ancho de lectura:** máximo `65ch` (`--ancho-lectura: 42rem`) en texto corrido de lecciones; alineación siempre a la izquierda (nunca justificado).
- **Sin mayúsculas sostenidas decorativas:** los nombres de materia, categorías y botones van en tipo oración ("Arquitectura de computadoras", "Leer en la fuente"), nunca en `ALL CAPS` con tracking exagerado. Solo las claves oficiales (`FP27`, `FO19`, `HTTP`, `SQL`, `CPU`) van en mayúsculas.
- **Números alineados:** aplicar `font-variant-numeric: tabular-nums` en barras de avance, duraciones, rachas, fechas de noticias y simuladores numéricos.

---

## 5. Escala de espacios, rejilla y elevación

### 5.1 Escala espacial (base `4 px` / `0.25rem`)

| Token | Valor | Uso típico |
|---|---|---|
| `--espacio-1` | `0.25rem` (4 px) | Separación mínima entre ícono y etiqueta, margen interno de badges |
| `--espacio-2` | `0.5rem` (8 px) | Espacio entre metadatos, padding vertical de chips |
| `--espacio-3` | `0.75rem` (12 px) | Gap entre botones o elementos de una lista compacta |
| `--espacio-4` | `1rem` (16 px) | Padding de tarjeta en celular, margen lateral mínimo en 320–480 px |
| `--espacio-5` | `1.25rem` (20 px) | Padding de tarjeta en escritorio, separación entre párrafos |
| `--espacio-6` | `1.5rem` (24 px) | Gap entre tarjetas en cuadrícula, separación de bloques `<Clave>`/`<Cuidado>` |
| `--espacio-8` | `2rem` (32 px) | Separación entre subsecciones de una lección |
| `--espacio-12` | `3rem` (48 px) | Separación entre secciones principales de página |
| `--espacio-16` | `4rem` (64 px) | Margen superior/inferior de encabezado de página en escritorio |

### 5.2 Contenedores y puntos de ruptura (celular primero)

- **Ancho mínimo soportado:** `320 px` sin desbordamiento horizontal.
- **Contenedor general (`--ancho-maximo`):** `72rem` (`1152 px`), centrado con padding lateral fluido `clamp(1rem, 3vw, 2rem)`.
- **Contenedor de lección:** en escritorio (`≥ 1024 px`), dos columnas asimétricas: contenido principal (`minmax(0, 44rem)`) + barra lateral derecha (`16rem`) para tabla de contenido y panel de apuntes de la lección. En `< 1024 px`, una sola columna con tabla de contenido colapsable arriba y panel de notas en cajón inferior/lateral.
- **Puntos de ruptura:**
  - `sm`: `640 px` (tarjetas pasan de 1 a 2 columnas en materias y cursos)
  - `md`: `768 px` (navegación superior completa visible; en `< 768 px` barra superior compacta + navegación inferior o menú accesible con área táctil mínima de `44 × 44 px`)
  - `lg`: `1024 px` (layout de lección con columna lateral; noticias en 2 columnas)
  - `xl`: `1280 px` (máximo 3 columnas en catálogo de materias/cursos; nunca más de 3)

### 5.3 Radios y profundidad

Se usa **jerarquía por superficie y borde de `1 px`**, no sombras pesadas:

- `--radio-sm`: `4px` (badges, etiquetas de código inline, subrayados)
- `--radio-md`: `8px` (botones, campos de texto, bloques `<Clave>` / `<Cuidado>`)
- `--radio-lg`: `12px` (tarjetas de lección, noticia y contenedores de interactivos)
- `--radio-completo`: `9999px` (barras de progreso, píldoras de filtro)
- `--sombra-sm`: solo para menús flotantes y el botón contextual "Subrayar / Nota" (`0 2px 8px oklch(15% 0.02 262 / 0.10)` en claro; `0 4px 14px oklch(5% 0.01 262 / 0.45)` en oscuro). Las tarjetas en reposo **no llevan sombra**.

---

## 6. Estilo de tarjetas y componentes clave

Una sola familia visual para todo el sitio: fondo `--color-superficie`, borde `1px solid var(--color-borde)`, radio `--radio-lg`. La diferencia entre una **tarjeta de lección** y una **tarjeta de noticia** está en su estructura y en la información que priorizan, no en trucos decorativos.

### 6.1 Tarjeta de lección

Sirve para decidir qué estudiar y ver cuánto falta. Muestra secuencia (porque un temario sí tiene orden), duración, estado de progreso y si tiene interactivos.

```text
+-------------------------------------------------------+
| [04]  FP27 · Arquitectura        [ 25 min ]  [Vista]  |  <- fila superior: orden en mono, materia y estado
|                                                       |
| La caché: por qué la memoria rápida es pequeña        |  <- h3 (--texto-lg, peso 600, max 2 líneas)
| Localidad temporal y espacial, aciertos y fallos      |  <- 1 línea breve (--texto-sm, --color-texto-secundario)
| con simulador interactivo.                            |
|                                                       |
| [========------------] 45%         Nivel: Básico      |  <- barra de 4 px (--color-acento) + nivel
+-------------------------------------------------------+
```

- **Estados:**
  - *Sin empezar:* barra vacía (`--color-superficie-alt`), sin badge de estado.
  - *En curso:* barra con porcentaje (`--color-acento`).
  - *Dominada:* badge compacto con ícono de marca y texto "Dominada" (`--color-exito` sobre `--color-exito-suave`).
  - *Borrador:* si `estado: borrador`, pequeña marca discreta `Borrador` en `--color-texto-tenue` para que Howard sepa qué falta revisar.
- **Interacción:** toda la tarjeta es un enlace accesible (`<a>` en el título cubriendo el bloque con `::after` para no anidar controles). Al pasar el cursor, el borde cambia a `--color-borde-fuerte` y la tarjeta sube `2 px` (`transform: translateY(-2px)`). Foco con `outline: 2px solid var(--color-acento); outline-offset: 2px`.

### 6.2 Tarjeta de noticia

Sirve para escanear rápido sin caer en clickbait ni leer muros de texto. Prioriza **fuente verificable**, **fecha relativa** y **resumen de 2–3 líneas**, seguido de acciones claras.

```text
+-------------------------------------------------------+
| [Ciberseguridad]   BleepingComputer · Hace 3 h        |  <- etiqueta categoría + fuente y hora
|                                                       |
| Descubren falla crítica en OpenSSH que afecta         |  <- h3 (--texto-lg, peso 600)
| servidores Linux sin parchear                         |
|                                                       |
| El fallo permite ejecución remota bajo ciertas        |  <- resumen propio (2-3 líneas, --texto-base/--texto-sm,
| condiciones de tiempo de espera. Los mantenedores     |     --color-texto-secundario, texto plano)
| publicaron la versión corregida hoy.                  |
|                                                       |
| También en: The Hacker News, Ars Technica             |  <- opcional, solo si hubo duplicados agrupados
| ----------------------------------------------------- |
| [Guardar]  [Convertir en apunte]     Leer en fuente ↗ |  <- acciones secundarias izq. / enlace externo der.
+-------------------------------------------------------+
```

- **Reglas de la tarjeta de noticia:**
  - **Imagen de la propia fuente (G-45/G-46):** solo la que publica la fuente en su feed u `og:image`, enlazada a su origen (no se copia), en 16:9 con `width`/`height` fijos, `loading="lazy"` y crédito visible ("Imagen: <fuente>"). Si falla, la tarjeta queda sin imagen. Nada de imágenes de banco ni miniaturas armadas por nosotros.
  - **Contraste de fuentes (G-46):** etiqueta de estado (`Las fuentes coinciden`, `difieren`, `se contradicen`, `Una sola fuente`) con **el mismo estilo neutro para todos** (borde `--color-borde-fuerte`, texto `--color-secundario`): ningún estado lleva color de éxito, aviso o error, porque no se juzga. Secciones "Qué se sabe", "En qué difieren" (versiones en columnas iguales), "Qué no está confirmado", "Cómo lo cuenta cada fuente" y "Para pensar" plegable (`<details>`), con la tipografía de `.prosa`.
  - **Texto plano garantizado:** título y resumen nunca interpretan HTML del feed.
  - **Botones de acción:** `Guardar` alterna estado con `aria-pressed="true"` (relleno `--color-acento-suave`, texto `--color-acento`); `Leer en la fuente` abre en pestaña nueva con `rel="noopener noreferrer"` y lleva el ícono `↗` solo para indicar enlace externo.

### 6.3 Bloques dentro de lección (`GUIA-LECCIONES.md`)

- **`<Clave>`:** fondo `--color-acento-suave`, borde izquierdo de `3 px` en `--color-acento`, radio `--radio-md`, padding `--espacio-4`.
- **`<Cuidado>`:** fondo `--color-aviso-suave`, borde izquierdo de `3 px` en `--color-aviso`, radio `--radio-md`, padding `--espacio-4`.
- **`<Pregunta>`:** tarjeta con borde `--color-borde`, opciones como botones de ancho completo con área táctil ≥ `44 px`; al responder, marca correcta en `--color-exito` / `--color-exito-suave` o incorrecta en `--color-error` / `--color-error-suave` y despliega la explicación debajo sin saltar el scroll.
- **`<Interactivo>` y `<Animacion>`:** marco dedicado con fondo `--color-superficie-alt`, borde `1px solid var(--color-borde)`, barra superior mínima con título del simulador, botón "Reiniciar" y, si tiene animación continua, botón "Pausar / Reanudar".
- **`<Video>`:** carátula estática en relación `16:9` con título, canal, rango de minutos (`3:20 – 9:45`) e idioma si es en inglés; el `iframe` de `youtube-nocookie.com` solo se monta al hacer clic.

---

## 7. Reglas de movimiento

El movimiento existe para **explicar conceptos** (un dato viajando del registro a la ALU, una petición HTTP, un límite de decisión en ML) y **confirmar acciones del usuario**. Nunca para adornar la entrada de texto estático.

1. **Solo propiedades compuestas por GPU:** únicamente `transform` y `opacity`. Prohibido animar `width`, `height`, `top`, `left`, `margin` o `box-shadow`.
2. **Nada de apariciones genéricas al hacer scroll:** las tarjetas, párrafos y encabezados no se desvanecen ni se deslizan al entrar en pantalla. El texto se lee de inmediato.
3. **ScrollTrigger solo para explicaciones paso a paso:** reservado a componentes `<Animacion>` donde avanzar el scroll avanza etapas de un diagrama técnico (por ejemplo, el ciclo fetch-decode-execute), siempre con botones "Anterior / Siguiente" para usarlo sin scroll y con teclado.
4. **Duraciones y curvas estándar:**
   - `--duracion-rapida: 120ms` — hover de botones, foco, activar chips, cambiar un bit (`0 → 1`).
   - `--duracion-base: 220ms` — abrir cajón de notas, voltear tarjeta de repaso, expandir explicación de `<Pregunta>`.
   - `--duracion-lenta: 420ms` — transiciones de etapa dentro de simuladores y diagramas GSAP.
   - `--curva-estandar: cubic-bezier(0.2, 0, 0, 1)` (salida rápida, llegada firme).
   - `--curva-salida: cubic-bezier(0.4, 0, 1, 1)` (elementos que se cierran).
5. **Control de ciclos largos:** cualquier animación que dure más de `5 s` o sea cíclica lleva un botón visible de **Pausar**.
6. **Reducir movimiento (obligatorio):**
   - Respetar `@media (prefers-reduced-motion: reduce)` **y** el ajuste manual del usuario en Ajustes (`html[data-reducir-movimiento="true"]`).
   - Cuando esté activo: las duraciones CSS bajan a `0.01ms`, las tarjetas no se desplazan en hover, y cada interactivo/animación GSAP o Three.js muestra su **versión paso a paso sin movimiento** (estado instantáneo por botones) o vista estática etiquetada. Ningún elemento queda oculto con `opacity: 0`.

---

## 8. Tokens listos para `src/estilos/tokens.css`

Cuando exista P-01, este bloque se copia directamente a `src/estilos/tokens.css` (compatible con Tailwind CSS v4 vía `@theme` o con CSS estándar):

```css
/* ==========================================================================
   PlataformaParaMi · Tokens de diseño (Dirección A: Cuaderno de Ingeniería)
   Fuente de verdad: docs/DISENO.md
   ========================================================================== */

:root {
  color-scheme: light dark;

  /* --- Tipografía --- */
  --fuente-sans: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --fuente-mono: "IBM Plex Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;

  --texto-xs: 0.75rem;
  --texto-sm: 0.875rem;
  --texto-base: 1rem;
  --texto-lg: 1.125rem;
  --texto-xl: 1.375rem;
  --texto-2xl: clamp(1.5rem, 1.25rem + 1vw, 1.875rem);
  --texto-3xl: clamp(1.875rem, 1.45rem + 1.8vw, 2.5rem);

  /* --- Espacios y medidas --- */
  --espacio-1: 0.25rem;
  --espacio-2: 0.5rem;
  --espacio-3: 0.75rem;
  --espacio-4: 1rem;
  --espacio-5: 1.25rem;
  --espacio-6: 1.5rem;
  --espacio-8: 2rem;
  --espacio-12: 3rem;
  --espacio-16: 4rem;

  --ancho-lectura: 42rem;
  --ancho-maximo: 72rem;

  /* --- Radios --- */
  --radio-sm: 4px;
  --radio-md: 8px;
  --radio-lg: 12px;
  --radio-completo: 9999px;

  /* --- Movimiento --- */
  --duracion-rapida: 120ms;
  --duracion-base: 220ms;
  --duracion-lenta: 420ms;
  --curva-estandar: cubic-bezier(0.2, 0, 0, 1);
  --curva-salida: cubic-bezier(0.4, 0, 1, 1);

  /* --- Colores: modo claro (por defecto) --- */
  --color-fondo: #F7F8FA;
  --color-superficie: #FFFFFF;
  --color-superficie-alt: #EDF0F5;

  --color-texto: #141923;
  --color-texto-secundario: #434D5E;
  --color-texto-tenue: #556174;

  --color-borde: #CBD3DF;
  --color-borde-fuerte: #6D7A8F;

  --color-acento: #1652C9;
  --color-acento-hover: #103F9E;
  --color-acento-suave: #E6EEFC;
  --color-sobre-acento: #FFFFFF;

  --color-exito: #156E3E;
  --color-exito-suave: #E5F5EC;
  --color-aviso: #9A4A06;
  --color-aviso-suave: #FEF3E2;
  --color-error: #B91C1C;
  --color-error-suave: #FDECEC;
  --color-info: #0E6278;
  --color-info-suave: #E4F4F8;

  --color-subrayado-amarillo: #FEF08A;
  --color-subrayado-verde: #BBF7D0;
  --color-subrayado-azul: #BFDBFE;
  --color-subrayado-durazno: #FED7AA;

  --sombra-flotante: 0 2px 8px rgba(20, 25, 35, 0.10);
}

/* --- Colores: modo oscuro automático (si el usuario no forzó claro) --- */
@media (prefers-color-scheme: dark) {
  :root:not([data-tema="claro"]) {
    --color-fondo: #0F131A;
    --color-superficie: #161C26;
    --color-superficie-alt: #1E2633;

    --color-texto: #EDF1F7;
    --color-texto-secundario: #B2BDD0;
    --color-texto-tenue: #8F9DB5;

    --color-borde: #2D384B;
    --color-borde-fuerte: #6F7F99;

    --color-acento: #6EA8FE;
    --color-acento-hover: #93BFFF;
    --color-acento-suave: #182B49;
    --color-sobre-acento: #0B1220;

    --color-exito: #4ADE80;
    --color-exito-suave: #122D21;
    --color-aviso: #F5B041;
    --color-aviso-suave: #33240D;
    --color-error: #F87171;
    --color-error-suave: #3A161A;
    --color-info: #5CE1E6;
    --color-info-suave: #102C34;

    --color-subrayado-amarillo: #4A3E0A;
    --color-subrayado-verde: #123824;
    --color-subrayado-azul: #173259;
    --color-subrayado-durazno: #4A2712;

    --sombra-flotante: 0 4px 14px rgba(0, 0, 0, 0.45);
  }
}

/* --- Colores: modo oscuro manual --- */
:root[data-tema="oscuro"] {
  color-scheme: dark;

  --color-fondo: #0F131A;
  --color-superficie: #161C26;
  --color-superficie-alt: #1E2633;

  --color-texto: #EDF1F7;
  --color-texto-secundario: #B2BDD0;
  --color-texto-tenue: #8F9DB5;

  --color-borde: #2D384B;
  --color-borde-fuerte: #6F7F99;

  --color-acento: #6EA8FE;
  --color-acento-hover: #93BFFF;
  --color-acento-suave: #182B49;
  --color-sobre-acento: #0B1220;

  --color-exito: #4ADE80;
  --color-exito-suave: #122D21;
  --color-aviso: #F5B041;
  --color-aviso-suave: #33240D;
  --color-error: #F87171;
  --color-error-suave: #3A161A;
  --color-info: #5CE1E6;
  --color-info-suave: #102C34;

  --color-subrayado-amarillo: #4A3E0A;
  --color-subrayado-verde: #123824;
  --color-subrayado-azul: #173259;
  --color-subrayado-durazno: #4A2712;

  --sombra-flotante: 0 4px 14px rgba(0, 0, 0, 0.45);
}

/* --- Reducir movimiento (sistema o ajuste manual) --- */
@media (prefers-reduced-motion: reduce) {
  :root {
    --duracion-rapida: 0.01ms;
    --duracion-base: 0.01ms;
    --duracion-lenta: 0.01ms;
  }
}

:root[data-reducir-movimiento="true"] {
  --duracion-rapida: 0.01ms;
  --duracion-base: 0.01ms;
  --duracion-lenta: 0.01ms;
}
```

---

## Lectura larga (diciembre 2026)

Ajuste pedido por Howard: el contenido estaba bien, pero la lectura cansaba en sesiones de horas.

- **Tipografía de prosa** (`src/estilos/prosa.css`, clase `.prosa`): lecciones e índices de materia a 17 px en celular y 18 px en computadora, interlineado 1.72 y renglones de 68 caracteres como máximo. Los títulos de sección llevan una pestaña de cobalto sobre una línea fina, como el separador de una libreta; las listas recuperan viñetas y números, y el código en línea va en un recuadro suave. Los interactivos dentro de la lección conservan su tamaño de interfaz.
- **Paleta más suave:** el claro baja el blanco puro a un gris papel (`#F2F3F0` / `#FAFAF8`) y el oscuro baja el contraste del texto de 17:1 a 13:1 (`#D9DEE6` sobre `#16191E`) para no deslumbrar de noche. Todos los pares de texto siguen arriba de 4.5:1.
- **Tamaño de letra en Ajustes:** Normal, Grande (112.5 %) o Muy grande (125 %). Se guarda en las preferencias y entra al respaldo.

---

## Marco general y controles reutilizables (G-41 · diciembre 2026)

Extiende el cuidado de lectura larga al marco común y a los controles compartidos de toda la plataforma:

- **Navegación móvil para el pulgar:** en pantallas `< 768 px` (`md`), el encabezado se compacta a una sola fila (marca enlazada al inicio + acceso rápido a Buscar) y `<nav aria-label="Principal">` pasa a una barra inferior fija con desplazamiento horizontal suave, íconos de trazo uniforme (`1.75 px`), área táctil `≥ 44 px` y respeto de `safe-area-inset-bottom` y `prefers-reduced-transparency`. En escritorio (`≥ 768 px`), las 7 secciones viven en una sola fila superior.
- **Pie de página de herramientas:** reúne el aviso de almacenamiento local en el navegador y enlaces directos a las utilidades de estudio (`/buscar/`, `/repasar/`, `/practicar/`, `/progreso/`, `/carrera/`, `/glosario/`).
- **Sistema de controles en `src/estilos/ui.css`:** clases semánticas reutilizables en `@layer components` (`.btn`, `.btn-primario`, `.btn-secundario`, `.btn-fantasma`, `.btn-peligro`, `.enlace`, `.campo`, `.etiqueta-campo`, `.ayuda-campo`, `.tarjeta`, `.tarjeta-interactiva`, `.insignia`, `.chip`, `.estado-vacio`) y el componente `<EstadoVacio />`. Todo medido en `rem`/`em` para escalar con el tamaño de letra de Ajustes.
- **Microinteracciones sobrias:** respuesta táctil `:active { transform: scale(0.97) }` con curva `cubic-bezier(0.23, 1, 0.32, 1)` (`--curva-salida-rapida`), elevación `-2 px` en `.tarjeta-interactiva` solo bajo `@media (hover: hover) and (pointer: fine)` y desactivada con `prefers-reduced-motion` o `[data-reducir-movimiento="true"]`. Solo se animan `transform` y `opacity`.

---

## Página de lección (G-41 · PR 2/6 · diciembre 2026)

- **Columna de lectura intacta (`68ch`):** la rejilla de escritorio (`lg:grid-cols-[minmax(0,var(--medida-lectura))_16.5rem]`) reserva siempre el ancho completo `--medida-lectura` para el artículo; el panel lateral solo sostiene el índice **Contenido** (`lg:sticky lg:top-24`), con un enlace rápido a los apuntes.
- **Índice "Contenido" plegable en móvil y fijo en escritorio:** usa un único `<nav aria-label="Contenido de la lección">` con `<details>` cerrado por defecto en `< 1024 px` para que el texto empiece arriba del pliegue, y abierto automáticamente en escritorio mediante `matchMedia('(min-width: 64rem)')`.
- **Panel de Apuntes sin robar ancho:** `<Anotaciones />` vive debajo de la lección (tras `Fuentes` y `Anterior / Siguiente`), conservando el ancho de lectura intacto en escritorio y evitando saturar el inicio en celular. La barra flotante de selección (`Subrayar` / `Nota`) se posiciona en `bottom-20 md:bottom-5` sobre la barra móvil y usa primitivas `.btn`.
- **Barra de avance discreta:** `<progress>` estilizado a `0.25rem` (4 px) de altura fijo bajo el encabezado con etiqueta `sr-only` ("Avance de lectura") para mantener accesibilidad y liberar ~50 px de altura útil.
- **Objetivos, Fuentes y navegación contigua:** `Objetivos` y `Fuentes` adoptan el tamaño e interlineado de `.prosa`; al pie de cada lección (materias y ruta) se muestra navegación `← Anterior` y `Siguiente →` en tarjetas interactivas.
- **Bloques de lección unificados:** `<Clave>`, `<Cuidado>` (con `--color-aviso` y `--color-aviso-suave`), `<Pregunta>`, `<Tarjetas>`, `<Recurso>` y `<Video>` reutilizan `.tarjeta`, `.btn` y `.enlace`.

---

## Inicio, Materias, índice de materia y Ruta (G-41 · PR 3/6 · diciembre 2026)

- **Inicio (`/`) legible en 5 segundos sin parecer tablero SaaS:** franja superior `Hoy te toca` con borde cobalto a la izquierda destacando la siguiente lección, las tarjetas de hoy y la racha sin tarjetas KPI decorativas; `Tu avance` pasa de una columna vertical larga a una rejilla compacta de 2–3 columnas con barras finas (`0.375rem`) y números tabulares (`tabular-nums`); `Noticias del día` y `Cursos que cierran pronto` se ordenan en una rejilla 2:1 en escritorio.
- **Catálogo de Materias (`/materias/`):** atajos por bloque en `.chip` arriba, botón hacia `/carrera/` y tarjetas `.tarjeta-interactiva` en rejilla adaptable (1/2/3 columnas) mostrando la clave en `IBM Plex Mono` encima del nombre de cada materia.
- **Índice de materia (`/materias/<clave>/`):** barra superior con regreso a Materias, insignias de clave y conteo de lecciones, y accesos directos a `Repasar tarjetas` y `Practicar examen`; las lecciones aparecen como tarjetas numeradas con su `Avance: N %` en insignia monoespaciada y el temario en una tarjeta ordenada.
- **Ruta (`/ruta/` y `/ruta/proyectos/<proyecto>/`):** barra superior de `.chip` para saltar a cada camino y a `Proyectos puente`; etapas claras con tarjetas de lección interactivas o en estado `Próximamente`, y proyectos puente en rejilla de 2 columnas.

---

## Repasar, Practicar, Progreso, Carrera y Glosario (G-41 · PR 4/6 · diciembre 2026)

- **Progreso (`/progreso/`):** se corrige el desbordamiento horizontal móvil (antes `614 px` en `375 px` por hijos de rejilla sin `min-w-0`), conteniendo el calendario de 12 semanas y la tabla de dominio por lección dentro de sus contenedores desplazables con `tabular-nums`, `.tarjeta`, `.campo` y `.insignia`.
- **Repasar (`/repasar/`):** tarjeta de repaso más amplia (`p-6 sm:p-8`) con separación limpia entre frente y reverso, `.btn-primario` para revelar y rejilla de 4 botones `.btn-secundario` para calificar FSRS.
- **Practicar (`/practicar/` y `/practicar/<materia>/`):** catálogo de exámenes en rejilla de `.tarjeta-interactiva` con conteo monoespaciado de preguntas; en `ExamenPractica.tsx` se unifican selector de cantidad y tiempo con `.chip`, acciones con `.btn` y resultados con tablas desplazables seguras.
- **Carrera (`/carrera/`):** atajos `.chip` por bloque, tarjetas unificadas para bases transversales, temarios propuestos, materias aprobadas y notas.
- **Glosario (`/glosario/`):** filtros con `.campo` y `.etiqueta-campo`, índice alfabético en `.chip` monoespaciados, tarjetas con insignia de grupo y estado vacío `.estado-vacio`.

---

## Cursos, Apuntes, Buscar, Ajustes y Sin conexión (G-41 · PR 5/6 · diciembre 2026)

- **Cursos y becas (`/cursos/`):** filtros en `.tarjeta` con `.campo` y `.etiqueta-campo`; tarjetas de catálogo con insignia de tipo, fecha de cierre en `--color-aviso` y fecha de comprobación discreta al pie.
- **Apuntes (`/apuntes/`) y Buscar (`/buscar/`):** formularios unificados en `.tarjeta` con `.campo`, `.btn-primario` / `.btn-secundario` y conteos en `tabular-nums`.
- **Ajustes (`/ajustes/`):** secciones en `.tarjeta`, selectores táctiles de `Tema` y `Tamaño de letra` en rejilla adaptable (con vista previa real del tamaño), respaldo con `.btn-primario` / `.btn-secundario` y borrado con `.btn-peligro`.
- **Sin conexión (`/sin-conexion/`):** usa el componente compartido `<EstadoVacio />`.
- **Alcance con G-46:** `/noticias` se deja intacto para el PR de contraste e imágenes (G-46) del chat de contenido.

---

## Interactivos a 360 px en Grande y Muy grande (G-41 · PR 6/6 · diciembre 2026)

- **Auditoría completa de las 84 páginas con `<astro-island>`** a `360 px` de ancho, claro y oscuro, en `tamanoLetra = "grande"` (112.5 %) y `"muy-grande"` (125 %):
  - Se detectaron y corrigieron desbordamientos reales en `LeanCanvas` (422 px), `EditorWeb` (413 px), `AsistenteNormalizacion` (723 px) y `CalculadoraNube` (583 px).
- **Contención defensiva en `src/estilos/ui.css`:** `astro-island` y sus `select`, `input` y `textarea` aplican `max-width: 100%; min-width: 0;` para impedir que textos largos de `<option>` o grillas sin `min-w-0` rompan el ancho móvil cuando Howard sube el tamaño de letra.
- **Unificación de controles:** los interactivos corregidos (`LeanCanvas`, `EditorWeb`, `AsistenteNormalizacion`, `CalculadoraNube`) y los paneles de PR 4 (`PanelProgreso`, `ExamenPractica`, `BuscadorGlosario`) usan las primitivas compartidas `.btn`, `.campo`, `.chip` y `.tarjeta`.






