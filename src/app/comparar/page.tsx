import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Distancia } from "@/components/aparelho/Distancia";
import { EscolherPraia } from "@/components/comparar/EscolherPraia";
import { ImagemSegura } from "@/components/fotos/ImagemSegura";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { Nota } from "@/components/ui/Nota";
import { NavInferior } from "@/components/ui/NavInferior";
import { Rodape } from "@/components/ui/Rodape";
import { SeletorPerfil, lerPerfil, ROTULO_PERFIL } from "@/components/ui/SeletorPerfil";
import { SeloLotacao } from "@/components/ui/Selos";
import { Traco } from "@/components/ui/Tracos";
import { nivelLotacao, tipoVento } from "@/lib/apresentacao";
import { fmtNum } from "@/lib/clima";
import { lerComparacao, vencedor, type Lado } from "@/lib/comparar";
import { horaDoDia } from "@/lib/datas";
import { credito, miniatura } from "@/lib/fotos";
import { ROTULO_VAGA } from "@/lib/estacionamento";
import { fmtJanela, melhorHorario } from "@/lib/melhor-horario";
import { avaliarPraia } from "@/lib/motor";
import { carregarDadosDoDia, entradaMotor, type DadosPraia } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";
import { ROTULO_VENTO } from "@/lib/visao";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Comparar praias" };

const AGUA = {
  propria: "Própria",
  impropria: "Imprópria",
  sem_dados: "Sem boletim",
};
const ORDEM_AGUA = { propria: 0, sem_dados: 1, impropria: 2 };
const ORDEM_VAGA = { tem_vaga: 0, pouca_vaga: 1, lotado: 2 };

/** Uma linha da comparação: rótulo e as duas células; a melhor fica destacada. */
function Linha({
  rotulo,
  a,
  b,
  melhor = null,
}: {
  rotulo: string;
  a: ReactNode;
  b: ReactNode;
  melhor?: Lado | null;
}) {
  const celula = (lado: Lado, conteudo: ReactNode) => (
    <dd
      className={`min-w-0 rounded-xl px-3 py-2 text-sm leading-5 ${melhor === lado ? "bg-teal-soft font-semibold dark:bg-slate-800" : ""}`}
    >
      {conteudo}
      {melhor === lado && <span className="sr-only"> (melhor)</span>}
    </dd>
  );
  return (
    <div className="border-t border-borda py-2 dark:border-slate-800">
      <dt className="sobretitulo px-3 text-muted dark:text-slate-400">{rotulo}</dt>
      <div className="mt-1 grid grid-cols-2 gap-2">
        {celula("a", a)}
        {celula("b", b)}
      </div>
    </div>
  );
}

