import { dineroCOP } from "@/funcionalidades/comercial/esquemas";

export function describirTarifaEstimada(
  valor: number | null,
  tipoDuracion: string | null,
  cantidad: number | null,
): { total: string; detalle: string | null } {
  if (valor === null) return { total: "No disponible", detalle: null };
  const total = dineroCOP(valor);
  if (!cantidad || cantidad <= 0 || (tipoDuracion !== "horas" && tipoDuracion !== "dias")) {
    return { total, detalle: null };
  }
  const unidad = tipoDuracion === "horas" ? "hora" : "día";
  return {
    total,
    detalle: `${dineroCOP(valor / cantidad)} por ${unidad} × ${cantidad} ${unidad}${cantidad === 1 ? "" : "s"}`,
  };
}
