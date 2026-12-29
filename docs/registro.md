# Registro de diseño · 20 de diciembre de 2026

**Pliego Listo** · React Native con Expo · Día 33 desde el 17 de noviembre de 2026, según America/Lima. Repositorio [GianSandoval5/pliego_listo](https://github.com/GianSandoval5/pliego_listo).

El taller necesita saber si un pedido se puede cortar en menos hojas sin cambiar el tamaño de las piezas. El resultado verificable son coordenadas y un archivo SVG por hoja. La comparación se limita a bandas rectangulares. No estima un impacto ambiental ni garantiza el óptimo matemático.

## Referencias

- [Comisión Europea · envases y prevención de residuos](https://environment.ec.europa.eu/topics/waste-and-recycling/packaging-waste_en). Inspiró la pregunta sobre el material utilizado antes de imprimir.
- [gLabels Qt · proyecto abierto](https://github.com/j-evins/glabels-qt/wiki). Contexto sobre etiquetas y tarjetas. Aquí el alcance es comparar disposiciones y llevar el avance por hoja. El código, el algoritmo implementado y la interfaz se escribieron para este caso.
- [W3C · sistemas de coordenadas de SVG](https://www.w3.org/TR/SVG2/coords.html). La guía relaciona el tamaño físico en mm con un `viewBox` numérico del mismo tamaño.
- [Expo FileSystem](https://docs.expo.dev/versions/latest/sdk/filesystem/) y [Sharing](https://docs.expo.dev/versions/latest/sdk/sharing/). Se escribe en caché antes de abrir el diálogo del sistema.
- [Data API de MobileLab](https://github.com/GianSandoval5/MobileLab/blob/master/docs/data-api.md). CRUD por HTTP con documentos persistentes y semillas independientes.

## Diferenciación

Se revisaron los repositorios accesibles y las entregas recientes Tinta Clara, Casa en Capas, Gramo y Gota y Ala de Patio. Se reservó el tema de imposición de etiquetas, giros, contornos SVG y control del corte. Evitar repetir ese conjunto en la próxima entrega.

## Evidencias visuales

Las cinco capturas de [media](media/) proceden de Expo Web en Chromium a 412 × 915 píxeles CSS, con datos ficticios y una instancia local temporal de MobileLab. La portada es una composición promocional generada a partir de la vista de guía. La prueba en navegador comprobó el CRUD, dos descargas SVG de 19 y 5 contornos y anchos adicionales de 320 y 800 píxeles. No se hizo una impresión física.
