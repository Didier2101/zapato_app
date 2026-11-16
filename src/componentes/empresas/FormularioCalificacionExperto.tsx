"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { SelectorEstrellas } from "@/componentes/valoraciones/EstrellasValoracion";
import type { CrearValoracion } from "@/funcionalidades/valoraciones.schema";

type DatosCalificacion = Omit<CrearValoracion, "coincidencia_id">;

const criterios = [
  { campo: "calidad_trabajo", etiqueta: "Calidad del trabajo" },
  { campo: "cumplimiento", etiqueta: "Cumplimiento y puntualidad" },
  { campo: "comunicacion", etiqueta: "Comunicación" },
  { campo: "profesionalismo", etiqueta: "Profesionalismo y preparación" },
] as const;

export function FormularioCalificacionExperto({
  guardando,
  onEnviar,
}: {
  guardando: boolean;
  onEnviar: (datos: DatosCalificacion) => void;
}) {
  const [puntuaciones, setPuntuaciones] = useState({
    calidad_trabajo: 0,
    cumplimiento: 0,
    comunicacion: 0,
    profesionalismo: 0,
  });
  const [volveriaAContratar, setVolveriaAContratar] = useState<boolean | null>(
    null,
  );
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState<string | null>(null);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (Object.values(puntuaciones).some((puntuacion) => puntuacion === 0)) {
      setError("Califica los cuatro criterios para continuar.");
      return;
    }
    if (volveriaAContratar === null) {
      setError("Indica si volverías a contratar a este experto.");
      return;
    }
    setError(null);
    onEnviar({
      ...puntuaciones,
      volveria_a_contratar: volveriaAContratar,
      comentario: comentario.trim() || null,
    });
  }

  return (
    <form className="mt-5 grid gap-5 rounded-xl bg-brand-gray-50 p-4 sm:p-5" onSubmit={enviar}>
      <h4 className="text-base font-semibold text-slate-900">
        Califica el trabajo
      </h4>
      {criterios.map(({ campo, etiqueta }) => (
        <fieldset className="grid gap-1" key={campo}>
          <legend className="text-sm font-medium text-slate-700">{etiqueta}</legend>
          <SelectorEstrellas
            etiqueta={etiqueta}
            onChange={(valor) =>
              setPuntuaciones((actual) => ({ ...actual, [campo]: valor }))
            }
            valor={puntuaciones[campo]}
          />
        </fieldset>
      ))}

      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium text-slate-700">
          ¿Volverías a contratar a este experto?
        </legend>
        <div className="flex gap-2">
          {[true, false].map((valor) => (
            <button
              aria-pressed={volveriaAContratar === valor}
              className={`min-h-10 rounded-lg border px-4 text-sm font-semibold ${
                volveriaAContratar === valor
                  ? "border-brand-amber bg-brand-navy text-white"
                  : "border-brand-amber bg-brand-white text-brand-navy hover:bg-brand-gray-50"
              }`}
              key={String(valor)}
              onClick={() => setVolveriaAContratar(valor)}
              type="button"
            >
              {valor ? "Sí" : "No"}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="grid gap-2 text-sm font-medium text-slate-700">
        Comentario (opcional)
        <textarea
          className="min-h-24 w-full rounded-lg bg-brand-gray-50 p-3 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
          maxLength={1000}
          onChange={(evento) => setComentario(evento.target.value)}
          placeholder="Comparte cómo fue la experiencia de trabajo."
          value={comentario}
        />
        <span className="text-xs font-normal">
          Los comentarios se publicarán después de una revisión.
        </span>
      </label>

      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <button
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-wait disabled:opacity-60 sm:justify-self-start"
        disabled={guardando}
        type="submit"
      >
        {guardando ? <LoaderCircle aria-hidden="true" className="animate-spin" size={18} /> : <Send aria-hidden="true" size={18} />}
        Enviar calificación
      </button>
    </form>
  );
}
