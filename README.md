# La Mixtequita · El sabor de la tierra del sol

Prototipo navegable del sitio web de **La Mixtequita**, nevería artesanal de Huajuapan de León, Oaxaca. Hecho con HTML, CSS y JavaScript, sin dependencias, listo para GitHub Pages.

## Vistas

| Dirección       | Vista                                                     |
|-----------------|-----------------------------------------------------------|
| `#inicio`       | Portada con carrusel de productos                         |
| `#menu`         | Elige tu sabor y tu tamaño, añadir al pedido              |
| `#nosotros`     | Misión y visión                                           |
| `#contacto`     | Formulario con validación y mensaje de éxito              |
| `#pedido`       | Mi pedido: lista, eliminar y total                        |
| `#confirmacion` | Confirmación después de "Pagar ahora" (simulado)          |

El carrito se guarda en el navegador (localStorage), así que se conserva entre vistas y recargas.

## Estructura

```
index.html        estructura y vistas
css/styles.css    estilos (mobile-first: 760px tablet, 1100px escritorio)
js/app.js         datos de sabores y tamaños, navegación, carrito, formulario
fonts/            Sniglet (400 y 800) y Swis721 en .woff2
img/              logo, favicon y fotos por formato (bola, cono, copa, vaso, extra)
```

## Cómo editar

- **Sabores, tamaños y precios:** arriba de `js/app.js`, en `FLAVORS` y `SIZES`.
- **Agregar un sabor con foto:** guarda la foto como `img/bola/<id>.webp` (y opcional `img/cono/`, `img/copa/`, `img/vaso/`) y agrega `{ id: '<id>', n: 'Nombre', fotos: ['bola', ...] }` a `FLAVORS`.
- **Mezcal:** todavía no tiene fotos. Hay que agregar `img/bola/mezcal.webp`, `img/cono/mezcal.webp`, `img/copa/mezcal.webp` y `img/vaso/mezcal.webp`, y en `FLAVORS` cambiar `fotos: []` por `fotos: ['bola', 'cono', 'copa', 'vaso']`.
- **Redes sociales:** enlaces del `<footer>` en `index.html`.

## Probar en tu computadora

Abre `index.html` con doble clic, o con un servidor local:

```
python -m http.server
```

y entra a http://localhost:8000

## Publicar en GitHub Pages

1. En GitHub crea un repositorio nuevo **público** (por ejemplo `la-mixtequita`).
2. Sube el contenido de esta carpeta (no la carpeta en sí: `index.html` debe quedar en la raíz del repositorio).
3. Ve a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama **main**, carpeta **/ (root)** y da **Save**.
4. En uno o dos minutos el sitio queda en `https://<tu-usuario>.github.io/la-mixtequita/`.
