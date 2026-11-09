import type { ReactNode } from "react";
import { MarcoPublico } from "@/componentes/navegacion/MarcoPublico";

export default function RegistroLayout({ children }: { children: ReactNode }) {
  return <MarcoPublico mostrarPie={false}>{children}</MarcoPublico>;
}
