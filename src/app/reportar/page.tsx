import type { Metadata } from "next";
import Link from "next/link";
import { FormularioReporte } from "@/components/reportes/FormularioReporte";
import { NavInferior } from "@/components/ui/NavInferior";
import { lerPerfil } from "@/components/ui/SeletorPerfil";
import { Traco } from "@/components/ui/Tracos";
import { CONFIG_LOTACAO } from "@/config/lotacao";
import { carregarDadosDoDia } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reportar" };

export default async function PaginaReportar({ searchParams }: PageProps<"/reportar">) {
  const sp = await searchParams;
  const perfil = lerPerfil(sp.perfil);
  const slug = typeof sp.praia === "string" ? sp.praia : null;
  const dados = await carregarDadosDoDia();
  const d = slug ? dados.praias.find((p) => p.praia.slug === slug) : undefined;
  const voltar = d ? `/praia/${d.praia.slug}?perfil=${perfil}` : `/?perfil=${perfil}`;

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-5 pb-48">
        <div className="flex h-11 items-center justify-between">
          <Link href={voltar} className="flex h-11 items-center gap-1 text-[15px] font-semibold">
            <Traco nome="voltar" tamanho={22} espessura={2.2} />
            Voltar
          </Link>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted dark:text-slate-400">
            <Traco nome="local" tamanho={16} />
            Só quem está na praia
          </span>
        </div>

        {d ? (
          <FormularioReporte
            praiaId={d.praia.id}
            nome={d.praia.nome}
            lat={d.praia.lat}
            lng={d.praia.lng}
            raioM={CONFIG_LOTACAO.reportes.raioReporteM}
            validadeMin={CONFIG_LOTACAO.reportes.validadeMin}
            temEstacionamento={d.praia.estrutura.estacionamento}
            voltar={`/?perfil=${perfil}`}
          />
        ) : (
          <>
            <h1 className="mt-3 text-[27px] leading-[31px]">Em qual praia você está?</h1>
            <p className="mt-2 text-sm leading-5 text-muted dark:text-slate-400">
              Conte como está a lotação e o mar. Só dá para avisar estando na praia; sua localização
              é conferida no seu aparelho e não é enviada.
            </p>
            <ul className="mt-5 flex flex-col gap-2">
              {[...dados.praias]
                .sort((a, b) => a.praia.nome.localeCompare(b.praia.nome, "pt-BR"))
                .map(({ praia }) => (
                  <li key={praia.id}>
                    <Link
                      href={`/reportar?praia=${praia.slug}&perfil=${perfil}`}
                      className="cartao-link flex h-14 items-center justify-between px-4"
                    >
                      <span className="font-semibold">{praia.nome}</span>
                      <span className="text-xs text-muted dark:text-slate-400">
                        {ROTULOS.regiao[praia.regiao]}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </>
        )}
      </main>
      <NavInferior ativo="reportar" perfil={perfil} />
    </>
  );
}
