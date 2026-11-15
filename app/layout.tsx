import type { Metadata } from "next";
import { DM_Sans, Quicksand, Space_Grotesk } from "next/font/google";
import "./global.css";
import { ProveedorCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { CriterioActivoToast } from "@/componentes/notificaciones/CriterioActivoToast";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-quicksand",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Criterio Activo | Ingeniería, Auditoría y Consultoría Sénior",
  description:
    "Conecta tu empresa con profesionales sénior de trayectoria comprobada. Consultoría especializada, auditorías, capacitaciones y mentoría empresarial.",
  icons: {
    icon: "/favicon.jpeg",
    apple: "/logo.jpeg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable} ${quicksand.variable}`}>
      <body className="min-h-screen bg-brand-white font-sans text-brand-navy antialiased">
        <ProveedorCriterioActivoSwal>{children}</ProveedorCriterioActivoSwal>
        <CriterioActivoToast />
      </body>
    </html>
  );
}
