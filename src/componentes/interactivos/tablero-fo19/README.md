# Datos del tablero de FO19

1. Descargar **ITER Aguascalientes (CSV)** del [Censo de Población y Vivienda 2020](https://www.inegi.org.mx/programas/ccpv/2020/). El JSON conserva el enlace al ZIP y la fecha de descarga.
2. Del archivo `conjunto_de_datos_iter_01CSV20.csv`, conservar `ENTIDAD = 01`, `LOC = 0000` y `MUN ≠ 000`. La fila estatal sirve para conciliar los totales, pero no entra en el tablero.
3. Unir las claves textuales `ENTIDAD` y `MUN` para mantener los ceros iniciales. Usar `NOM_MUN` como nombre. Convertir `POBTOT` y `TVIVHAB` de texto a entero y comprobar que hay 11 claves únicas.
4. Comparar las sumas de municipios con la fila estatal: 1,425,607 personas y 386,671 viviendas habitadas. Cargar los once registros en el JSON local. La razón estatal divide estas dos sumas.

El tablero usa datos del INEGI con fines didácticos bajo sus [términos de uso](https://www.inegi.org.mx/inegi/terminos.html). La razón es un cálculo del tablero que divide población total entre viviendas habitadas. Puede diferir de los indicadores oficiales de ocupantes por vivienda particular.
