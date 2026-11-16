"use client";

import { Camera, Upload } from "lucide-react";
import { useState } from "react";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { subirFotoExperto, urlFotoExperto } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function FotoPerfilExperto({ perfil, onActualizar }: {
  perfil: PerfilExperto;
  onActualizar: (perfil: PerfilExperto) => void;
}) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const [version, setVersion] = useState(0);
  const [errorFoto, setErrorFoto] = useState(false);

  async function subir() {
    if (!archivo) return;
    setCargando(true);
    try {
      onActualizar(await subirFotoExperto(archivo));
      setVersion(Date.now());
      setErrorFoto(false);
      setArchivo(null);
      toast.success("Tu foto se guardó correctamente.");
    } catch (error: unknown) {
      toast.error(error instanceof ErrorApi ? error.message : "No se pudo guardar la foto.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="rounded-xl bg-brand-gray-50 p-4" aria-labelledby="foto-perfil-titulo">
      <div className="flex items-center gap-4">
        {perfil.tiene_foto ? (
          /* La API protegida debe recibir la cookie directamente, sin optimizador compartido. */
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="Tu foto de perfil" className="h-24 w-24 shrink-0 rounded-full object-cover sm:h-32 sm:w-32" onError={() => setErrorFoto(true)} src={`${urlFotoExperto()}?v=${version}`} />
        ) : (
          <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-brand-gray-50 text-brand-navy sm:h-32 sm:w-32"><Camera aria-hidden="true" size={40} /></span>
        )}
        <div>
          <h2 id="foto-perfil-titulo" className="font-semibold text-brand-navy">Foto de perfil *</h2>
          <p className="mt-1 text-sm text-brand-navy">Obligatoria para enviar a revisión. Es privada y no se muestra a empresas.</p>
          <p className="mt-1 text-sm text-brand-navy">Usa una foto con fondo blanco, traje actual y una presentación profesional.</p>
          {errorFoto && <p role="alert" className="mt-1 text-sm text-brand-navy">No se pudo cargar tu foto. Inténtalo de nuevo más tarde.</p>}
          {perfil.correo.endsWith("@example.test") && (
            <p className="mt-1 text-xs text-brand-navy">En perfiles demo, la imagen es ilustrativa y no representa al experto ficticio.</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-brand-amber bg-brand-white px-4 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-amber">
          <span>{archivo?.name ?? "Seleccionar foto"}</span>
          <input
            accept="image/jpeg,image/png,image/webp"
            aria-label="Seleccionar foto de perfil"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
          />
        </label>
        <button aria-label={perfil.tiene_foto ? "Cambiar foto" : "Subir foto"} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-3 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:opacity-50" disabled={!archivo || cargando} onClick={() => void subir()} type="button">
          <Upload aria-hidden="true" size={17} /><span className="max-lg:sr-only">{cargando ? "Subiendo..." : perfil.tiene_foto ? "Cambiar foto" : "Subir foto"}</span>
        </button>
      </div>
      <p className="mt-2 text-xs text-brand-navy">JPEG, PNG o WebP, máximo 5 MB.</p>
    </section>
  );
}
