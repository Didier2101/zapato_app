import { PerfilConfiguracion } from "@/componentes/expertos/PerfilConfiguracion";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight text-brand-navy">Mi perfil</h1>
      <PerfilConfiguracion />
    </main>
  );
}
