# PlataformaParaMi · Dirección visual y sistema de diseño

Este documento define la identidad visual vigente de **PlataformaParaMi** (**Papel y Pino**, reemplazo completo de la dirección anterior de grises y azul cobalto). Está pensada para sesiones largas de estudio en computadora y en un Android de gama media, tanto de día como de noche.

---

## 1. Direcciones evaluadas en Fase 0 y elección

Se probaron tres direcciones distintas sobre `/materias/fp27/04-aritmetica-y-alu/` en claro y oscuro (`375 px` y `1280 px`):

1. **Papel y Pino *(Elegida)*:** papel lino cálido (`#F5F1E8` / `#FBF9F4`) con acento **Verde Pino Profundo** (`#1B5E4B`) en claro; carbón cálido (`#171613` / `#201E1A`, nunca negro puro) con **Salvia Luminosa** (`#6EC4A7`) en oscuro.
2. **Estudio Terracota y Tinta *(Descartada)*:** arena cálida (`#F6EFEA`) con terracota (`#A83E24`). Descartada porque el acento terracota se acerca demasiado al rojo de error (`#B02230`) y reduce la claridad inmediata en retroalimentación de preguntas y alertas.
3. **Pizarra y Ciruela *(Descartada)*:** piedra fría (`#F3F2F5`) con ciruela (`#6D2E5E`). Descartada porque resulta más fría en sesiones largas y menos orgánica junto a diagramas y notas de estudio.

### Por qué gana Papel y Pino
- **Comodidad en lectura larga:** elimina el deslumbramiento del blanco frío y la fatiga del negro puro; en claro ofrece `14.59:1` (texto sobre fondo) y en oscuro `13.91:1` (marfil cálido sobre carbón).
- **Semántica sin confusión:** el acento pino/salvia se distingue claramente de éxito (verde hoja), error (ladrillo), aviso (ámbar ocre) e información (petróleo).
- **Menos cajas:** prioriza espacio, divisores finos de `1 px` y escala tipográfica por encima de encerrar cada bloque en tarjetas.
- **Sin dependencias extra:** usa únicamente `IBM Plex Sans` e `IBM Plex Mono` ya autoalojadas en `@fontsource`.

---

## 2. Paleta de color y contrastes WCAG 2.1 comprobados

### Modo claro (`:root` / `[data-tema="claro"]`)

| Token | Hex | Uso | Contraste comprobado |
| --- | --- | --- | --- |
| `--color-fondo` | `#F5F1E8` | Lienzo principal (papel lino cálido) | — |
| `--color-superficie` | `#FBF9F4` | Superficies elevadas, barra superior | — |
| `--color-superficie-alt` | `#EAE3D5` | Código, áreas de trabajo, insignias neutras | — |
| `--color-texto` | `#211F1B` | Lectura principal y títulos | `14.59:1` sobre fondo · `15.64:1` sobre superficie |
| `--color-secundario` | `#4E4A42` | Subtítulos, resúmenes | `7.82:1` sobre fondo |
| `--color-texto-tenue` | `#635E54` | Fechas, metadatos, créditos | `5.72:1` sobre fondo |
| `--color-borde` | `#D7CEBE` | Divisores sutiles | Estructural |
| `--color-borde-fuerte` | `#756D5F` | Campos, bordes activos | `4.86:1` sobre superficie (AA UI ≥ 3:1) |
| `--color-acento` | `#1B5E4B` | Enlaces, acción principal, foco, Lectura | `7.26:1` sobre superficie · `6.29:1` sobre acento suave |
| `--color-acento-hover` | `#14493A` | Hover de botón primario | `9.74:1` con `--color-sobre-acento` |
| `--color-acento-suave` | `#DFECE7` | Selección, `<Clave>`, estado activo | — |
| `--color-sobre-acento` | `#FBF9F4` | Texto sobre botón primario | `7.26:1` sobre `--color-acento` |
| `--color-exito` / suave | `#1F6B3B` / `#E2F1E7` | Acierto, Dominio | `6.19:1` sobre superficie · `5.57:1` sobre suave |
| `--color-error` / suave | `#B33226` / `#FCE9E7` | Error, respuesta incorrecta | `5.87:1` sobre superficie · `5.28:1` sobre suave |
| `--color-aviso` / suave | `#995108` / `#FBF0DC` | `<Cuidado>`, fechas límite | `5.65:1` sobre superficie · `5.26:1` sobre suave |
| `--color-info` / suave | `#245A78` / `#E2EEF4` | Información técnica | `7.11:1` sobre superficie · `6.33:1` sobre suave |

