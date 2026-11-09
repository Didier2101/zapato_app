import { PaginaModulo } from "@/componentes/paginas/PaginaModulo";

export default function Page() {
  return (
    <PaginaModulo
      etiqueta="Coincidencias"
      titulo="Recomendaciones revisadas para tu necesidad."
      descripcion="La empresa verá información técnica pertinente y una explicación del ajuste, sin datos de contacto del experto antes de la etapa acordada."
      pasos={[
        "Consulta el ajuste técnico y sus razones.",
        "Expresa interés en los perfiles presentados.",
        "Define el acuerdo antes de habilitar datos de contacto.",
      ]}
      enlace="/empresas/necesidades"
      textoEnlace="Volver a necesidades"
    />
  );
}
