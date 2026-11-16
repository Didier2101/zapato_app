import type { ReactNode } from "react";
import { MarcoEmpresa } from "@/componentes/navegacion/MarcoEmpresa";
import { MarcoExperto } from "@/componentes/navegacion/MarcoExperto";

type Props = {
  children: ReactNode;
  tipo?: "empresa" | "experto";
};

export function MarcoPagina({ children, tipo = "experto" }: Props) {
  return tipo === "experto"
    ? <MarcoExperto>{children}</MarcoExperto>
    : <MarcoEmpresa>{children}</MarcoEmpresa>;
}
