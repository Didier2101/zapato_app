"use client";

import { Star } from "lucide-react";

export function EstrellasValoracion({
  puntuacion,
  cantidad,
  tamano = 20,
}: {
  puntuacion: number | null;
  cantidad: number;
  tamano?: number;
}) {
  const valor = Math.max(0, Math.min(5, puntuacion ?? 0));
  const etiqueta =
    cantidad === 0 || puntuacion === null
      ? "Sin calificaciones"
      : `${valor.toFixed(1)} de 5 estrellas, ${cantidad} ${
          cantidad === 1 ? "calificación" : "calificaciones"
        }`;

  return (
    <span className="inline-flex items-center gap-2">
      <span aria-label={etiqueta} className="inline-flex gap-0.5" role="img">
        {Array.from({ length: 5 }, (_, indice) => {
          const relleno = Math.max(0, Math.min(1, valor - indice)) * 100;
          return (
            <span
              aria-hidden="true"
              className="relative inline-flex shrink-0 text-gray-300"
              key={indice}
              style={{ height: tamano, width: tamano }}
            >
              <Star className="h-full w-full fill-current" />
              <span
                className="absolute inset-y-0 left-0 overflow-hidden text-yellow-400"
                style={{ width: `${relleno}%` }}
              >
                <Star
                  className="max-w-none fill-current"
                  style={{ height: tamano, minWidth: tamano, width: tamano }}
                />
              </span>
            </span>
          );
        })}
      </span>
      <span className="text-sm font-semibold text-brand-navy">
        {cantidad === 0 || puntuacion === null ? "Sin calificaciones" : valor.toFixed(1)}
      </span>
    </span>
  );
}

export function SelectorEstrellas({
  etiqueta,
  valor,
  onChange,
}: {
  etiqueta: string;
  valor: number;
  onChange: (valor: number) => void;
}) {
  return (
    <div aria-label={etiqueta} className="flex items-center gap-1" role="radiogroup">
      {Array.from({ length: 5 }, (_, indice) => {
        const puntuacion = indice + 1;
        const seleccionado = valor >= puntuacion;
        return (
          <button
            aria-checked={valor === puntuacion}
            aria-label={`${puntuacion} ${puntuacion === 1 ? "estrella" : "estrellas"}`}
            className="grid h-10 w-10 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
            key={puntuacion}
            onClick={() => onChange(puntuacion)}
            role="radio"
            type="button"
          >
            <Star
              aria-hidden="true"
              className={seleccionado ? "fill-current text-yellow-400" : "fill-current text-gray-300"}
              size={24}
            />
          </button>
        );
      })}
    </div>
  );
}
