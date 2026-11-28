# Estudio · Plataforma de cursos interactivos

Sitio estático (HTML + CSS + JS puro, sin build) para estudiar varios cursos con:

- **Módulos por nivel** (🌱 Principiante · 🚀 Intermedio · 🧠 Experto)
- **Conceptos** con explicación y ejemplos de código
- **Laboratorios interactivos** (AI Engineer) y **ejercicios autocorregidos** (Python)
- **Código Python ejecutable en el navegador** (Pyodide, se descarga la primera vez que ejecutas)
- **Glosario** con términos subrayados dentro de las lecciones
- **Quizzes** por módulo (80 % = módulo dominado 🏆)
- **Progreso** guardado en el navegador, con exportar/importar
- En el celular se ve como app (tabs inferiores, instalable como PWA)

Cursos actuales: **AI Engineer** (9 módulos) y **Python** (11 módulos). Próximamente: Docker y Flutter.

## Correr en local

```bash
cd ai-engineer-guide
python3 -m http.server 8080
# abre http://localhost:8080
```

> Necesitas servirlo por http (no doble clic) porque los cursos se cargan como archivos aparte.
> Ejecutar Python requiere internet la primera vez (descarga Pyodide desde jsDelivr); después queda en caché.

## Estructura

```
index.html
css/styles.css
js/registry.js        # LISTA DE CURSOS, niveles y cursos "próximamente"
js/app.js             # router, vistas, glosario, quizzes, progreso
js/widgets.js         # laboratorios interactivos del curso AI Engineer
js/pyrunner.js        # Python en el navegador + ejercicio autocorregido
courses/
  ai-engineer/  course.js  glossary.js  quizzes.js
  python/       course.js  glossary.js  quizzes.js
sw.js, manifest.webmanifest, icons/
```

## Agregar un curso nuevo (ej. Docker)

1. Crea `courses/docker/course.js`:

```js
registerCourse({
  id: "docker",
  title: "Docker",
  icon: "🐳",
  colors: ["#2496ed", "#22d3ee"],
  tagline: "Contenedores, imágenes, Compose y despliegue.",
  description: "Descripción larga que aparece en la página del curso.",
  runnable: false,            // true solo si los ejemplos son Python ejecutable
  modules: [
    {
      id: "d1", num: 1, level: "principiante",   // principiante | intermedio | experto
      icon: "📦", colors: ["#2496ed", "#60a5fa"],
      title: "Contenedores e imágenes",
      short: "Qué es un contenedor, imágenes, capas y docker run.",
      widget: null,           // nombre de un laboratorio en WIDGETS, o "py" + lab
      concepts: [
        {
          title: "¿Qué es un contenedor?",
          body: `<p>Explicación con <strong>HTML</strong>.</p>`,
          code: { lang: "bash", src: `docker run --rm -it python:3.12 python` }
        }
      ]
    }
  ]
});
```

2. (Opcional) `courses/docker/glossary.js` y `courses/docker/quizzes.js` con el mismo formato que los de Python:

```js
registerCourse({ id: "docker", glossary: [
  { term: "Imagen", module: "d1", match: ["imagen", "imágenes"], related: [], def: "Plantilla de solo lectura…" }
]});

registerCourse({ id: "docker", quizzes: {
  d1: [ { q: "¿…?", options: ["Correcta", "Distractor"], correct: 0, concept: 0, explain: "Por qué." } ]
}});
```

3. Agrega `"docker"` a `COURSE_LIST` en `js/registry.js` (y quítalo de `UPCOMING`).

### Ejercicio autocorregido de Python

Un módulo con `widget: "py"` necesita un `lab`:

```js
lab: {
  title: "Nombre del ejercicio",
  prompt: `<p>Enunciado en HTML</p>`,
  starter: `def suma(a, b):\n    pass\n`,
  tests: `check(suma(2, 3) == 5, "suma(2, 3) == 5")`,   // check(condición, mensaje)
  hint: "Pista en HTML",
  solution: `def suma(a, b):\n    return a + b\n`
}
```

En los ejemplos de conceptos, `code: { lang: "python", run: false, ... }` oculta el botón ▶ Ejecutar (útil para código con hilos, red o archivos del sistema que no corre en el navegador). `asyncio.run(main())` sí funciona: se adapta automáticamente.

## Publicar

**GitHub Pages**

```bash
git init && git add . && git commit -m "feat: plataforma de estudio"
gh repo create estudio --public --source=. --push
# Settings → Pages → Deploy from branch → main / (root)
```

**Homelab (Docker + Nginx)**

```bash
docker run -d --name estudio --restart unless-stopped \
  -p 8088:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine
```

Exponlo con HTTPS (Cloudflare Tunnel, Tailscale, Caddy…) para poder instalarlo como app.

> Si cambias archivos, sube la versión de `CACHE` en `sw.js` para que los dispositivos descarguen la nueva versión.
