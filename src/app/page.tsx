import Link from "next/link";
import { MapaPraias } from "@/components/mapa/Mapa";
import { Logo } from "@/components/ui/Carinha";
import { Nota } from "@/components/ui/Nota";
import { Rodape } from "@/components/ui/Rodape";
import { lerPerfil, ROTULO_PERFIL, SeletorPerfil } from "@/components/ui/SeletorPerfil";
import { primeiraMaiuscula } from "@/lib/datas";
import { horariosSol } from "@/lib/fontes/sol";
import { carregarDadosDoDia, rankingDoDia } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: PageProps<"/">) {
  const perfil = lerPerfil((await searchParams).perfil);
  const dados = await carregarDadosDoDia();
  const ranking = rankingDoDia(dados, perfil);
  const sol = horariosSol(new Date(), -23.43, -45.07);
  const hoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-6">
        <header>
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <Link href="/boletim" className="chip text-xs">
              📣 Boletim de hoje
            </Link>
          </div>
          <h1 className="mt-5 text-4xl leading-tight">
            Qual praia <span className="marca-texto">hoje</span> em Ubatuba?
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {primeiraMaiuscula(hoje)} · ☀️ {sol.nascer} – {sol.por}
          </p>
        </header>

        <div className="mt-4">
          <SeletorPerfil atual={perfil} />
        </div>

        <div className="mt-4">
          <MapaPraias
            perfil={perfil}
            praias={ranking.map(({ item, resultado }) => ({
              slug: item.praia.slug,
              nome: item.praia.nome,
              lat: item.praia.lat,
              lng: item.praia.lng,
              nota: resultado.nota,
            }))}
          />
        </div>

        <h2 className="titulo-secao mt-7">
          Melhores para {ROTULO_PERFIL[perfil].nome.toLowerCase()} hoje
        </h2>
        <ol className="mt-3 flex flex-col gap-3">
          {ranking.map(({ item, resultado }, i) => (
            <li key={item.praia.id}>
              <Link
                href={`/praia/${item.praia.slug}?perfil=${perfil}`}
                className="cartao-link flex gap-3 p-3"
              >
                <Nota nota={resultado.nota} />
                <div className="min-w-0">
                  <p className="text-lg font-bold leading-snug">
                    <span className="font-mao text-slate-400">{i + 1}.</span> {item.praia.nome}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {ROTULOS.regiao[item.praia.regiao]}
                    </span>
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{resultado.resumo}</p>
                  {resultado.alertas.some((a) => a.tipo === "agua_impropria") && (
                    <p className="mt-1 inline-block rounded-full border border-tinta bg-coral px-2 py-0.5 text-xs font-bold text-tinta">
                      ⚠️ Água imprópria
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ol>
        {ranking.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">Nenhuma praia cadastrada ainda.</p>
        )}
      </main>
      <Rodape />
    </>
  );
}
