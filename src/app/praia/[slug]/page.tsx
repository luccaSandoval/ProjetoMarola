import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/ui/Carinha";
import { Nota } from "@/components/ui/Nota";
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
import type { Estacionamento } from "@/lib/estacionamento";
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
  vazia: { texto: "🏝️ Vazia", classe: "bg-menta text-tinta" },
  ok: { texto: "🙂 Movimento ok", classe: "bg-sol text-tinta" },
  lotada: { texto: "🥵 Lotada", classe: "bg-coral text-tinta" },
};

const FONTE_LOTACAO = {
  estimativa: "Estimativa pelo dia, horário e clima.",
  misto: "Estimativa ajustada por avisos recentes de banhistas.",
  reportes: "Baseado em avisos recentes de banhistas.",
};

const AGUA = {
  propria: { texto: "💧 Própria para banho", classe: "bg-menta text-tinta" },
  impropria: { texto: "🚫 IMPRÓPRIA para banho", classe: "bg-coral text-tinta" },
  sem_dados: {
    texto: "Sem boletim recente",
    classe: "bg-white text-tinta dark:bg-slate-900 dark:text-slate-100",
  },
};

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rabisco bg-white p-2 dark:bg-slate-900">
      <dt className="text-xs text-slate-500">{rotulo}</dt>
      <dd className="font-bold">{valor}</dd>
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
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-6">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/?perfil=${perfil}`} className="chip text-xs">
            ← Todas as praias
          </Link>
          <Link href={`/?perfil=${perfil}`} aria-label="Início">
            <Logo tamanho={28} />
          </Link>
        </div>
        <header className="mt-5 flex items-center gap-4">
          <Nota nota={resultado.nota} grande />
          <div>
            <h1 className="text-4xl leading-tight">{praia.nome}</h1>
            <p className="text-sm text-slate-500">
              {ROTULOS.regiao[praia.regiao]} · {ROTULOS.abrigo[praia.abrigo]} ·{" "}
              {outros
                .map(
                  (o) => `${ROTULO_PERFIL[o.perfil].nome} ${o.nota.toFixed(1).replace(".", ",")}`,
                )
                .join(" · ")}
            </p>
          </div>
        </header>

        <div className="mt-4">
          <SeletorPerfil atual={perfil} base={`/praia/${praia.slug}`} />
        </div>

        {resultado.alertas.map((a) => (
          <p
            key={a.tipo}
            role="alert"
            className={`rabisco mt-3 p-3 text-sm font-bold text-tinta ${a.tipo === "agua_impropria" ? "bg-coral" : "bg-sol"}`}
          >
            ⚠️ {a.texto}
          </p>
        ))}

        <section className="mt-4">
          <h2 className="titulo-secao">Por que essa nota?</h2>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {resultado.motivos.map((m, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden>
                  {m.efeito === "positivo" ? "✅" : m.efeito === "negativo" ? "🔻" : "•"}
                </span>
                <span>{m.texto}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="titulo-secao">Lotação agora</h2>
          <p
            className={`rabisco mt-2 inline-block px-3 py-2 text-sm font-bold ${LOTACAO[rotuloLotacao(d.lotacaoPraia)].classe}`}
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
                  <span className="text-xs text-slate-500">{tempoRelativo(r.criado_em)}</span>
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

        <OndeEstacionar
          praia={praia}
          pontos={(estacionamentos ?? []) as Estacionamento[]}
          lotacaoEstacionamento={d.lotacaoEstacionamento}
          reportes={d.reportes}
          dicaChegada={d.dicaChegada}
          destaque={destaqueEstac ? <Destaque anuncio={destaqueEstac} /> : undefined}
        />

        <section className="mt-8">
          <h2 className="titulo-secao">Mar e tempo</h2>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            <Info rotulo="Onda aqui (estimada)" valor={fmtNum(c.ondaEfetivaM, 1, " m")} />
            <Info
              rotulo="Swell ao largo"
              valor={`${fmtNum(c.swellM, 1, " m")} ${fmtDir(c.swellDir)}`}
            />
            <Info rotulo="Período" valor={fmtNum(c.periodoS, 0, " s")} />
            <Info
              rotulo="Vento"
              valor={`${fmtNum(c.ventoKmh, 0, " km/h")} ${fmtDir(c.ventoDir)}`}
            />
            <Info rotulo="Chuva (máx.)" valor={fmtNum(c.chuvaProbMax, 0, "%")} />
            <Info rotulo="Água" valor={fmtNum(horaAtual?.tempAguaC ?? null, 0, " °C")} />
            <Info rotulo="Agora" valor={descreverTempo(horaAtual?.codigoTempo ?? null)} />
            <Info rotulo="Sol" valor={`${sol.nascer ?? "—"} – ${sol.por ?? "—"}`} />
            <Info
              rotulo="Maré (estimativa)"
              valor={
                mares.length
                  ? `${tendencia === "subindo" ? "↑" : tendencia === "baixando" ? "↓" : ""} ${mares
                      .map((m) => `${m.tipo === "alta" ? "Alta" : "Baixa"} ${m.t.slice(11, 16)}`)
                      .join(", ")}`
                  : "—"
              }
            />
          </dl>
          {d.previsaoEm && (
            <p className="mt-2 text-xs text-slate-500">
              Previsão atualizada em{" "}
              {new Date(d.previsaoEm).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.
            </p>
          )}
        </section>

        <section className="mt-8">
          <h2 className="titulo-secao">Qualidade da água</h2>
          <p className={`rabisco mt-2 inline-block px-3 py-2 text-sm font-bold ${agua.classe}`}>
            {agua.texto}
            {d.agua.dataAmostra && (
              <span className="font-normal">
                {" "}
                · amostra de {d.agua.dataAmostra.split("-").reverse().join("/")}
              </span>
            )}
          </p>
        </section>

        {destaquePraia && <Destaque anuncio={destaquePraia} />}

        {praia.descricao && (
          <section className="mt-8">
            <h2 className="titulo-secao">Sobre a praia</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{praia.descricao}</p>
          </section>
        )}
      </main>
      <Rodape />
    </>
  );
}
