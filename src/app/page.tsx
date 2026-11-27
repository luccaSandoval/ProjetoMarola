import Link from "next/link";
import { MapaPraias } from "@/components/mapa/Mapa";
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
          <p className="text-sm text-slate-500">
            {primeiraMaiuscula(hoje)} · ☀️ {sol.nascer} – {sol.por}
          </p>
          <h1 className="mt-1 text-2xl font-bold">Qual praia hoje em Ubatuba?</h1>
          <Link href="/boletim" className="text-sm text-cyan-800 underline dark:text-cyan-400">
            Ver o boletim de hoje para compartilhar
          </Link>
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

        <h2 className="mt-6 text-lg font-semibold">
          Melhores para {ROTULO_PERFIL[perfil].nome.toLowerCase()} hoje
        </h2>
        <ol className="mt-2 flex flex-col gap-3">
          {ranking.map(({ item, resultado }, i) => (
            <li key={item.praia.id}>
              <Link
                href={`/praia/${item.praia.slug}?perfil=${perfil}`}
                className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-cyan-700 dark:border-slate-800 dark:bg-slate-900"
              >
                <Nota nota={resultado.nota} />
                <div className="min-w-0">
                  <p className="font-semibold">
                    <span className="text-slate-400">{i + 1}.</span> {item.praia.nome}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      {ROTULOS.regiao[item.praia.regiao]}
                    </span>
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{resultado.resumo}</p>
                  {resultado.alertas.some((a) => a.tipo === "agua_impropria") && (
                    <p className="mt-1 inline-block rounded bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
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
