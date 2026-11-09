import type { ReactNode } from "react";
import { MarcoAdministracion } from "@/componentes/admin/MarcoAdministracion";
import { ProteccionAdministrativa } from "@/componentes/admin/ProteccionAdministrativa";
import { ProveedorConsultas } from "@/componentes/datos/ProveedorConsultas";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ProteccionAdministrativa>
      <ProveedorConsultas>
        <MarcoAdministracion>{children}</MarcoAdministracion>
      </ProveedorConsultas>
    </ProteccionAdministrativa>
  );
}
