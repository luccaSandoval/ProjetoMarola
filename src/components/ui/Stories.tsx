import Link from "next/link";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { corNota } from "@/components/ui/Nota";
import { credito, miniatura, type FotoPraia } from "@/lib/fotos";

export interface ItemStory {
  slug: string;
  nome: string;
  nota: number;
  ondaM: number | null;
  foto?: FotoPraia;
}

const ANEL: Record<string, string> = {
  "bg-menta text-tinta": "from-[#8fd3b6] to-[#1d8a8a]",
  "bg-sol text-tinta": "from-[#f6c453] to-[#f07f5f]",
  "bg-coral text-tinta": "from-[#f4917a] to-[#d9483f]",
};

/** Praias em círculos tipo "stories", com anel na cor da nota. */
export function Stories({ itens, perfil }: { itens: ItemStory[]; perfil: string }) {
  return (
    <ul className="sem-barra flex gap-4 overflow-x-auto px-5 pt-1 pb-2">
      {itens.map((p) => (
        <li key={p.slug} className="shrink-0">
          <Link
            href={`/praia/${p.slug}?perfil=${perfil}`}
            className="flex w-[4.5rem] flex-col items-center gap-1.5"
          >
            <span className={`rounded-full bg-gradient-to-tr p-[3px] ${ANEL[corNota(p.nota)]}`}>
              <span
                className="relative block h-16 w-16 overflow-hidden rounded-full border-[3px] border-[var(--fundo)]"
                title={p.foto ? credito(p.foto) : undefined}
              >
                <Cena
                  semente={p.slug}
                  agitacao={agitacaoDaOnda(p.ondaM)}
                  className="absolute inset-0 h-full w-full"
                />
                {p.foto && (
                  <ImagemSegura
                    src={miniatura(p.foto.url, 250)}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
              </span>
            </span>
            <span className="w-full truncate text-center text-xs font-semibold">{p.nome}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
