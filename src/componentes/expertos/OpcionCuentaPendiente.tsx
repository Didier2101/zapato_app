import { AlertCircle } from "lucide-react";

export function OpcionCuentaPendiente({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
          <AlertCircle aria-hidden="true" size={21} />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-slate-950">{titulo}</h2>
          <p className="mt-2 leading-7 text-slate-600">{detalle}</p>
          <p className="mt-3 text-sm font-medium text-amber-800">Esta función todavía no está disponible.</p>
        </div>
      </div>
    </section>
  );
}