### Modo oscuro (`[data-tema="oscuro"]` / `prefers-color-scheme: dark`)

| Token | Hex | Uso | Contraste comprobado |
| --- | --- | --- | --- |
| `--color-fondo` | `#171613` | Lienzo principal (carbón cálido) | — |
| `--color-superficie` | `#201E1A` | Superficies elevadas | — |
| `--color-superficie-alt` | `#2A2722` | Código, áreas de trabajo | — |
| `--color-texto` | `#E7E1D6` | Lectura principal | `13.91:1` sobre fondo · `12.79:1` sobre superficie |
| `--color-secundario` | `#B6AEA0` | Subtítulos, resúmenes | `8.23:1` sobre fondo |
| `--color-texto-tenue` | `#9B9284` | Metadatos, créditos | `5.89:1` sobre fondo |
| `--color-borde` | `#38342D` | Divisores sutiles | Estructural |
| `--color-borde-fuerte` | `#7C7467` | Campos, bordes activos | `3.61:1` sobre superficie (AA UI ≥ 3:1) |
| `--color-acento` | `#6EC4A7` | Enlaces, acción principal, foco, Lectura | `8.02:1` sobre superficie · `6.77:1` sobre suave |
| `--color-acento-hover` | `#8BD3BA` | Hover de botón primario | `10.45:1` con `--color-sobre-acento` |
| `--color-acento-suave` | `#183029` | Selección, `<Clave>`, estado activo | — |
| `--color-sobre-acento` | `#101C18` | Texto sobre botón primario | `8.42:1` sobre `--color-acento` |
| `--color-exito` / suave | `#78D08B` / `#172E1F` | Acierto, Dominio | `8.87:1` sobre superficie · `7.74:1` sobre suave |
| `--color-error` / suave | `#F08A7E` / `#381C1A` | Error, respuesta incorrecta | `6.85:1` sobre superficie · `6.41:1` sobre suave |
| `--color-aviso` / suave | `#EBB45C` / `#332610` | `<Cuidado>`, fechas límite | `8.89:1` sobre superficie · `7.87:1` sobre suave |
| `--color-info` / suave | `#7CC0DD` / `#162B35` | Información técnica | `8.27:1` sobre superficie · `7.30:1` sobre suave |

### Subrayados (P-03)

| Token | Claro | Oscuro |
| --- | --- | --- |
| `--color-subrayado-amarillo` | `#F6E38F` | `#4D4012` |
| `--color-subrayado-verde` | `#C5E8CD` | `#1B3B26` |
| `--color-subrayado-azul` | `#C6DFF2` | `#1C354C` |
| `--color-subrayado-durazno` | `#F8D2B2` | `#4D2C18` |

---

## 3. Tipografía, lectura larga y controles

- **Familias:** `IBM Plex Sans` (interfaz, títulos y prosa) + `IBM Plex Mono` (código, claves de materia, datos tabulares y atajos).
- **Lectura (`.prosa`):** `17 px` (`1.0625rem`) en celular, `18 px` (`1.125rem`) en escritorio, interlineado `1.72` y medida máxima `66ch`. Escala con Normal / Grande (`112.5 %`) / Muy grande (`125 %`).
- **Métricas diferenciadas:** **Lectura** usa barra en `--color-acento` y **Dominio** (`40 %` lectura + `30 %` preguntas + `30 %` tarjetas) usa barra `.barra-dominio` en `--color-exito`, siempre con etiqueta explícita y ayuda accesible con teclado y toque (`.ayuda-metrica`).
- **Diagramas SVG en modo oscuro:** `.prosa img[src$=".svg"]` y `.superficie-diagrama` aplican `--color-superficie-diagrama` (`#F5F1E8` en oscuro) para mantener legibles todos los diagramas sin redibujarlos.
- **Movimiento y seguridad:** solo se animan `transform` y `opacity` (`--duracion-rapida: 140ms`, `--curva-salida-rapida: cubic-bezier(0.23, 1, 0.32, 1)`), respetando `prefers-reduced-motion` y `[data-reducir-movimiento="true"]`. Cero atributos `style` en línea (CSP estricta).
