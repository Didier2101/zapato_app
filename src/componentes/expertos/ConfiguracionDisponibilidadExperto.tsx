"use client";

import { Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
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
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
  const [tarifaHora, setTarifaHora] = useState(() =>
    tarifaInicial(perfil.tarifa_por_hora),
  );
  const [tarifaDia, setTarifaDia] = useState(() =>
    tarifaInicial(perfil.tarifa_por_dia),
  );
  const [diasDisponibles, setDiasDisponibles] = useState(
    () => perfil.dias_disponibles,
  );
  const [guardando, setGuardando] = useState(false);

  function alternarDia(dia: number) {
    setDiasDisponibles((actuales) =>
      actuales.includes(dia)
        ? actuales.filter((elemento) => elemento !== dia)
        : [...actuales, dia].sort((a, b) => a - b),
    );
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    try {
      const actualizado = await actualizarDisponibilidadExperto({
        tarifa_por_hora: tarifaHora.trim() ? leerNumeroColombiano(tarifaHora) : null,
        tarifa_por_dia: tarifaDia.trim() ? leerNumeroColombiano(tarifaDia) : null,
        dias_disponibles: diasDisponibles,
      });
      setTarifaHora(tarifaInicial(actualizado.tarifa_por_hora));
      setTarifaDia(tarifaInicial(actualizado.tarifa_por_dia));
      setDiasDisponibles(actualizado.dias_disponibles);
      onActualizar(actualizado);
      toast.success("Tus tarifas y disponibilidad fueron actualizadas.");
    } catch (error: unknown) {
      toast.error(
        error instanceof ErrorApi
          ? error.message
          : "No se pudo guardar tu disponibilidad.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
          Servicios y disponibilidad
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">
          Define tus tarifas y días disponibles
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          La disponibilidad se repite cada semana. Marca los días que puedes atender,
          por ejemplo, sábados y domingos si trabajas entre semana en otro lugar.
          Puedes actualizarla cuando cambie tu horario.
        </p>
      </div>

      <form className="mt-6 grid gap-6" onSubmit={(evento) => void guardar(evento)}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Tarifa por hora (COP, opcional)
            <EntradaDecimal
              className={claseEntrada}
              onChange={setTarifaHora}
              value={tarifaHora}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Tarifa por día (COP, opcional)
            <EntradaDecimal
              className={claseEntrada}
              onChange={setTarifaDia}
              value={tarifaDia}
            />
          </label>
        </div>
        <p className="text-xs text-slate-600">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34.</p>

        <fieldset>
          <legend className="text-sm font-semibold text-slate-700">
            Días disponibles cada semana
          </legend>
          <p className="mt-1 text-sm text-slate-500">
            Registra al menos una tarifa; puedes indicar la tarifa por hora,
            por día o ambas.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {diasSemana.map((nombre, dia) => (
              <label
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm font-medium transition ${
                  diasDisponibles.includes(dia)
                    ? "border-blue-300 bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
                key={nombre}
              >
                <input
                  checked={diasDisponibles.includes(dia)}
                  className="h-4 w-4 accent-blue-700"
                  onChange={() => alternarDia(dia)}
                  type="checkbox"
                />
                {nombre}
              </label>
            ))}
          </div>
          {diasDisponibles.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">
              No aparecerás como disponible para nuevas necesidades hasta que
              marques al menos un día.
            </p>
          )}
        </fieldset>

        <div>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
            disabled={guardando}
            type="submit"
          >
            <Save aria-hidden="true" size={18} /><span className="max-lg:sr-only">{guardando ? "Guardando..." : "Guardar tarifas y disponibilidad"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}

