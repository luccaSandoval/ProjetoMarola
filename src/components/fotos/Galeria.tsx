"use client";

import { useEffect, useRef, useState } from "react";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { credito, type FotoPraia } from "@/lib/fotos";

/** Crédito obrigatório (licenças Creative Commons): autor, licença e link para a origem. */
export function Credito({ foto, className = "" }: { foto: FotoPraia; className?: string }) {
  const texto = credito(foto);
  const classe = `rounded-full bg-black/45 px-2 py-0.5 text-[10px] leading-tight text-white backdrop-blur-sm ${className}`;
  return foto.fonte_url ? (
    <a href={foto.fonte_url} target="_blank" rel="noreferrer" className={classe}>
      📷 {texto}
    </a>
  ) : (
    <span className={classe}>📷 {texto}</span>
  );
}

function Seta({
  lado,
  onClick,
  oculta,
}: {
  lado: "esq" | "dir";
  onClick: () => void;
  oculta: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === "esq" ? "Foto anterior" : "Próxima foto"}
      className={`absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-xl font-bold text-tinta shadow-md backdrop-blur transition hover:bg-white ${
        lado === "esq" ? "left-3" : "right-3"
      } ${oculta ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      {lado === "esq" ? "‹" : "›"}
    </button>
  );
}

/** Carrossel de fotos: deslizar, setas ‹ › e bolinhas; cada foto com seu crédito. */
export function Galeria({ fotos, nome }: { fotos: FotoPraia[]; nome: string }) {
  const trilho = useRef<HTMLUListElement>(null);
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const aoRolar = () => setAtual(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", aoRolar, { passive: true });
    return () => el.removeEventListener("scroll", aoRolar);
  }, []);

  const irPara = (i: number) => {
    const el = trilho.current;
    if (!el) return;
    const alvo = Math.max(0, Math.min(fotos.length - 1, i));
    el.scrollTo({ left: alvo * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="absolute inset-0">
      <ul ref={trilho} className="sem-barra flex h-full snap-x snap-mandatory overflow-x-auto">
        {fotos.map((f, i) => (
          <li key={f.url} className="relative h-full w-full shrink-0 snap-center">
            <ImagemSegura
              src={f.url}
              alt={f.descricao || `Foto ${i + 1} da praia ${nome}`}
              className="h-full w-full object-cover"
              loading={i === 0 ? "eager" : "lazy"}
              extras={
                <>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent" />
                  <Credito foto={f} className="absolute top-16 left-3 max-w-[75%] truncate" />
                </>
              }
            />
          </li>
        ))}
      </ul>
      {fotos.length > 1 && (
        <>
          <Seta lado="esq" onClick={() => irPara(atual - 1)} oculta={atual === 0} />
          <Seta lado="dir" onClick={() => irPara(atual + 1)} oculta={atual >= fotos.length - 1} />
          <div className="absolute inset-x-0 bottom-16 z-10 flex justify-center gap-1.5">
            {fotos.map((f, i) => (
              <button
                key={f.url}
                type="button"
                onClick={() => irPara(i)}
                aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                aria-current={i === atual}
                className={`h-2 rounded-full transition-all ${i === atual ? "w-6 bg-white" : "w-2 bg-white/60"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
