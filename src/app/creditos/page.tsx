import type { Metadata } from "next";
import Link from "next/link";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { Rodape } from "@/components/ui/Rodape";
import { Traco } from "@/components/ui/Tracos";
import { miniatura } from "@/lib/fotos";
import { carregarDadosDoDia } from "@/lib/painel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Créditos das fotos" };

/** Autor, licença e origem de cada foto usada no app (exigência das licenças Creative Commons). */
export default async function PaginaCreditos() {
  const dados = await carregarDadosDoDia();
  const praias = dados.praias
    .filter((d) => d.fotos.length > 0)
    .sort((a, b) => a.praia.nome.localeCompare(b.praia.nome, "pt-BR"));

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-5 pb-10">
        <Link href="/" className="flex h-11 items-center gap-1 text-[15px] font-semibold">
          <Traco nome="voltar" tamanho={22} espessura={2.2} />
          Hoje
        </Link>
        <h1 className="mt-2 text-[32px] leading-[34px]">Créditos das fotos</h1>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          As fotos das praias são de fotógrafos que as publicaram com licenças livres, quase todas
          no Wikimedia Commons. Obrigado a cada um deles.
        </p>

        {praias.length === 0 ? (
          <p className="cartao mt-5 p-4 text-sm text-muted dark:text-slate-400">
            Ainda não há fotos cadastradas.
          </p>
        ) : (
          praias.map((d) => (
            <section key={d.praia.id} className="mt-6" aria-labelledby={`praia-${d.praia.slug}`}>
              <h2 id={`praia-${d.praia.slug}`} className="titulo-secao">
                <Link href={`/praia/${d.praia.slug}`}>{d.praia.nome}</Link>
              </h2>
              <ul className="mt-2.5 flex flex-col gap-2">
                {d.fotos.map((f) => (
                  <li key={f.url} className="cartao flex items-center gap-3 p-2.5">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-teal-soft dark:bg-slate-800">
                      <ImagemSegura
                        src={miniatura(f.url, 120)}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    </span>
                    <span className="min-w-0 text-[13px] leading-[18px]">
                      <span className="block font-semibold">
                        {f.autor.trim() || "Autor desconhecido"}
                      </span>
                      {f.descricao && (
                        <span className="block truncate text-muted dark:text-slate-400">
                          {f.descricao}
                        </span>
                      )}
                      <span className="block text-muted dark:text-slate-400">
                        {f.licenca_url ? (
                          <a
                            href={f.licenca_url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline"
                          >
                            {f.licenca}
                          </a>
                        ) : (
                          f.licenca
                        )}
                        {f.fonte_url && (
                          <>
                            {" · "}
                            <a
                              href={f.fonte_url}
                              target="_blank"
                              rel="noreferrer"
                              className="underline"
                            >
                              ver original
                            </a>
                          </>
                        )}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </main>
      <Rodape />
    </>
  );
}
