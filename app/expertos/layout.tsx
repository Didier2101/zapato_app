import type { ReactNode } from "react";
import { MarcoPagina } from "@/componentes/navegacion/MarcoPagina";
import { ProveedorConsultas } from "@/componentes/datos/ProveedorConsultas";

export default function Layout({ children }: { children: ReactNode }) {
  return <ProveedorConsultas><MarcoPagina tipo="experto">{children}</MarcoPagina></ProveedorConsultas>;
}
