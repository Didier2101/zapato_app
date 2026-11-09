import { PaginaModulo } from "@/componentes/paginas/PaginaModulo";

export default function Page() {
  return (
    <PaginaModulo
      etiqueta="Módulo de expertos"
      titulo="Tu conocimiento técnico, presentado con claridad."
      descripcion="Construye un perfil estructurado para que administración pueda validar tu experiencia y considerarte en oportunidades relevantes."
      pasos={[
        "Completa tu experiencia, especialidades y sectores.",
        "Adjunta credenciales para que sean revisadas.",
        "Mantén tu perfil actualizado mientras llegan oportunidades.",
      ]}
      enlace="/expertos/registro"
      textoEnlace="Comenzar registro"
    />
  );
}
