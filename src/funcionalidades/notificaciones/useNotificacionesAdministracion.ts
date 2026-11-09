"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

const esquemaContadores = z.object({
  necesidades: z.number().int().nonnegative(),
  revisiones: z.number().int().nonnegative(),
  solicitudes_cuenta: z.number().int().nonnegative(),
});

export type ContadoresAdministracion = z.infer<typeof esquemaContadores>;

export function useNotificacionesAdministracion() {
  const [contadores, setContadores] = useState<ContadoresAdministracion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const anteriores = useRef<ContadoresAdministracion | null>(null);
  const consultas = useQueryClient();

  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/$/, "");
    const eventos = new EventSource(`${base}/notificaciones/administracion/eventos`, { withCredentials: true });

    eventos.onmessage = (evento) => {
      try {
        const resultado = esquemaContadores.safeParse(JSON.parse(evento.data));
        if (!resultado.success) throw new Error("Formato de notificaciones inválido.");
        const previo = anteriores.current;
        if (previo && previo.necesidades !== resultado.data.necesidades) {
          void consultas.invalidateQueries({ queryKey: ["admin", "necesidades"] });
        }
        if (previo && previo.solicitudes_cuenta !== resultado.data.solicitudes_cuenta) {
          void consultas.invalidateQueries({ queryKey: ["admin", "solicitudes-desactivacion"] });
        }
        anteriores.current = resultado.data;
        setContadores(resultado.data);
        setError(null);
      } catch {
        eventos.close();
        setContadores(null);
        setError("Las notificaciones recibidas tienen un formato inválido. Recarga la página.");
      }
    };
    eventos.onerror = () => {
      setContadores(null);
      setError("Conexión de notificaciones interrumpida. Intentando reconectar.");
    };
    eventos.addEventListener("fallo", () => {
      setContadores(null);
      setError("No se pudieron actualizar las notificaciones. Intentando reconectar.");
    });
    eventos.addEventListener("sesion-expirada", () => {
      eventos.close();
      setContadores(null);
      setError("La sesión administrativa expiró. Inicia sesión nuevamente.");
    });
    return () => eventos.close();
  }, [consultas]);

  return { contadores, error };
}
