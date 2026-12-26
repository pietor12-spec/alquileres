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
