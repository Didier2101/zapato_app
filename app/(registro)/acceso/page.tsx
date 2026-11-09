import { FormularioInicioSesion } from "@/componentes/autenticacion/FormularioInicioSesion";
import { MarcoCuentaPublica } from "@/componentes/paginas/MarcoCuentaPublica";

export default function Page() {
  return (
    <MarcoCuentaPublica
      titulo="Conectamos lo que necesitas con quien sabe hacerlo."
      descripcion="Cada gran solución comienza con una conexión. Ingresa a tu cuenta y continúa construyendo oportunidades con experiencia especializada."
    >
      <FormularioInicioSesion />
    </MarcoCuentaPublica>
  );
}
