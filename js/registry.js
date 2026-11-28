/* =========================================================
   Registro de cursos.
   Para agregar un curso:
   1. Crea la carpeta courses/<id>/ con course.js (y opcional glossary.js, quizzes.js)
   2. Agrega el id a COURSE_LIST.
   ========================================================= */
window.COURSE_LIST = ["ai-engineer", "python"];

// Cursos anunciados (se muestran como "Próximamente")
window.UPCOMING = [
  { title: "Docker", icon: "🐳", tagline: "Contenedores, imágenes, Compose y despliegue en tu homelab." },
  { title: "Flutter", icon: "💙", tagline: "Apps multiplataforma con Dart y widgets." },
];

window.LEVELS = {
  principiante: { label: "Principiante", icon: "🌱" },
  intermedio: { label: "Intermedio", icon: "🚀" },
  experto: { label: "Experto", icon: "🧠" },
};

window.COURSES = {};
// Cada archivo de un curso llama a registerCourse; las partes se combinan por id.
window.registerCourse = function (part) {
  window.COURSES[part.id] = Object.assign(window.COURSES[part.id] || {}, part);
};
