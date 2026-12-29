# Todo pasa abajo del jacarandá

Sitio con recorrido por scroll: una flor de jacarandá en 3D se desprende y la cámara la sigue durante un domingo de barrio. Al final se arma un plan con actividades.

HTML, CSS y JavaScript, sin framework ni compilación. El recorrido se dibuja con WebGL2 propio.

## Correrlo

```bash
npm run dev   # http://localhost:3000
```

Hace falta un servidor: abrir `index.html` con doble clic no funciona, porque las imágenes se cargan con `fetch`.

## Subirlo a Vercel

1. En Vercel: **Add New → Project** e importá este repositorio.
2. No cambies nada: `vercel.json` ya indica que se sirve la carpeta `public` sin compilar.
3. Con el dominio definido, poné la URL completa en `og:image` (`public/index.html`), por ejemplo `https://tu-dominio.com/img/og.jpg`. Las redes necesitan la dirección absoluta para mostrar la vista previa.

## Dónde está cada cosa

| Archivo                      | Qué hace                                                 |
| ---------------------------- | -------------------------------------------------------- |
| `public/index.html`          | Textos y estructura                                      |
| `public/css/estilos.css`     | Estilos. Colores y formas en `:root`                     |
| `public/js/escenario.js`     | Guion, cámara, capas, vidrio y scroll (Lenis)            |
| `public/js/flor3d.js`        | Modelo y render de la flor                               |
| `public/js/interfaz.js`      | Menú arrastrable y hoja "Tu plan"                        |
| `public/js/plan.js`          | Agenda: actividades, choques de horario y copiar         |
| `public/js/letras.js`        | Títulos, generado por `herramientas/letras.py`           |
| `public/img`, `public/video` | Imágenes y video. Los archivos `-m` son para celular     |

## Ajustes frecuentes

- **Suavidad del scroll:** `lerp` en `escenario.js` (0.075; más bajo es más lento).
- **Recorrido de la cámara:** `CAM`, `HORA`, `PARADAS` y `VUELO`, arriba en `escenario.js`. El primer número de cada punto es la posición de scroll, en pantallas.
- **Actividades:** `AGENDA` en `plan.js`.
- **Ver un momento exacto:** abrí `/#prueba` y usá `__e.ver(11.4)` en la consola.

Si cambiás una imagen, guardala con otro nombre: `/img` y `/video` quedan en caché una semana.

## Alternativas

- Movimiento reducido: sin viento, sin Lenis y con la milonga quieta.
- Sin WebGL2: portada fija y agenda.

## Créditos

Lenis (MIT). Sansita y Asap, de Omnibus-Type (OFL). Las imágenes y el video se generaron con inteligencia artificial y se pintaron por código. El parque, las personas y los horarios son ficticios.
