"use client";

import { Save } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import {
  esquemaDisponibilidadExperto,
  type PerfilExperto,
} from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { actualizarDisponibilidadExperto } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

const diasSemana = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
const claseEntrada =
  "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 text-sm text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber";

const esquemaFormularioDisponibilidad = z.object({
  tarifa_por_hora: z.string().transform((valor) =>
    valor.trim() ? leerNumeroColombiano(valor) : null,
  ),
  tarifa_por_dia: z.string().transform((valor) =>
    valor.trim() ? leerNumeroColombiano(valor) : null,
  ),
  dias_disponibles: z.array(z.number().int().min(0).max(6)),
}).pipe(esquemaDisponibilidadExperto);

type FormularioDisponibilidad = z.input<typeof esquemaFormularioDisponibilidad>;
type DisponibilidadValidada = z.output<typeof esquemaFormularioDisponibilidad>;

function tarifaInicial(valor: number | null): string {
  return formatoEntradaInicial(valor);
}

export function ConfiguracionDisponibilidadExperto({
  perfil,
  onActualizar,
}: {
  perfil: PerfilExperto;
  onActualizar: (perfil: PerfilExperto) => void;
}) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormularioDisponibilidad, unknown, DisponibilidadValidada>({
    resolver: zodResolver(esquemaFormularioDisponibilidad),
    defaultValues: {
      tarifa_por_hora: tarifaInicial(perfil.tarifa_por_hora),
      tarifa_por_dia: tarifaInicial(perfil.tarifa_por_dia),
      dias_disponibles: perfil.dias_disponibles,
    },
  });
  const diasDisponibles = useWatch({ control, name: "dias_disponibles" });

  async function guardar(datos: DisponibilidadValidada) {
    try {
      const actualizado = await actualizarDisponibilidadExperto(datos);
      reset({
        tarifa_por_hora: tarifaInicial(actualizado.tarifa_por_hora),
        tarifa_por_dia: tarifaInicial(actualizado.tarifa_por_dia),
        dias_disponibles: actualizado.dias_disponibles,
      });
      onActualizar(actualizado);
      toast.success("Tus tarifas y disponibilidad fueron actualizadas.");
    } catch (error: unknown) {
      toast.error(
        error instanceof ErrorApi
        ? error.message
        : "No se pudo guardar tu disponibilidad.",
      );
    }
  }

  return (
    <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
      <div className="mx-auto max-w-3xl text-center sm:mx-0 sm:text-left">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">
          Servicios y disponibilidad
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-brand-navy">
          Define tus tarifas y días disponibles
        </h2>
        <p className="mt-2 text-sm leading-6 text-brand-navy">
          La disponibilidad se repite cada semana. Marca los días que puedes atender,
          por ejemplo, sábados y domingos si trabajas entre semana en otro lugar.
          Puedes actualizarla cuando cambie tu horario.
        </p>
      </div>

      <form className="mt-6 grid gap-6" noValidate onSubmit={handleSubmit(guardar)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">
            Tarifa por hora (COP, opcional)
            <Controller control={control} name="tarifa_por_hora" render={({ field }) => (
              <EntradaDecimal className={claseEntrada} onChange={field.onChange} value={field.value} />
            )} />
            {errors.tarifa_por_hora && <span className="text-sm font-normal text-red-700" role="alert">{errors.tarifa_por_hora.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">
            Tarifa por día (COP, opcional)
            <Controller control={control} name="tarifa_por_dia" render={({ field }) => (
              <EntradaDecimal className={claseEntrada} onChange={field.onChange} value={field.value} />
            )} />
            {errors.tarifa_por_dia && <span className="text-sm font-normal text-red-700" role="alert">{errors.tarifa_por_dia.message}</span>}
          </label>
        </div>
        <p className="text-xs text-brand-navy">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34.</p>

        <fieldset>
          <legend className="text-sm font-semibold text-brand-navy">
            Días disponibles cada semana
          </legend>
          <p className="mt-1 text-sm text-brand-navy">
            Registra al menos una tarifa; puedes indicar la tarifa por hora,
            por día o ambas.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            <Controller control={control} name="dias_disponibles" render={({ field }) => (
              <>
                {diasSemana.map((nombre, dia) => (
                  <label
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm font-medium transition ${
                      field.value.includes(dia)
                        ? "border-brand-amber bg-brand-white text-brand-amber"
                        : "border-transparent bg-brand-white text-brand-navy hover:bg-brand-gray-50"
                    }`}
                    key={nombre}
                  >
                    <input
                      checked={field.value.includes(dia)}
                      className="h-4 w-4 accent-brand-amber"
                      onChange={() => field.onChange(
                        field.value.includes(dia)
                          ? field.value.filter((elemento) => elemento !== dia)
                          : [...field.value, dia].sort((a, b) => a - b),
                      )}
                      type="checkbox"
                    />
                    {nombre}
                  </label>
                ))}
              </>
            )} />
          </div>
          {errors.dias_disponibles && <p className="mt-2 text-sm text-red-700" role="alert">{errors.dias_disponibles.message}</p>}
          {diasDisponibles.length === 0 ? (
            <p className="mt-3 text-sm text-brand-navy">
              No aparecerás como disponible para nuevas necesidades hasta que
              marques al menos un día.
            </p>
          ) : null}
        </fieldset>

        <div className="flex justify-center sm:justify-start">
          <button
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            disabled={isSubmitting}
            type="submit"
          >
            <Save aria-hidden="true" size={18} /><span className="max-lg:sr-only">{isSubmitting ? "Guardando..." : "Guardar tarifas y disponibilidad"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
