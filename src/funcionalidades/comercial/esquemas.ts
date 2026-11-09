import { z } from "zod";

const numero = z.coerce.number();
const porcentaje = numero.min(0).max(100);

export const esquemaRango = z.object({
  desde: numero.min(0).max(999999999999.99),
  porcentaje_empresa: porcentaje,
  porcentaje_experto: porcentaje,
});

export const esquemaConfiguracionComercial = z.object({
  iva: porcentaje,
  rangos: z.array(esquemaRango).min(1).max(30),
}).superRefine((datos, ctx) => {
  if (datos.rangos[0]?.desde !== 0 || datos.rangos.some((rango, i) => i > 0 && rango.desde <= datos.rangos[i - 1].desde)) {
    ctx.addIssue({ code: "custom", message: "El primer rango debe comenzar en cero y los siguientes deben ser ascendentes.", path: ["rangos"] });
  }
  if (datos.rangos.some((rango) => rango.porcentaje_experto * (1 + datos.iva / 100) > 100)) {
    ctx.addIssue({ code: "custom", message: "La comisión del experto y su IVA no pueden superar el valor base.", path: ["rangos"] });
  }
});

export const esquemaEstimacionEmpresa = z.object({
  base: numero, cargo: numero, iva_cargo: numero, total: numero,
  porcentaje_empresa: numero, porcentaje_iva: numero,
});

export const esquemaEstimacionExperto = z.object({
  base: numero, comision: numero, iva_comision: numero, neto: numero,
  porcentaje_experto: numero, porcentaje_iva: numero,
});

export type ConfiguracionComercial = z.infer<typeof esquemaConfiguracionComercial>;
export type EstimacionEmpresa = z.infer<typeof esquemaEstimacionEmpresa>;
export type EstimacionExperto = z.infer<typeof esquemaEstimacionExperto>;

export function dineroCOP(valor: number): string {
  return `${new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 }).format(valor)} COP`;
}
