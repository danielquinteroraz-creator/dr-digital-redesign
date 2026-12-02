# Dr. Digital

Sitio estático en inglés británico. No requiere compilación ni dependencias en producción.

## Estructura

- Las páginas principales, legales, de confirmación y de error están en la raíz.
- `insights/` contiene los dos artículos.
- `assets/site.css` contiene los estilos. `assets/brand/` incluye el PNG original y sus variantes, y `assets/fonts/` contiene las fuentes locales y sus licencias.
- Tipografía local en WOFF2 con licencias OFL. Unbounded variable para titulares, Figtree variable para lectura y Geist Mono 400 y 500 para etiquetas y cifras.
- `js/config.js` contiene teléfono, horario, plazo de respuesta e interacciones. Al cambiar el teléfono, actualiza también el HTML de respaldo y los datos estructurados. Si editas un bloque JSON-LD, recalcula su hash CSP de `_headers` con SHA-256 en Base64 sobre el contenido exacto del bloque.
- La cita publicada está en la home y en Work. La lista `testimonials` de `js/config.js` queda reservada para testimonios futuros con permiso y atribución confirmados.
- `reference/` conserva los materiales de origen. Exclúyelo del paquete público.

## Vista local

Abre `index.html` directamente o sirve la raíz con un servidor HTTP estático. Los formularios funcionan con Netlify Forms en el sitio desplegado. La vista local permite comprobar la validación.

## Netlify

1. Prepara una carpeta de publicación con los HTML, `insights/`, `assets/`, `js/`, `_headers`, `_redirects`, `robots.txt`, `sitemap.xml` y `site.webmanifest`.
2. Publica esa carpeta por carga manual o úsala como directorio de publicación. Deja vacío el comando de compilación.
3. Habilita la detección de formularios en Netlify, vuelve a desplegar y verifica una presentación de prueba por cada formulario. Configura el destinatario de las notificaciones si corresponde.
4. Confirma los datos de contacto, los perfiles sociales y las prácticas de privacidad con el cliente antes de conectar el dominio. La edición de privacidad describe el sitio nuevo y requiere confirmar los procesos reales de la empresa y sus proveedores.
5. Si sustituyes un recurso en `assets/`, usa un nombre nuevo o añade una versión a su URL. Las cabeceras dan a esos archivos un año de caché.


## Vista previa

Mientras el sitio sea una propuesta, `_headers` envía `X-Robots-Tag: noindex, nofollow` para que los buscadores no lo indexen. Quita esa línea cuando el sitio sustituya a www.thedrdigital.com.
