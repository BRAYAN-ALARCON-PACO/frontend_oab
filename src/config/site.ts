import { FRONTEND_DEV_ORIGIN } from "@/constants/ports";

export type GalleryImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const site = {
  name: 'Unidad Educativa Oscar Alfaro "B"',
  shortName: "UE Oscar Alfaro B",
  motto: "El estudio y el trabajo forjan hombres libres",
  description:
    "Portal académico de la Unidad Educativa Oscar Alfaro “B”, en la zona Puerto Camacho de El Alto, Bolivia. Consulta de notas, asistencia, comunicados y orientación vocacional para familias, docentes y estudiantes.",
  locale: "es_BO",
  lang: "es",
  timezone: "America/La_Paz",
  url: process.env.NEXT_PUBLIC_APP_URL ?? FRONTEND_DEV_ORIGIN,
  loginHref: "/login",
  loginLabel: "Ingresar",
  logo: {
    src: "/images/logo.png",
    alt: 'Escudo de la Unidad Educativa Oscar Alfaro "B": retrato de Oscar Alfaro, un libro abierto y el lema institucional',
    width: 1131,
    height: 1280,
  },
  contact: {
    address: "Zona Puerto Camacho, El Alto, La Paz, Bolivia",
    addressDetail: "[por confirmar: calle y número]",
    phone: "[por confirmar]",
    phoneHref: "",
    email: "[por confirmar]",
    hours: "[por confirmar: turnos mañana y tarde]",
    mapsQuery:
      "Unidad Educativa Oscar Alfaro B Puerto Camacho El Alto Bolivia",
  },
  social: [
    {
      id: "facebook",
      label: "Facebook",
      href: "",
      confirmed: false,
    },
    {
      id: "whatsapp",
      label: "WhatsApp institucional",
      href: "",
      confirmed: false,
    },
  ],
  nav: [
    { href: "#inicio", label: "Inicio" },
    { href: "#nosotros", label: "Nosotros" },
    { href: "#niveles", label: "Niveles" },
    { href: "#portal", label: "Portal" },
    { href: "#calendario", label: "Calendario" },
    { href: "#avisos", label: "Avisos" },
    { href: "#contacto", label: "Contacto" },
  ],
  stats: [
    { id: "estudiantes", value: 1318, label: "estudiantes", confirmed: true },
    { id: "docentes", value: 75, label: "docentes", confirmed: false },
    { id: "niveles", value: 4, label: "niveles", confirmed: true },
    { id: "turnos", value: 2, label: "turnos", confirmed: true },
  ],
  hero: {
    eyebrow: "Unidad Educativa Oscar Alfaro “B” · El Alto",
    title: "Seguimiento académico claro para toda la comunidad.",
    subtitle:
      "Un portal institucional para ver notas, asistencia, comunicados y orientación vocacional. Pensado para familias de Puerto Camacho, docentes y estudiantes — desde el celular o el computador.",
    primaryCta: "Ingresar al portal",
    secondaryCta: "Conocer la institución",
    secondaryHref: "#nosotros",
    floatingCards: [
      { id: "notas", label: "Notas", value: "Trimestre en curso", tone: "celeste" },
      { id: "asistencia", label: "Asistencia", value: "Registro del día", tone: "blanco" },
      { id: "citaciones", label: "Citaciones", value: "Avisos a tutores", tone: "marino" },
    ],
  },
  modules: [
    {
      id: "notas",
      label: "Notas",
      hint: "Calificaciones por trimestre",
      icon: "notebook",
    },
    {
      id: "asistencia",
      label: "Asistencia",
      hint: "Registro diario en el aula",
      icon: "clipboard",
    },
    {
      id: "alertas",
      label: "Alertas",
      hint: "Avisos tempranos a la familia",
      icon: "bell",
    },
    {
      id: "citaciones",
      label: "Citaciones",
      hint: "Convocatorias a tutores",
      icon: "calendar",
    },
    {
      id: "permisos",
      label: "Permisos",
      hint: "Solicitudes desde el celular",
      icon: "file",
    },
    {
      id: "comunicados",
      label: "Comunicados",
      hint: "Anuncios institucionales",
      icon: "megaphone",
    },
    {
      id: "orientacion",
      label: "Orientación vocacional",
      hint: "Test e informe en sexto",
      icon: "compass",
    },
  ],
  about: {
    eyebrow: "Nosotros",
    title: "Una unidad educativa de Puerto Camacho",
    intro:
      "Formamos estudiantes de inicial, primaria, secundaria y técnico medio, en turnos de mañana y tarde. El portal acompaña ese trabajo cotidiano; no reemplaza el diálogo con la familia ni la normativa del Ministerio de Educación.",
    provisionalNote:
      "Misión, visión y valores son texto provisional, pendiente de validación por la dirección.",
    mission: {
      title: "Misión",
      body: "Formar personas íntegras mediante el estudio y el trabajo, con seguimiento cercano al avance académico y al bienestar de cada estudiante. [texto provisional]",
    },
    vision: {
      title: "Visión",
      body: "Ser una unidad educativa de referencia en El Alto, donde las familias acceden con claridad a la información académica y la orientación vocacional fortalece las decisiones de sexto de secundaria. [texto provisional]",
    },
    values: [
      {
        title: "Responsabilidad",
        body: "El estudio y el trabajo como hábito diario. [texto provisional]",
      },
      {
        title: "Cercanía",
        body: "Familia, docente y estudiante en un mismo canal. [texto provisional]",
      },
      {
        title: "Transparencia",
        body: "Información académica clara, sin sustituir documentos oficiales. [texto provisional]",
      },
      {
        title: "Respeto",
        body: "Datos de niñas, niños y adolescentes con acceso según el rol. [texto provisional]",
      },
    ],
  },
  levels: {
    eyebrow: "Oferta educativa",
    title: "Cuatro niveles, dos turnos",
    description:
      "Inicial, primaria, secundaria y técnico medio, en jornada de mañana y de tarde.",
    items: [
      {
        id: "inicial",
        title: "Inicial",
        description: "Primeros años de escolaridad, con seguimiento de asistencia y comunicados a la familia.",
        icon: "sprout",
      },
      {
        id: "primaria",
        title: "Primaria",
        description: "Notas, observaciones y alertas tempranas para acompañar el avance por trimestre.",
        icon: "book",
      },
      {
        id: "secundaria",
        title: "Secundaria",
        description: "Calificaciones, asistencia y, en sexto, el espacio de orientación vocacional.",
        icon: "graduation",
      },
      {
        id: "tecnico",
        title: "Técnico medio",
        description: "Formación técnica junto al plan de secundaria, con el mismo portal académico.",
        icon: "wrench",
      },
    ],
    shifts: ["Turno mañana", "Turno tarde"],
  },
  portal: {
    eyebrow: "Portal académico",
    title: "Cada rol ve lo que le corresponde",
    description:
      "El acceso es con usuario institucional. La información de cada estudiante llega a quien tiene el rol adecuado: familia, docente o administración.",
    roles: [
      {
        id: "tutor",
        label: "Padres y tutores",
        summary: "Notas, asistencia, observaciones, citaciones y permisos desde el celular.",
        points: [
          "Calificaciones por materia y trimestre",
          "Asistencia y observaciones del docente",
          "Citaciones y solicitud de permisos",
          "Comunicados de la unidad educativa",
        ],
        mockupEyebrow: "Vista familiar",
        mockupTitle: "Hoy en el curso de tu hijo",
      },
      {
        id: "docente",
        label: "Docentes",
        summary: "Notas y asistencia en un solo lugar, con alertas para actuar a tiempo.",
        points: [
          "Registro de notas y asistencia",
          "Alertas de bajo rendimiento o inasistencia",
          "Observaciones para la familia",
          "Cursos y paralelos a cargo",
        ],
        mockupEyebrow: "Vista docente",
        mockupTitle: "Paralelo 4.º A — asistencia",
      },
      {
        id: "estudiante",
        label: "Estudiantes",
        summary: "Notas, asistencia y orientación vocacional en sexto de secundaria.",
        points: [
          "Consulta de notas y asistencia",
          "Comunicados institucionales",
          "Orientación vocacional en sexto (test e informe)",
          "Sin acceso a citaciones (quedan en el tutor)",
        ],
        mockupEyebrow: "Vista estudiante",
        mockupTitle: "Tu trimestre en un vistazo",
      },
      {
        id: "admin",
        label: "Administración",
        summary: "Gestión de la unidad educativa y reportes para la dirección.",
        points: [
          "Usuarios, roles y estructura académica",
          "Reportes de notas y asistencia",
          "Avisos y comunicados institucionales",
          "Seguimiento de orientación vocacional",
        ],
        mockupEyebrow: "Vista dirección",
        mockupTitle: "Resumen de la jornada",
      },
    ],
  },
  vocacional: {
    eyebrow: "Sexto de secundaria",
    title: "Orientación vocacional con respaldo humano",
    body: "En sexto, el estudiante puede rendir un test, ver resultados explicados y recibir un informe. Ese informe permanece en borrador hasta que un psicólogo de la unidad lo revisa y aprueba. El sistema ayuda a explorar intereses; no decide la carrera ni reemplaza una conversación vocacional.",
    points: [
      "Test de intereses y aptitudes, en el portal",
      "Resultados explicados en lenguaje claro",
      "Informe revisado por un psicólogo antes de publicarse",
      "No hay decisión automática ni ranking de universidades",
    ],
    disclaimer:
      "Herramienta de apoyo. Las decisiones de estudio o trabajo siguen siendo de la familia y del estudiante.",
  },
  calendar: {
    eyebrow: "Calendario escolar",
    title: "Calendario académico",
    description:
      "Trimestres cargados desde el portal institucional. Las fechas se actualizan cuando la dirección registra la gestión vigente.",
    footnote:
      "El estado En curso, Próximo o Finalizado se calcula con la fecha actual en zona horaria de La Paz.",
    empty:
      "Aún no hay trimestres registrados. La dirección los publicará cuando inicie la gestión.",
    error:
      "No pudimos cargar el calendario en este momento. Intente más tarde o ingrese al portal.",
  },
  avisos: {
    eyebrow: "Comunidad",
    title: "Avisos recientes",
    description:
      "Comunicados oficiales publicados por la unidad educativa, filtrados por nivel.",
    empty: "No hay avisos publicados por ahora.",
    error: "No pudimos cargar los avisos. Intente más tarde.",
    categoria: "Comunicado",
  },
  gallery: {
    eyebrow: "Vida escolar",
    title: "La unidad educativa en imágenes",
    description: "Actividades y jornada de la UE Oscar Alfaro “B”.",
    images: [] as readonly GalleryImage[],
  },
  faq: {
    eyebrow: "Ayuda",
    title: "Preguntas frecuentes",
    items: [
      {
        id: "usuario",
        question: "¿Cómo obtengo mi usuario?",
        answer:
          "El usuario lo entrega la administración de la unidad educativa, según el rol (tutor, docente, estudiante o personal administrativo). [por confirmar: canal exacto de entrega y plazos]",
      },
      {
        id: "contrasena",
        question: "Olvidé mi contraseña. ¿Qué hago?",
        answer:
          "Desde la pantalla de ingreso podrás solicitar una nueva contraseña cuando esa función esté habilitada. Mientras tanto, acude a administración con tu documento. [por confirmar]",
      },
      {
        id: "privacidad",
        question: "¿Quién ve la información de mi hijo o hija?",
        answer:
          "Cada cuenta tiene un rol. El tutor vinculado ve notas, asistencia, observaciones, citaciones y permisos. El estudiante ve su propio avance académico (sin citaciones). El docente ve los cursos a su cargo. La administración gestiona el conjunto. No se publica información académica en esta página de inicio.",
      },
      {
        id: "permiso",
        question: "¿Cómo solicito un permiso?",
        answer:
          "El tutor ingresa al portal y registra la solicitud de permiso para el estudiante. El estado de la solicitud se consulta en la misma pantalla. [por confirmar: plazos y documentos de respaldo]",
      },
      {
        id: "sie",
        question: "¿Este sistema reemplaza al SIE?",
        answer:
          "No. Este portal es una herramienta interna de seguimiento académico y orientación vocacional de la unidad educativa. No reemplaza al SIE ni emite certificados, libretas u otros documentos oficiales del Ministerio de Educación.",
      },
    ],
  },
  contactSection: {
    eyebrow: "Contacto",
    title: "Estamos en Puerto Camacho",
    description:
      "Unidad Educativa Oscar Alfaro “B”, El Alto. Usa “Cómo llegar” para abrir el mapa en Google; no incrustamos un mapa pesado en esta página.",
    mapsLabel: "Cómo llegar",
  },
  cta: {
    title: "Ingresa al portal de la comunidad educativa",
    body: "Tutores, docentes, estudiantes y administración, con el usuario que entrega la unidad.",
    button: "Ingresar al portal",
  },
  footer: {
    blurb:
      "Portal de seguimiento académico y orientación vocacional. Uso interno de la comunidad educativa; no sustituye al SIE ni a documentos oficiales.",
    copyrightName: 'Unidad Educativa Oscar Alfaro "B"',
    copyrightYear: 2025,
  },
  notFound: {
    title: "No encontramos esta página",
    body: "El enlace puede estar desactualizado o la dirección se escribió mal. Vuelve al inicio o ingresa al portal si ya tienes usuario.",
    home: "Volver al inicio",
    login: "Ingresar al portal",
  },
  seo: {
    title: 'UE Oscar Alfaro "B" · Portal académico',
    ogTitle: 'Unidad Educativa Oscar Alfaro "B" · El Alto',
    ogDescription:
      "Portal institucional de notas, asistencia, comunicados y orientación vocacional. Zona Puerto Camacho, El Alto, Bolivia.",
  },
} as const;

export type SiteConfig = typeof site;

export type PortalRole = (typeof site.portal.roles)[number];

export function mapsUrl(): string {
  const query = encodeURIComponent(site.contact.mapsQuery);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    url: site.url,
    motto: site.motto,
    logo: `${site.url}${site.logo.src}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.contact.address,
      addressLocality: "El Alto",
      addressRegion: "La Paz",
      addressCountry: "BO",
    },
    areaServed: {
      "@type": "Place",
      name: "Zona Puerto Camacho, El Alto, Bolivia",
    },
  };
}
