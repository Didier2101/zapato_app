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
    <section className="rounded-xl border border-slate-200 bg-white p-4" aria-labelledby="foto-perfil-titulo">
      <div className="flex items-center gap-4">
        {perfil.tiene_foto ? (
          /* La API protegida debe recibir la cookie directamente, sin optimizador compartido. */
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="Tu foto de perfil" className="h-24 w-24 shrink-0 rounded-full object-cover sm:h-32 sm:w-32" onError={() => setErrorFoto(true)} src={`${urlFotoExperto()}?v=${version}`} />
        ) : (
          <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 sm:h-32 sm:w-32"><Camera aria-hidden="true" size={40} /></span>
        )}
        <div>
          <h2 id="foto-perfil-titulo" className="font-semibold text-slate-900">Foto de perfil *</h2>
          <p className="mt-1 text-sm text-slate-600">Obligatoria para enviar a revisión. Es privada y no se muestra a empresas.</p>
          {errorFoto && <p role="alert" className="mt-1 text-sm text-red-700">No se pudo cargar tu foto. Inténtalo de nuevo más tarde.</p>}
          {perfil.correo.endsWith("@example.test") && (
            <p className="mt-1 text-xs text-slate-500">En perfiles demo, la imagen es ilustrativa y no representa al experto ficticio.</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-700">
          <span className="sr-only">Seleccionar foto de perfil</span>
          <input accept="image/jpeg,image/png,image/webp" className="max-w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold" type="file" onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)} />
        </label>
        <button aria-label={perfil.tiene_foto ? "Cambiar foto" : "Subir foto"} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-3 text-sm font-semibold text-white disabled:opacity-50" disabled={!archivo || cargando} onClick={() => void subir()} type="button">
          <Upload aria-hidden="true" size={17} /><span className="max-lg:sr-only">{cargando ? "Subiendo..." : perfil.tiene_foto ? "Cambiar foto" : "Subir foto"}</span>
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">JPEG, PNG o WebP, máximo 5 MB.</p>
    </section>
  );
}

