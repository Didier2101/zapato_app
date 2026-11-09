"use client";

import { useParams } from "next/navigation";
import { PanelCursosExperto } from "@/componentes/expertos/PanelCursosExperto";

export default function Page() {
  const { curso_id } = useParams<{ curso_id: string }>();
  return <PanelCursosExperto cursoId={curso_id} />;
}
