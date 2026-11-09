import {
  PaginaAudienciaPublica,
  type AudienciaPublica,
} from "@/componentes/paginas/PaginaAudienciaPublica";

const audiencia: AudienciaPublica = {
  tema: "experto",
  etiqueta: "Para especialistas · tu experiencia cuenta",
  titulo: "Que tu conocimiento llegue",
  destacado: "al reto correcto.",
  descripcion:
    "Construye un perfil técnico respaldado por tu experiencia y credenciales. Cuando una necesidad coincida con tus conocimientos, disponibilidad y requisitos, podrás conocerla sin revelar tus datos personales a la empresa en la etapa inicial.",
  llamadaAccion: "Crear mi perfil profesional",
  hrefAccion: "/registro?rol=experto",
  llamadaSecundaria: "Ver cómo funciona",
  hrefSecundario: "#proceso",
  pasosTitulo: "Tu trayectoria habla antes que tu hoja de vida.",
  pasosDescripcion:
    "El perfil estructurado ayuda a comparar especialidades y requisitos con más precisión. Tú defines tu disponibilidad y tus tarifas.",
  pasos: [
    {
      numero: "01",
      titulo: "Arma un perfil técnico completo",
      descripcion:
        "Registra formación, sectores, especialidades, años de experiencia y problemas que sabes resolver con detalle.",
    },
    {
      numero: "02",
      titulo: "Adjunta documentos de respaldo",
      descripcion:
        "Sube las credenciales solicitadas para que sean revisadas. Un requisito que exige verificación solo cuenta cuando su documento está vigente y aprobado.",
    },
    {
      numero: "03",
      titulo: "Define tarifas y días disponibles",
      descripcion:
        "Indica tu tarifa por hora o día y marca los días de la semana en que puedes atender. Puedes actualizar estos datos cuando cambie tu agenda.",
    },
    {
      numero: "04",
      titulo: "Consulta oportunidades compatibles",
      descripcion:
        "Al aprobarse tu perfil y completar la formación obligatoria, verás las necesidades compatibles en tu panel, junto con sus requisitos y motivos de afinidad.",
    },
  ],
  beneficiosTitulo: "Un proceso pensado para el conocimiento, no para postular a ciegas.",
  beneficiosDescripcion:
    "No compites enviando propuestas masivas. La plataforma busca correspondencia técnica y mantiene tus datos privados mientras se explora el interés.",
  beneficios: [
    {
      etiqueta: "Perfil",
      titulo: "Experiencia estructurada",
      descripcion:
        "Destaca tu formación, sectores, especialidades y el tipo de problemas técnicos que resuelves.",
    },
    {
      etiqueta: "Verificación",
      titulo: "Credenciales con respaldo",
      descripcion:
        "Los documentos revisados ayudan a acreditar requisitos cuando una necesidad pide certificaciones específicas.",
    },
    {
      etiqueta: "Flexibilidad",
      titulo: "Disponibilidad a tu manera",
      descripcion:
        "Configura días recurrentes y tarifas por hora o día; puedes reservar tu disponibilidad para fines de semana.",
    },
    {
      etiqueta: "Relevancia",
      titulo: "Oportunidades afines",
      descripcion:
        "Consulta el porcentaje orientativo de compatibilidad y las razones técnicas de cada recomendación.",
    },
    {
      etiqueta: "Privacidad",
      titulo: "Identidad reservada",
      descripcion:
        "La empresa ve primero tu experiencia técnica de forma anónima. Tu nombre y contacto no aparecen en la recomendación inicial.",
    },
    {
      etiqueta: "Transparencia",
      titulo: "Sin promesas de contratación",
      descripcion:
        "Una recomendación indica afinidad con un reto; no garantiza selección, contratación ni ingresos.",
    },
  ],
  ejemplosTitulo: "Especialidades que resuelven desafíos complejos.",
  ejemplosDescripcion:
    "La red está orientada a perfiles técnicos y consultores con experiencia aplicada en sectores especializados.",
  ejemplos: [
    "Ingeniería de alimentos",
    "Calidad e inocuidad",
    "HACCP, BPM e ISO",
    "Microbiología y laboratorio",
    "Auditoría y regulación",
    "Procesos industriales",
  ],
  notaTitulo: "Convierte tu experiencia en un perfil que se pueda encontrar.",
  notaDescripcion:
    "Regístrate, completa tus datos técnicos y disponibilidad, y envía tus documentos para revisión. Completar estos pasos permite considerar tu perfil para oportunidades.",
  notaHref: "/registro?rol=experto",
  notaAccion: "Unirme como experto",
};

export default function Page() {
  return <PaginaAudienciaPublica audiencia={audiencia} />;
}
