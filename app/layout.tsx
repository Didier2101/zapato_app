import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./global.css";
import { ProveedorZapatoSwal } from "@/componentes/notificaciones/ZapatoSwal";
import { ZapatoToast } from "@/componentes/notificaciones/ZapatoToast";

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

export const metadata: Metadata = {
  title: "Zapatero a tu zapato | Soluciones técnicas a tu medida",
  description:
    "Conectamos empresas con especialistas técnicos verificados para resolver necesidades concretas.",
  icons: {
    icon: "/logo_zapatero.jpg",
    apple: "/logo_zapatero.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-white font-sans text-slate-900 antialiased">
        <ProveedorZapatoSwal>{children}</ProveedorZapatoSwal>
        <ZapatoToast />
      </body>
    </html>
  );
}
