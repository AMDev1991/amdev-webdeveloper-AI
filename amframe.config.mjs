// Configuración de amframe para el sitio amdev.
// El HTML y el CSS actuales se mantienen intactos: amframe solo los compila a dist/.

const cursos = {
  'html.html': 'HTML guide',
  'css.html': 'CSS guide',
  'javascript.html': 'JavaScript guide',
  'php.html': 'PHP guide',
  'react.html': 'React guide',
  'python-completo.html': 'Complete Python course',
  'cpp-completo.html': 'Complete C++ course',
  'csharp-completo.html': 'Complete C# course',
  'logica-programacion.html': 'Programming logic',
  'python-tutorial.html': 'Python tutorial',
  'python-referencia.html': 'Python quick reference',
};

const courseTitles = Object.fromEntries(
  Object.entries(cursos).map(([file, name]) => [`cursos/${file}`, `${name} | amdev`]),
);

export default {
  site: {
    title: 'amdev | Alex M. Mesa · Web Developer + IA',
    url: 'https://AMDev1991.github.io/amdev-webdeveloper-AI/',
  },

  source: '.',
  out: 'dist',
  pages: ['index.html', 'cursos/*.html'],
  assets: ['assets/**/*'],

  // Modo legacy: las páginas ya son HTML completo, sin layout todavía.
  defaultLayout: '',
  layoutsDir: '_layouts',
  includesDir: '_includes',
  contentDir: '_content',

  locales: ['es', 'en'],
  defaultLocale: 'es',

  i18n: {
    switchClass: 'lang-switch',
    en: {
      titles: {
        'index.html': 'amdev | Web Developer + AI',
        'cursos/index.html': 'Courses | amdev',
        ...courseTitles,
      },
      descriptions: {
        'index.html': 'Alex M. Mesa (amdev): web development and AI integration for businesses. Fast, smart and scalable solutions.',
        'cursos/index.html': 'Free, bilingual reference guides: web development, programming languages and programming logic.',
      },
    },
  },

  // El JS actual cambia el idioma en cliente; en el sitio compilado el idioma ya es estático.
  jsTransforms: [
    {
      ext: '.js',
      find: "setLang(localStorage.getItem('amdev-lang') || 'es', false);",
      replace: 'updateYear();',
    },
  ],
};
