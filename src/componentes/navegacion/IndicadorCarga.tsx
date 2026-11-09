import { LoaderCircle } from "lucide-react";

export function IndicadorCarga({ mensaje = "Cargando..." }: { mensaje?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-slate-600" role="status">
      <LoaderCircle aria-hidden="true" className="animate-spin text-blue-600 motion-reduce:animate-none" size={22} />
      <span>{mensaje}</span>
    </div>
  );
}
