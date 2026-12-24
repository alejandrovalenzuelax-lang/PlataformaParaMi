# Cómo se escribe una lección

Una lección no es un resumen de un libro: es una experiencia corta (15 a 40 minutos) que deja **una idea bien entendida** y la práctica para no olvidarla.

## Estructura de cada lección
1. **Gancho** (1 párrafo + imagen real): por qué importa, con un ejemplo concreto.
2. **Objetivos** (2 a 4, en el frontmatter; se muestran solos).
3. **Explicación por partes**: bloques cortos. Cada concepto difícil lleva **al menos uno** de: animación, interactivo o diagrama.
4. **Video de apoyo**: 1 o 2, con el minuto de inicio y fin que importa.
5. **Práctica**: 3 a 6 `<Pregunta>` con explicación de cada respuesta (también de las incorrectas).
6. **Tarjetas de repaso**: 4 a 10 `<Tarjetas>` para el repaso espaciado.
7. **Para ir más lejos**: 2 a 5 `<Recurso>` (cursos, documentación, libros gratis).
8. **Fuentes** (en el frontmatter; se muestran al final).

## Componentes
```mdx
<Imagen src="/imagenes/fp27/oblea-silicio.jpg"
        alt="Oblea de silicio con cientos de chips"
        credito="Foto: Autor, CC BY-SA 4.0, Wikimedia Commons" />

<Video youtube="ID_DEL_VIDEO" inicio="3:20" fin="9:45"
       titulo="Cómo funciona la caché" canal="Nombre del canal" />

<Animacion nombre="ciclo-fetch-execute" />      {/* componente en interactivos/ */}
<Interactivo nombre="simulador-cache" />

<Clave>La caché funciona porque los programas repiten y se mueven poco.</Clave>
<Cuidado>Más caché no siempre es más rápido: también tarda más en buscar.</Cuidado>

<Pregunta opciones={["…", "…", "…"]} correcta={1}
          explicacion={["Por qué no", "Por qué sí", "Por qué no"]}>
  ¿Qué tipo de localidad aprovecha recorrer un arreglo en orden?
</Pregunta>

<Tarjetas items={[
  { id: "localidad-temporal", frente: "Localidad temporal", reverso: "Lo que usaste hace poco lo volverás a usar pronto" },
]} />

<Recurso tipo="curso" proveedor="Coursera" gratis certificado="de pago"
         duracion="6 semanas" url="https://…">Nombre del curso</Recurso>
```

Elige un `id` único para cada tarjeta dentro de la lección y consérvalo si corriges el frente o el reverso.

## Imágenes reales
- Fuentes preferidas: **Wikimedia Commons**, **Unsplash**, **Pexels**, documentación oficial con licencia que lo permita, o capturas propias.
- Cada imagen va en `public/imagenes/<materia>/` y se registra en `public/imagenes/creditos.json` con autor, licencia y URL de origen.
- No se usan imágenes sin licencia clara. No se usa una imagen generada por IA en lugar de una foto real de algo que existe.

## Videos
- Solo canales y cursos reconocidos (universidades, freeCodeCamp, CS50, Crash Course, documentación oficial, creadores con trayectoria).
- Se comprueba que el video **existe y es el que se describe** antes de incrustarlo. Nunca inventes un ID.
- Preferir español; si el mejor es en inglés, se dice en la tarjeta.

## Enlaces y recursos
- Cada enlace se abre y se comprueba antes de escribirlo. La CI revisa los enlaces internos en cada PR; los externos salen en el informe semanal de recursos, así que quien revisa el PR abre los nuevos.
- Para cada curso: proveedor, si es gratis, si el certificado cuesta, duración e idioma.

## Precisión
- Cada lección cita sus fuentes (libro, documentación, curso).
- Una IA deja la lección en `estado: borrador`. Solo Howard la cambia a `revisada`.
- Si no estás segura de un dato, no lo escribas: deja `{/* VERIFICAR: … */}` y anótalo en el PR.

## Tono
Español de México, claro y cercano, sin relleno. Frases cortas. Ejemplos de la vida real y de proyectos de software.