export default async function PaginaComparar({ searchParams }: PageProps<"/comparar">) {
  const params = await searchParams;
  const perfil = lerPerfil(params.perfil);
  const dados = await carregarDadosDoDia();
  const lista = dados.praias
    .map((d) => ({ slug: d.praia.slug, nome: d.praia.nome }))
    .sort((x, y) => x.nome.localeCompare(y.nome, "pt-BR"));
  const { a, b } = lerComparacao({ a: params.a, b: params.b }, new Set(lista.map((p) => p.slug)));

  const horaAgora = horaDoDia(new Date());
  const montar = (d: DadosPraia) => {
    const resultado = avaliarPraia(entradaMotor(d, perfil, dados.data), dados.pesos);
    const c = resultado.condicoes;
    return {
      d,
      resultado,
      c,
      vento: tipoVento(d.praia.orientacao_graus, c.ventoDir),
      horario: melhorHorario({
        ...d,
        perfil,
        data: dados.data,
        desde: horaAgora,
        pesos: dados.pesos,
      }),
    };
  };
  const achar = (slug: string | null) => dados.praias.find((d) => d.praia.slug === slug);
  const da = achar(a);
  const db = achar(b);
  const A = da ? montar(da) : null;
  const B = db ? montar(db) : null;
  const extra = `${a ? `&a=${a}` : ""}${b ? `&b=${b}` : ""}`;

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-5 pb-28">
        <Link
          href={`/?perfil=${perfil}`}
          className="flex h-11 items-center gap-1 text-[15px] font-semibold"
        >
          <Traco nome="voltar" tamanho={22} espessura={2.2} />
          Hoje
        </Link>
        <h1 className="mt-2 text-[32px] leading-[34px]">Comparar praias</h1>
        <p className="mt-1 text-sm text-muted dark:text-slate-400">
          Duas praias lado a lado, com a previsão de hoje. O melhor de cada linha fica destacado.
        </p>

        <form action="/comparar" className="mt-4 flex items-end gap-2">
          <input type="hidden" name="perfil" value={perfil} />
          <EscolherPraia nome="a" rotulo="Praia 1" valor={a} praias={lista} />
          {a && b ? (
            <Link
              href={`/comparar?perfil=${perfil}&a=${b}&b=${a}`}
              aria-label="Trocar as praias de lado"
              className="botao-sec !px-3"
            >
              <Traco nome="comparar" tamanho={20} />
            </Link>
          ) : (
            <button type="submit" className="botao-sec !px-3" aria-label="Comparar">
              <Traco nome="comparar" tamanho={20} />
            </button>
          )}
          <EscolherPraia nome="b" rotulo="Praia 2" valor={b} praias={lista} />
        </form>

        <div className="mt-4">
          <SeletorPerfil atual={perfil} base="/comparar" extra={extra} />
        </div>

        {A && B ? (
          <section aria-label="Comparação" className="cartao mt-4 p-2">
            <div className="grid grid-cols-2 gap-2 p-1">
              {[A, B].map((x) => {
                const foto = x.d.fotos[0];
                return (
                  <Link
                    key={x.d.praia.slug}
                    href={`/praia/${x.d.praia.slug}?perfil=${perfil}`}
                    className="min-w-0 rounded-xl p-1 hover:bg-sand-dark dark:hover:bg-slate-800"
                  >
                    <span
                      className="relative block h-28 overflow-hidden rounded-xl"
                      title={foto ? credito(foto) : undefined}
                    >
                      <Cena
                        semente={x.d.praia.slug}
                        agitacao={agitacaoDaOnda(x.c.ondaEfetivaM)}
                        aviso={x.d.agua.status === "impropria"}
                        className="absolute inset-0 h-full w-full"
                      />
                      {foto && (
                        <ImagemSegura
                          src={miniatura(foto.url, 500)}
                          alt={`Foto da praia ${x.d.praia.nome} (${credito(foto)})`}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 right-2">
                        <Nota nota={x.resultado.nota} tamanho="p" />
                      </span>
                    </span>
                    <span className="block min-w-0 px-1 pt-2 pb-1">
                      <span className="titulo block truncate text-[17px] leading-6">
                        {x.d.praia.nome}
                      </span>
                      <span className="block text-xs text-muted dark:text-slate-400">
                        {ROTULOS.regiao[x.d.praia.regiao]}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            <dl>
              <Linha
                rotulo={`Nota pra ${ROTULO_PERFIL[perfil].nome.toLowerCase()}`}
                a={A.resultado.resumo}
                b={B.resultado.resumo}
                melhor={vencedor(A.resultado.nota, B.resultado.nota, "maior", 0.2)}
              />
              <Linha
                rotulo="Ondas"
                a={fmtNum(A.c.ondaEfetivaM, 1, " m")}
                b={fmtNum(B.c.ondaEfetivaM, 1, " m")}
                melhor={vencedor(
                  A.c.ondaEfetivaM,
                  B.c.ondaEfetivaM,
                  perfil === "surf" ? "maior" : "menor",
                  0.1,
                )}
              />
              <Linha
                rotulo="Vento"
                a={`${fmtNum(A.c.ventoKmh, 0, " km/h")}${A.vento ? ` · ${ROTULO_VENTO[A.vento].toLowerCase()}` : ""}`}
                b={`${fmtNum(B.c.ventoKmh, 0, " km/h")}${B.vento ? ` · ${ROTULO_VENTO[B.vento].toLowerCase()}` : ""}`}
                melhor={
                  perfil === "surf"
                    ? vencedor(A.vento === "terral" ? 1 : 0, B.vento === "terral" ? 1 : 0, "maior")
                    : vencedor(A.c.ventoKmh, B.c.ventoKmh, "menor", 3)
                }
              />
              <Linha
                rotulo="Chuva"
                a={fmtNum(A.c.chuvaProbMax, 0, "%")}
                b={fmtNum(B.c.chuvaProbMax, 0, "%")}
                melhor={vencedor(A.c.chuvaProbMax, B.c.chuvaProbMax, "menor", 10)}
              />
              <Linha
                rotulo="Água (CETESB)"
                a={AGUA[A.d.agua.status]}
                b={AGUA[B.d.agua.status]}
                melhor={vencedor(ORDEM_AGUA[A.d.agua.status], ORDEM_AGUA[B.d.agua.status], "menor")}
              />
              <Linha
                rotulo="Lotação agora"
                a={<SeloLotacao nivel={nivelLotacao(A.d.lotacaoPraia)} />}
                b={<SeloLotacao nivel={nivelLotacao(B.d.lotacaoPraia)} />}
                melhor={vencedor(A.d.lotacaoPraia, B.d.lotacaoPraia, "menor", 0.08)}
              />
              <Linha
                rotulo="Estacionamento"
                a={
                  A.d.praia.estrutura.estacionamento
                    ? ROTULO_VAGA[A.d.estacionamento].texto
                    : "Sem estacionamento"
                }
                b={
                  B.d.praia.estrutura.estacionamento
                    ? ROTULO_VAGA[B.d.estacionamento].texto
                    : "Sem estacionamento"
                }
                melhor={vencedor(
                  A.d.praia.estrutura.estacionamento ? ORDEM_VAGA[A.d.estacionamento] : 3,
                  B.d.praia.estrutura.estacionamento ? ORDEM_VAGA[B.d.estacionamento] : 3,
                  "menor",
                )}
              />
              <Linha
                rotulo="Melhor horário hoje"
                a={A.horario ? fmtJanela(A.horario) : "—"}
                b={B.horario ? fmtJanela(B.horario) : "—"}
              />
              <Linha
                rotulo="De carro"
                a={<Distancia lat={A.d.praia.lat} lng={A.d.praia.lng} semLocal="—" />}
                b={<Distancia lat={B.d.praia.lat} lng={B.d.praia.lng} semLocal="—" />}
              />
              <Linha
                rotulo="Estrutura"
                a={listaEstrutura(A.d) || "—"}
                b={listaEstrutura(B.d) || "—"}
                melhor={vencedor(contarEstrutura(A.d), contarEstrutura(B.d), "maior")}
              />
              <Linha
                rotulo="Boa para"
                a={A.d.praia.perfis.map((p) => ROTULOS.perfil[p]).join(", ") || "—"}
                b={B.d.praia.perfis.map((p) => ROTULOS.perfil[p]).join(", ") || "—"}
              />
            </dl>
            <p className="px-3 pt-1 pb-2 text-[11px] text-muted dark:text-slate-400">
              Ondas, vento e chuva: média das 9h às 16h. A distância aparece se você ativou a
              localização no Perfil.
            </p>
          </section>
        ) : (
          <p className="cartao mt-4 p-4 text-sm text-muted dark:text-slate-400">
            Escolha duas praias para ver nota, mar, lotação e estacionamento lado a lado.
          </p>
        )}
      </main>
      <Rodape />
      <NavInferior ativo="hoje" perfil={perfil} />
    </>
  );
}

function listaEstrutura(d: DadosPraia): string {
  return (Object.keys(d.praia.estrutura) as (keyof typeof d.praia.estrutura)[])
    .filter((k) => d.praia.estrutura[k])
    .map((k) => ROTULOS.estrutura[k])
    .join(", ");
}

function contarEstrutura(d: DadosPraia): number {
  return Object.values(d.praia.estrutura).filter(Boolean).length;
}
