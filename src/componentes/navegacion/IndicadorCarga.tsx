import { LoaderCircle } from "lucide-react";

export function IndicadorCarga({ mensaje = "Cargando...", variante }: { mensaje?: string; variante?: "experto" }) {
  return (
    <div className={`flex items-center justify-center gap-3 px-6 py-16 text-sm ${variante === "experto" ? "text-brand-navy" : "text-slate-600"}`} role="status">
      <LoaderCircle aria-hidden="true" className={`animate-spin motion-reduce:animate-none ${variante === "experto" ? "text-brand-amber" : "text-blue-600"}`} size={22} />
      <span>{mensaje}</span>
    </div>
  );
}
