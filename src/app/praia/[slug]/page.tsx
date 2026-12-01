import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Galeria } from "@/components/fotos/Galeria";
import { Abas } from "@/components/ui/Abas";
import { agitacaoDaOnda, Cena } from "@/components/ui/Cena";
import { Bloco, type NomeIcone } from "@/components/ui/Icone";
import { NavInferior } from "@/components/ui/NavInferior";
import { Estrelas } from "@/components/ui/Estrelas";
import { Nota } from "@/components/ui/Nota";
import { notaParaEstrelas } from "@/lib/estrelas";
import { Rodape } from "@/components/ui/Rodape";
import { lerPerfil, ROTULO_PERFIL, SeletorPerfil } from "@/components/ui/SeletorPerfil";
import { descreverTempo, fmtDir, fmtNum } from "@/lib/clima";
import { horaLocal } from "@/lib/datas";
import { extremosMare, tendenciaMare } from "@/lib/fontes/mare";
import { horariosSol } from "@/lib/fontes/sol";
import { avaliarPraia, PERFIS_USUARIO } from "@/lib/motor";
import { carregarDadosDoDia, entradaMotor } from "@/lib/painel";
import { ROTULOS } from "@/lib/tipos";
import { Destaque } from "@/components/anuncios/Destaque";
import { OndeEstacionar } from "@/components/estacionamento/OndeEstacionar";
import { escolherDestaque, type Anunciante } from "@/lib/anunciantes";
import { BlocoReporte } from "@/components/reportes/BlocoReporte";
import { linksComoChegar, type Estacionamento } from "@/lib/estacionamento";
import { clientePublico } from "@/lib/supabase/publico";
import { MeusAvisos, RegistrarVisualizacoes } from "@/components/reportes/Visualizacoes";
import { CONFIG_LOTACAO } from "@/config/lotacao";
import { rotuloLotacao } from "@/lib/lotacao";
import { descreverReporte, OPCOES_ALERTA, OPCOES_LOTACAO, tempoRelativo } from "@/lib/reportes";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/praia/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const dados = await carregarDadosDoDia();
  const d = dados.praias.find((p) => p.praia.slug === slug);
  return { title: d ? `${d.praia.nome} hoje` : "Praia" };
}

const LOTACAO = {
  vazia: { texto: "🏝️ Vazia", curto: "Vazia", classe: "bg-menta text-tinta" },
  ok: { texto: "🙂 Movimento ok", curto: "Ok", classe: "bg-sol text-tinta" },
  lotada: { texto: "🥵 Lotada", curto: "Lotada", classe: "bg-coral text-tinta" },
};

const FONTE_LOTACAO = {
  estimativa: "Estimativa pelo dia, horário e clima.",
  misto: "Estimativa ajustada por avisos recentes de banhistas.",
  reportes: "Baseado em avisos recentes de banhistas.",
};

const AGUA = {
  propria: { texto: "💧 Própria para banho", curto: "Própria", classe: "bg-menta text-tinta" },
  impropria: {
    texto: "🚫 IMPRÓPRIA para banho",
    curto: "Imprópria",
    classe: "bg-coral text-tinta",
  },
  sem_dados: {
    texto: "Sem boletim recente",
    curto: "Sem dados",
    classe: "bg-white text-tinta dark:bg-slate-900 dark:text-slate-100",
  },
};

function Info({
  rotulo,
  valor,
  icone,
  fundo = "azul",
}: {
  rotulo: string;
  valor: string;
  icone: NomeIcone;
  fundo?: "azul" | "sol" | "coral" | "menta" | "areia";
}) {
  return (
    <div className="cartao flex flex-col items-center gap-1.5 p-3 text-center">
      <Bloco nome={icone} fundo={fundo} tamanho={40} />
      <dt className="text-[11px] font-semibold text-slate-500">{rotulo}</dt>
      <dd className="text-sm leading-tight font-extrabold">{valor}</dd>
    </div>
  );
}

