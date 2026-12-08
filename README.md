# Portfolio — Alan Huanca Villaverde

Sitio estático (HTML, CSS y JavaScript, sin dependencias) con la identidad "Red de datos" de Fast Solutions.

## Estructura

```
index.html            Página única con todas las secciones
assets/css/styles.css Estilos (colores y tipografías del manual de marca)
assets/js/main.js     Red de nodos animada en canvas, filtros, menú móvil y animaciones
assets/img/           Pon aquí tu foto
```

## Personalizar

- **Foto:** guarda tu foto cuadrada como `assets/img/alan.jpg`. Reemplaza automáticamente las iniciales "AH" del encabezado.
- **Proyectos:** cada tarjeta es un `<article class="proj">` en `index.html`. El atributo `data-cat` define en qué filtros aparece (`fin`, `saas`, `mobile`, `ia`). El atributo `data-seed` del `<canvas>` cambia el dibujo de la red.
- **Repositorios:** están en la sección `#github`.

## Ver en local

Abre `index.html` con doble clic en el navegador.

## Publicar gratis

- **GitHub Pages:**
  1. Crea un repositorio, por ejemplo `alanhuanca.github.io`.
  2. Sube el contenido de esta carpeta.
  3. Activa Pages en Settings › Pages.
- **Vercel o Netlify:** arrastra la carpeta al panel. No necesita build.
