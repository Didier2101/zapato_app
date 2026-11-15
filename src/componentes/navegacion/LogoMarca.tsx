type Props = {
  className: string;
};

export function LogoMarca({ className }: Props) {
  return (
    <span aria-label="Criterio Activo" className={`inline-flex flex-row font-logo leading-none${className}`}>
      <span className="text-brand-navy">CRITERIO</span><span className="text-brand-amber">ACTIVO</span>
    </span>
  );
}