export default async function PaginaPraia({ params, searchParams }: PageProps<"/praia/[slug]">) {
  const { slug } = await params;
  const perfil = lerPerfil((await searchParams).perfil);
  const dados = await carregarDadosDoDia();
  const d = dados.praias.find((p) => p.praia.slug === slug);
  if (!d) notFound();

  const { praia } = d;
  const db = clientePublico();
  const [{ data: estacionamentos }, { data: anuncios }] = await Promise.all([
    db.from("estacionamentos").select("*").eq("praia_id", praia.id).eq("ativo", true),
    // RLS já filtra só anúncios ativos e vigentes.
    db.from("anunciantes").select("*").eq("praia_id", praia.id),
  ]);
  const listaAnuncios = (anuncios ?? []) as Anunciante[];
  const semente = dados.horaReferencia;
  const destaquePraia = escolherDestaque(
    listaAnuncios.filter((a) => a.categoria !== "estacionamento"),
    semente,
  );
  const destaqueEstac = escolherDestaque(
    listaAnuncios.filter((a) => a.categoria === "estacionamento"),
    semente,
  );
  const resultado = avaliarPraia(entradaMotor(d, perfil, dados.data), dados.pesos);
  const outros = PERFIS_USUARIO.filter((p) => p !== perfil).map((p) => ({
    perfil: p,
    nota: avaliarPraia(entradaMotor(d, p, dados.data), dados.pesos).nota,
  }));
  const agora = horaLocal();
  const horaAtual = d.horas.find((h) => h.t === agora) ?? null;
  const c = resultado.condicoes;
  const mares = extremosMare(d.horas)
    .filter((m) => m.t >= agora)
    .slice(0, 2);
  const tendencia = tendenciaMare(d.horas, agora);
  const sol = horariosSol(new Date(), praia.lat, praia.lng);
  const agua = AGUA[d.agua.status];

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 pb-36">
        <div className="relative h-80 overflow-hidden rounded-b-[2.5rem] sm:mt-4 sm:rounded-[2.5rem]">
          {/* A ilustração fica por baixo: aparece se não houver fotos ou se elas não carregarem. */}
          <Cena
            semente={praia.slug}
            agitacao={agitacaoDaOnda(c.ondaEfetivaM)}
            aviso={d.agua.status === "impropria"}
            className="absolute inset-0 h-full w-full"
            titulo={`Ilustração da praia ${praia.nome}`}
          />
          {d.fotos.length > 0 && <Galeria fotos={d.fotos} nome={praia.nome} />}
          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4">
            <Link
              href={`/?perfil=${perfil}`}
              aria-label="Voltar para todas as praias"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-tinta backdrop-blur"
            >
              ←
            </Link>
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-tinta backdrop-blur">
              {ROTULOS.abrigo[praia.abrigo]}
            </span>
          </div>
        </div>

        <div className="relative z-10 mx-4 -mt-12">
          <header className="cartao p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-3xl leading-tight">{praia.nome}</h1>
                <p className="mt-0.5 text-sm text-slate-500">
                  📍 {ROTULOS.regiao[praia.regiao]} · Ubatuba
                </p>
              </div>
              <Nota nota={resultado.nota} grande />
            </div>
            <p className="mt-3 flex flex-wrap gap-2 text-xs">
              {outros.map((o) => (
                <Link
                  key={o.perfil}
                  href={`/praia/${praia.slug}?perfil=${o.perfil}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ceu px-2.5 py-1 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  {ROTULO_PERFIL[o.perfil].nome}{" "}
                  <Estrelas valor={notaParaEstrelas(o.nota)} tamanho={11} />
                </Link>
              ))}
            </p>
          </header>
        </div>

        <div className="px-4">
          <div className="mt-4">
            <SeletorPerfil atual={perfil} base={`/praia/${praia.slug}`} />
          </div>
          <div className="mt-2">
            <Abas
              abas={[
                {
                  id: "resumo",
                  rotulo: "Resumo",
                  emoji: "⭐",
                  conteudo: (
                    <>
                      {resultado.alertas.map((a) => (
                        <p
                          key={a.tipo}
                          role="alert"
                          className={`mt-3 rounded-2xl p-3 text-sm font-bold text-tinta ${a.tipo === "agua_impropria" ? "bg-coral" : "bg-sol"}`}
                        >
                          ⚠️ {a.texto}
                        </p>
                      ))}
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <Info
                          icone="onda"
                          rotulo="Onda aqui"
                          valor={fmtNum(c.ondaEfetivaM, 1, " m")}
                        />
                        <Info icone="gota" fundo="menta" rotulo="Água" valor={agua.curto} />
                        <Info
                          icone="pessoas"
                          fundo="coral"
                          rotulo="Lotação"
                          valor={LOTACAO[rotuloLotacao(d.lotacaoPraia)].curto}
                        />
                      </div>
                      <section className="cartao mt-4 p-5">
                        <h2 className="titulo-secao">Por que essa nota?</h2>
                        <ul className="mt-3 flex flex-col gap-2 text-sm">
                          {resultado.motivos.map((m, i) => (
                            <li key={i} className="flex gap-2">
                              <span aria-hidden>
                                {m.efeito === "positivo"
                                  ? "✅"
                                  : m.efeito === "negativo"
                                    ? "🔻"
                                    : "•"}
                              </span>
                              <span>{m.texto}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </>
                  ),
                },
                {
                  id: "mar",
                  rotulo: "Mar e tempo",
                  emoji: "🌊",
                  conteudo: (
                    <section>
                      <dl className="grid grid-cols-3 gap-3">
                        <Info
                          icone="onda"
                          rotulo="Onda aqui"
                          valor={fmtNum(c.ondaEfetivaM, 1, " m")}
                        />
                        <Info
                          icone="onda"
                          fundo="areia"
                          rotulo="Swell ao largo"
                          valor={`${fmtNum(c.swellM, 1, " m")} ${fmtDir(c.swellDir)}`}
                        />
                        <Info
                          icone="mare"
                          fundo="menta"
                          rotulo="Período"
                          valor={fmtNum(c.periodoS, 0, " s")}
                        />
                        <Info
                          icone="vento"
                          rotulo="Vento"
                          valor={`${fmtNum(c.ventoKmh, 0, " km/h")} ${fmtDir(c.ventoDir)}`}
                        />
                        <Info
                          icone="chuva"
                          fundo="areia"
                          rotulo="Chuva (máx.)"
                          valor={fmtNum(c.chuvaProbMax, 0, "%")}
                        />
                        <Info
                          icone="termometro"
                          fundo="coral"
                          rotulo="Água"
                          valor={fmtNum(horaAtual?.tempAguaC ?? null, 0, " °C")}
                        />
                        <Info
                          icone="sol"
                          fundo="sol"
                          rotulo="Agora"
                          valor={descreverTempo(horaAtual?.codigoTempo ?? null)}
                        />
                        <Info
                          icone="sol"
                          fundo="sol"
                          rotulo="Sol"
                          valor={`${sol.nascer ?? "—"} – ${sol.por ?? "—"}`}
                        />
                        <Info
                          icone="mare"
                          rotulo="Maré (estim.)"
                          valor={
                            mares.length
                              ? `${tendencia === "subindo" ? "↑" : tendencia === "baixando" ? "↓" : ""} ${mares
                                  .map(
                                    (m) =>
                                      `${m.tipo === "alta" ? "Alta" : "Baixa"} ${m.t.slice(11, 16)}`,
                                  )
                                  .join(", ")}`
                              : "—"
                          }
                        />
                      </dl>
                      {d.previsaoEm && (
                        <p className="mt-2 text-xs text-slate-500">
                          Previsão atualizada em{" "}
                          {new Date(d.previsaoEm).toLocaleString("pt-BR", {
                            timeZone: "America/Sao_Paulo",
                          })}
                          .
                        </p>
                      )}
                    </section>
                  ),
                },
                {
                  id: "agua",
                  rotulo: "Água",
                  emoji: "💧",
                  conteudo: (
                    <section className="cartao p-5">
                      <div className="flex items-center gap-3">
                        <Bloco nome="gota" tamanho={40} />
                        <h2 className="titulo-secao">Qualidade da água</h2>
                      </div>
                      <p
                        className={`mt-2 inline-block rounded-full px-4 py-2 text-sm font-bold ${agua.classe}`}
                      >
                        {agua.texto}
                        {d.agua.dataAmostra && (
                          <span className="font-normal">
                            {" "}
                            · amostra de {d.agua.dataAmostra.split("-").reverse().join("/")}
                          </span>
                        )}
                      </p>
                    </section>
                  ),
                },
                {
                  id: "lotacao",
                  rotulo: "Lotação",
                  emoji: "👥",
                  conteudo: (
                    <section className="cartao p-5">
                      <div className="flex items-center gap-3">
                        <Bloco nome="pessoas" fundo="coral" tamanho={40} />
                        <h2 className="titulo-secao">Lotação agora</h2>
                      </div>
                      <p
                        className={`mt-2 inline-block rounded-full px-4 py-2 text-sm font-bold ${LOTACAO[rotuloLotacao(d.lotacaoPraia)].classe}`}
                      >
                        {LOTACAO[rotuloLotacao(d.lotacaoPraia)].texto}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {FONTE_LOTACAO[d.fonteLotacao]}
                        {dados.periodosAtivos.length > 0 &&
                          ` Hoje: ${dados.periodosAtivos.map((p) => p.nome).join(", ")}.`}
                      </p>
                      {d.reportes.length > 0 && (
                        <ul className="mt-3 flex flex-col gap-1 text-sm">
                          {d.reportes.slice(0, 6).map((r) => (
                            <li key={r.id} className="flex justify-between gap-2">
                              <span>{descreverReporte(r.tipo, r.valor, r.preco)}</span>
                              <span className="text-xs text-slate-500">
                                {tempoRelativo(r.criado_em)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <RegistrarVisualizacoes ids={d.reportes.map((r) => r.id)} />
                      <div className="mt-3">
                        <BlocoReporte
                          praiaId={praia.id}
                          lat={praia.lat}
                          lng={praia.lng}
                          raioM={CONFIG_LOTACAO.reportes.raioReporteM}
                          grupos={[
                            { titulo: "Como está a praia?", opcoes: OPCOES_LOTACAO },
                            { titulo: "Algum alerta?", opcoes: OPCOES_ALERTA },
                          ]}
                        />
                        <MeusAvisos praiaId={praia.id} />
                      </div>
                    </section>
                  ),
                },
                {
                  id: "estacionar",
                  rotulo: "Estacionar",
                  emoji: "🚗",
                  conteudo: (
                    <OndeEstacionar
                      praia={praia}
                      pontos={(estacionamentos ?? []) as Estacionamento[]}
                      lotacaoEstacionamento={d.lotacaoEstacionamento}
                      reportes={d.reportes}
                      dicaChegada={d.dicaChegada}
                      destaque={destaqueEstac ? <Destaque anuncio={destaqueEstac} /> : undefined}
                    />
                  ),
                },
                {
                  id: "sobre",
                  rotulo: "Sobre",
                  emoji: "🌺",
                  conteudo: (
                    <div className="cartao p-5">
                      <h2 className="titulo-secao">Sobre a praia</h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {praia.descricao ?? "Ainda sem descrição."}
                      </p>
                      <p className="mt-4 text-xs font-bold text-slate-500 uppercase">Boa para</p>
                      <p className="mt-1 flex flex-wrap gap-2">
                        {praia.perfis.map((pf) => (
                          <span
                            key={pf}
                            className="rounded-full bg-ceu px-3 py-1 text-xs font-semibold dark:bg-slate-800"
                          >
                            {ROTULOS.perfil[pf]}
                          </span>
                        ))}
                      </p>
                      <p className="mt-4 text-xs font-bold text-slate-500 uppercase">Estrutura</p>
                      <p className="mt-1 flex flex-wrap gap-2">
                        {(Object.keys(praia.estrutura) as (keyof typeof praia.estrutura)[]).map(
                          (k) => (
                            <span
                              key={k}
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${praia.estrutura[k] ? "bg-oceano-claro text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200" : "bg-slate-100 text-slate-400 line-through dark:bg-slate-800"}`}
                            >
                              {ROTULOS.estrutura[k]}
                            </span>
                          ),
                        )}
                      </p>
                      {destaquePraia && <Destaque anuncio={destaquePraia} />}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </main>
      <Rodape />
      <div
        className="fixed inset-x-0 bottom-[76px] z-[999] flex justify-center px-4 print:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <a
          href={linksComoChegar(praia.lat, praia.lng).googleMaps}
          target="_blank"
          rel="noreferrer"
          className="botao flex w-full max-w-sm items-center justify-center gap-2 py-3.5 text-base"
        >
          🚗 Como chegar
        </a>
      </div>
      <NavInferior ativo="inicio" perfil={perfil} />
    </>
  );
}
