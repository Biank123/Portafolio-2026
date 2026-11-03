/* =========================================================
   PROYECTOS — edita aquí. Las tarjetas y los detalles se
   generan solos a partir de esta lista.

   Campos:
   - id:       identificador corto, sin espacios (se usa en la URL: #proyecto-id)
   - title:    nombre del proyecto
   - summary:  una línea para la tarjeta
   - type:     "Proyecto propio" | "Mantención" | "Mejoras" | lo que quieras
   - role:     "Individual" | "Colaboración" | "En equipo"
   - time:     tiempo aproximado de desarrollo
   - stack:    lista de tecnologías
   - about:    qué es (párrafo)
   - did:      lista de cosas que hiciste
   - learned:  lo que aprendiste
   - images:   rutas a imágenes, ej. ["assets/proyectos/salmon-1.jpg"] (vacío = espacio reservado)
   - demo:     enlace para ver el proyecto (null si no hay)
   - repo:     enlace al repositorio (null si no corresponde, ej. código privado)
   ========================================================= */
window.PROJECTS = [
  {
    id: "salmon",
    title: "Salmón Atlántico",
    summary: "Experiencia 3D interactiva para recorrer la anatomía de un salmón.",
    type: "Mejoras",
    role: "Colaboración",
    time: "~3 semanas",
    stack: ["three.js", "javascript", "html", "css"],
    about: "Una experiencia 3D en el navegador para explorar un salmón: nada, reacciona al mouse y se puede \"diseccionar\" por cortes, cada uno con su ficha.",
    did: [
      "Animación de nado y burbujas que siguen al cursor.",
      "Pantalla de carga con frases mientras se genera el modelo.",
      "Ajustes de encuadre y textos para que funcione bien en móvil.",
      "Optimización de texturas y sombras para que cargue más rápido.",
    ],
    learned: "A trabajar con three.js, a cuidar el rendimiento en móviles y a llevar un registro de cambios ordenado en cada versión.",
    images: [],
    demo: "#",
    repo: "#",
  },
  {
    id: "tareas",
    title: "Gestor de tareas",
    summary: "Ejemplo: app para organizar tareas por proyecto y prioridad.",
    type: "Proyecto propio",
    role: "Individual",
    time: "~1 mes",
    stack: ["node", "express", "postgresql", "javascript"],
    about: "Ejemplo: aplicación fullstack con autenticación donde cada usuario crea proyectos y tareas con fechas y prioridad.",
    did: ["API REST con Express.", "Modelo de datos en PostgreSQL.", "Interfaz con filtros y arrastrar para ordenar."],
    learned: "Ejemplo: diseñar una base de datos relacional desde cero y manejar sesiones.",
    images: [],
    demo: "#",
    repo: "#",
  },
  {
    id: "tienda",
    title: "Tienda online",
    summary: "Ejemplo: mantención de un e-commerce existente.",
    type: "Mantención",
    role: "En equipo",
    time: "~4 meses",
    stack: ["php", "mysql", "javascript"],
    about: "Ejemplo: corrección de errores y nuevas funciones en la tienda de un cliente.",
    did: ["Corrección de errores en el carrito.", "Nuevo filtro de productos.", "Mejoras de velocidad en el catálogo."],
    learned: "Ejemplo: leer y entender código que escribió otra persona antes de cambiarlo.",
    images: [],
    demo: "#",
    repo: null,
  },
  {
    id: "clima",
    title: "Panel del clima",
    summary: "Ejemplo: dashboard que consume una API pública.",
    type: "Proyecto propio",
    role: "Individual",
    time: "~1 semana",
    stack: ["javascript", "api rest", "css"],
    about: "Ejemplo: muestra el pronóstico de varias ciudades con gráficos simples.",
    did: ["Consumo de API con fetch.", "Gráficos con canvas.", "Diseño responsive."],
    learned: "Ejemplo: manejar estados de carga y errores de red.",
    images: [],
    demo: "#",
    repo: "#",
  },
  {
    id: "reservas",
    title: "Sistema de reservas",
    summary: "Ejemplo: agenda de horas para un centro deportivo.",
    type: "Proyecto propio",
    role: "En equipo",
    time: "~2 meses",
    stack: ["react", "node", "mongodb"],
    about: "Ejemplo: los usuarios reservan canchas y el administrador gestiona horarios.",
    did: ["Calendario de disponibilidad.", "Panel de administración.", "Envío de correos de confirmación."],
    learned: "Ejemplo: trabajar con Git en equipo, ramas y pull requests.",
    images: [],
    demo: "#",
    repo: "#",
  },
  {
    id: "blog",
    title: "Blog personal",
    summary: "Ejemplo: blog estático con buscador.",
    type: "Proyecto propio",
    role: "Individual",
    time: "~2 semanas",
    stack: ["html", "css", "javascript"],
    about: "Ejemplo: sitio estático donde publico apuntes de lo que voy aprendiendo.",
    did: ["Plantillas de artículos.", "Buscador en el navegador.", "Modo oscuro."],
    learned: "Ejemplo: accesibilidad básica y buenas prácticas de SEO.",
    images: [],
    demo: "#",
    repo: "#",
  },
  {
    id: "inventario",
    title: "Inventario de bodega",
    summary: "Ejemplo: mantención de un sistema interno.",
    type: "Mantención",
    role: "Colaboración",
    time: "~3 meses",
    stack: ["python", "django", "postgresql"],
    about: "Ejemplo: sistema interno para registrar entradas y salidas de productos.",
    did: ["Reportes exportables a Excel.", "Corrección de errores en permisos."],
    learned: "Ejemplo: escribir pruebas antes de tocar código delicado.",
    images: [],
    demo: null,
    repo: null,
  },
  {
    id: "landing",
    title: "Landing para evento",
    summary: "Ejemplo: página de inscripción con animaciones.",
    type: "Proyecto propio",
    role: "Individual",
    time: "~5 días",
    stack: ["html", "css", "javascript"],
    about: "Ejemplo: página de una sola sección con formulario de inscripción.",
    did: ["Animaciones al hacer scroll.", "Formulario con validación."],
    learned: "Ejemplo: trabajar con plazos cortos y priorizar.",
    images: [],
    demo: "#",
    repo: "#",
  },
];
