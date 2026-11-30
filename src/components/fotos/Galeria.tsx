import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { credito, type FotoPraia } from "@/lib/fotos";

/** Crédito obrigatório (licenças Creative Commons): autor, licença e link para a origem. */
export function Credito({ foto, className = "" }: { foto: FotoPraia; className?: string }) {
  const texto = credito(foto);
  return foto.fonte_url ? (
    <a
      href={foto.fonte_url}
      target="_blank"
      rel="noreferrer"
      className={`rounded-full bg-black/45 px-2 py-0.5 text-[10px] leading-tight text-white backdrop-blur-sm ${className}`}
    >
      📷 {texto}
    </a>
  ) : (
    <span
      className={`rounded-full bg-black/45 px-2 py-0.5 text-[10px] leading-tight text-white ${className}`}
    >
      📷 {texto}
    </span>
  );
}

/** Carrossel de fotos (rolagem com "snap"), cada uma com seu crédito. */
export function Galeria({ fotos, nome }: { fotos: FotoPraia[]; nome: string }) {
  return (
    <ul className="sem-barra absolute inset-0 flex snap-x snap-mandatory overflow-x-auto">
      {fotos.map((f, i) => (
        <li key={f.url} className="relative h-full w-full shrink-0 snap-center">
          <ImagemSegura
            src={f.url}
            alt={f.descricao || `Foto ${i + 1} da praia ${nome}`}
            className="h-full w-full object-cover"
            loading={i === 0 ? "eager" : "lazy"}
            extras={
              <>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/40 to-transparent" />
                <span className="absolute right-3 bottom-14 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-bold text-white">
                  {i + 1}/{fotos.length}
                </span>
                <Credito foto={f} className="absolute bottom-14 left-3 max-w-[70%] truncate" />
              </>
            }
          />
        </li>
      ))}
    </ul>
  );
}
