import type { ReactNode } from "react";
import { MarcoPublico } from "@/componentes/navegacion/MarcoPublico";

type Props = {
  children: ReactNode;
};

export default function PublicLayout({ children }: Props) {
  return <MarcoPublico>{children}</MarcoPublico>;
}
