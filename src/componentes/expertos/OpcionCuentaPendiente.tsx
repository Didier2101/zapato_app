import { AlertCircle } from "lucide-react";

export function OpcionCuentaPendiente({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-gray-50 text-brand-amber">
          <AlertCircle aria-hidden="true" size={21} />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-brand-navy">{titulo}</h2>
          <p className="mt-2 leading-7 text-brand-navy">{detalle}</p>
          <p className="mt-3 text-sm font-medium text-brand-amber">Esta función todavía no está disponible.</p>
        </div>
      </div>
    </section>
  );
}
