# Alquileres, versión nueva: archivos de trabajo

## Reglas

- La app actual (raíz del repositorio) no se toca. Todo va a `../nueva/`.
- No subas datos reales, copias JSON ni claves: este repositorio es público.
- Tras cambiar algo, sube el número de la caché en `monta.py` (`alquileres-3d-v…`).
- `../nueva/index.html` se genera. Cambia estos archivos, no ese.

## Cambiar textos, pantallas o estilo

1. Edita `interfaz.js` (pantallas), `estilo.css` (aspecto), `escenario.js` (fondos y casa abierta) o `rueda.js` (paso de pantalla con el ratón).
2. `python3 monta.py`

## Cambiar los paisajes

1. `npm install` y `pip install pillow`. Hace falta Chrome (variable `CHROME` si no está en `/usr/bin/google-chrome`).
2. Edita `paisajes.js` (Madrid, La Concha, surfistas) o `modelos.js` (los dos edificios, las torres, los montes). Cada vista tiene su encuadre en `COMP`: `s` es la posición horizontal en pantalla (0 a 1), luego la distancia y el tamaño.
3. Prueba rápida, a media resolución: `node dibuja.mjs prueba .5 madrid.pc,donostia.movil d,n1`
4. Final: `node dibuja.mjs dibujos 1 madrid.pc,donostia.pc,todas.pc,madrid.movil,donostia.movil,todas.movil,capas d,n1,n0`
5. `python3 empaqueta.py` y `python3 monta.py`

`d` es de día, `n1` de noche con todas las ventanas encendidas y `n0` con todas apagadas. La app mezcla las dos según los meses cobrados. `empaqueta.py` necesita todas las vistas de una vez, porque también calcula dónde está cada ventana.

## Movimiento (vídeos cortos)

- La portada pone un vídeo en bucle de 8 segundos encima del dibujo de día. Están en `../nueva/vid/`.
- No tiene sonido. Se pausa al bajar y se quita si el aparato va justo (`vida()` en `escenario.js`).
- Lo que se mueve se apunta en `VIDA` (`paisajes.js`). Todo debe volver a su sitio al acabar el bucle.
- Si cambias un paisaje, rehaz también su vídeo: `node mueve.mjs madrid.pc,madrid.movil`. Hace falta `ffmpeg`. Tarda unos 5 minutos por vídeo.
- Si cambian las imágenes, cambia el nombre de la carpeta (`img10`) en `escenario.js`, `empaqueta.py` y `monta.py`. Así nadie ve las antiguas guardadas.

## Qué hay en cada vista

- `todas`: calle y parque neutros, sin nada de Madrid ni de Donosti.
- `madrid`: avenida con coches a la izquierda, dos torres inclinadas y cuatro torres. El estadio, detrás de la casa.
- `donostia`: paseo en dos franjas (baldosa clara y camino de tierra), barandilla, dos columnas (una con reloj), bancos y tamarindos. Igueldo a la izquierda, la isla en medio y Urgull detrás de la casa.
- Al pie de Igueldo hay un mirador inventado. La escultura de Chillida no se reproduce porque es una obra con derechos.
