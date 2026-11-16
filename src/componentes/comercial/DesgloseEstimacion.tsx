import { dineroCOP, type EstimacionEmpresa, type EstimacionExperto } from "@/funcionalidades/comercial/esquemas";
import { mostrarNumero } from "@/funcionalidades/comercial/formato-numero";

function Fila({ titulo, valor, destacado = false, variante }: { titulo: string; valor: number; destacado?: boolean; variante?: "experto" }) {
  const estiloDestacado = variante === "experto"
    ? "border-t border-brand-amber pt-2 font-bold text-brand-navy"
    : "border-t border-blue-200 pt-2 font-bold text-slate-950";
  return <div className={`flex justify-between gap-4 ${destacado ? estiloDestacado : ""}`}>
    <dt>{titulo}</dt><dd className="shrink-0">{dineroCOP(valor)}</dd>
  </div>;
}

export function DesgloseEmpresa({ estimacion }: { estimacion: EstimacionEmpresa | null }) {
  return <section className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
    <h4 className="text-sm font-bold text-blue-900">Estimación para la empresa</h4>
    {!estimacion ? <p className="mt-2 text-sm text-slate-700">No hay una tarifa disponible para la duración solicitada.</p> :
      <dl className="mt-3 grid gap-2 text-sm text-slate-700">
        <Fila titulo="Honorarios del experto" valor={estimacion.base} />
        <Fila titulo={`Cargo de plataforma (${mostrarNumero(estimacion.porcentaje_empresa)}%)`} valor={estimacion.cargo} />
        <Fila titulo="Subtotal" valor={estimacion.base + estimacion.cargo} />
        <Fila titulo={`IVA estimado sobre el cargo (${mostrarNumero(estimacion.porcentaje_iva)}%)`} valor={estimacion.iva_cargo} />
        <Fila titulo="Total estimado a pagar" valor={estimacion.total} destacado />
      </dl>}
    <p className="mt-3 text-xs text-slate-600">Estimación sujeta a confirmación y validación tributaria; no es una factura ni un cobro.</p>
  </section>;
}

export function DesgloseExperto({ estimacion }: { estimacion: EstimacionExperto | null }) {
  return <section className="mt-5 rounded-lg border border-transparent bg-brand-gray-50 p-4 text-brand-navy">
    <h4 className="text-sm font-bold text-brand-amber">Estimación para el experto</h4>
    {!estimacion ? <p className="mt-2 text-sm">No tienes una tarifa disponible para la duración solicitada.</p> :
      <dl className="mt-3 grid gap-2 text-sm">
        <Fila variante="experto" titulo="Valor base del servicio" valor={estimacion.base} />
        <Fila variante="experto" titulo={`Comisión de plataforma (${mostrarNumero(estimacion.porcentaje_experto)}%)`} valor={-estimacion.comision} />
        <Fila variante="experto" titulo={`IVA estimado sobre la comisión (${mostrarNumero(estimacion.porcentaje_iva)}%)`} valor={-estimacion.iva_comision} />
        <Fila variante="experto" titulo="Neto estimado a recibir" valor={estimacion.neto} destacado />
      </dl>}
    <p className="mt-3 text-xs">Estimación sujeta a confirmación y validación tributaria; no es un pago ni una factura.</p>
  </section>;
}

export function DesglosePlataforma({ empresa, experto }: {
  empresa: EstimacionEmpresa | null;
  experto: EstimacionExperto | null;
}) {
  if (!empresa || !experto) return null;
  return <section className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
    <h4 className="text-sm font-bold text-slate-900">Estimación para la plataforma</h4>
    <dl className="mt-3 grid gap-2 text-sm text-slate-700">
      <Fila titulo="Ingreso bruto por comisiones, sin IVA" valor={empresa.cargo + experto.comision} />
      <Fila titulo="IVA estimado sobre las comisiones" valor={empresa.iva_cargo + experto.iva_comision} />
    </dl>
    <p className="mt-3 text-xs text-slate-600">Estimación sujeta a validación tributaria; no representa un recaudo realizado.</p>
  </section>;
}
