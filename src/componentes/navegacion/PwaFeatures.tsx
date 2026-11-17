"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { criterioActivoToast } from "@/componentes/notificaciones/CriterioActivoToast";

type EventoInstalacion = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function PwaFeatures() {
  const [instalacion, setInstalacion] = useState<EventoInstalacion | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch((error: unknown) => {
          console.error("No se pudo registrar el modo sin conexión.", error);
        });
    }

    function ofrecerInstalacion(evento: Event) {
      evento.preventDefault();
      setInstalacion(evento as EventoInstalacion);
    }

    function instalacionCompletada() {
      setInstalacion(null);
    }

    window.addEventListener("beforeinstallprompt", ofrecerInstalacion);
    window.addEventListener("appinstalled", instalacionCompletada);
    return () => {
      window.removeEventListener("beforeinstallprompt", ofrecerInstalacion);
      window.removeEventListener("appinstalled", instalacionCompletada);
    };
  }, []);

  async function instalar() {
    if (!instalacion) return;
    try {
      await instalacion.prompt();
      await instalacion.userChoice;
      setInstalacion(null);
    } catch (error: unknown) {
      console.error("No se pudo abrir el diálogo de instalación.", error);
      criterioActivoToast.error(
        "No se pudo abrir la instalación. Inténtalo desde el menú del navegador.",
      );
      setInstalacion(null);
    }
  }

  if (!instalacion) return null;

  return (
    <button
      className="fixed bottom-4 right-4 z-50 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-navy px-5 font-semibold text-brand-white shadow-lg transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
      onClick={() => void instalar()}
      type="button"
    >
      <Download aria-hidden="true" size={18} />
      Instalar Criterio Activo
    </button>
  );
}
