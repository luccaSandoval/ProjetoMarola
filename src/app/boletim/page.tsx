import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Compartilhar } from "@/components/ui/Compartilhar";
import { corNota } from "@/components/ui/Nota";
import { textoWhatsapp, type DadosBoletim } from "@/lib/boletim";
import { primeiraMaiuscula } from "@/lib/datas";
import { descreverTempo, fmtDir, fmtNum } from "@/lib/clima";
import { horariosSol } from "@/lib/fontes/sol";
import { rotuloLotacao } from "@/lib/lotacao";
import { avaliarPraia, PERFIS_USUARIO, type PerfilUsuario } from "@/lib/motor";
import { carregarDadosDoDia, entradaMotor, rankingDoDia } from "@/lib/painel";
import { ROTULO_PERFIL_TEXTO } from "@/lib/textos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Boletim de hoje",
  description: "As melhores praias de Ubatuba hoje para família, surf e sossego.",
};

export default async function Boletim() {
  const dados = await carregarDadosDoDia();
  const agora = new Date();
  const dataExtenso = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });
  const sol = horariosSol(agora, -23.43, -45.07);

  // Condições gerais: usa a praia com previsão (o swell ao largo é o mesmo para a cidade).
  const ref = dados.praias.find((p) => p.horas.length > 0);
  const c = ref ? avaliarPraia(entradaMotor(ref, "surf", dados.data), dados.pesos).condicoes : null;
  const horaMeio = ref?.horas.find((h) => h.t === `${dados.data}T12:00`);

  const melhores = Object.fromEntries(
    PERFIS_USUARIO.map((p) => [
      p,
      rankingDoDia(dados, p)
        .filter((r) => !r.resultado.alertas.some((a) => a.tipo === "agua_impropria"))
        .slice(0, 3)
        .map((r) => ({ nome: r.item.praia.nome, nota: r.resultado.nota })),
    ]),
  ) as DadosBoletim["melhores"];

  const comBoletim = dados.praias.filter((p) => p.agua.status !== "sem_dados");
  const h = await headers();
  const url = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/`;

  const boletim: DadosBoletim = {
    dataExtenso,
    mar:
      c?.swellM != null
        ? `swell de ${fmtDir(c.swellDir)} de ${fmtNum(c.swellM, 1, " m")}, período ${fmtNum(c.periodoS, 0, " s")}`
        : "previsão indisponível",
    tempo: horaMeio
      ? `${descreverTempo(horaMeio.codigoTempo).toLowerCase()}, ${fmtNum(horaMeio.tempC, 0, " °C")}, vento ${fmtNum(c?.ventoKmh ?? null, 0, " km/h")} ${fmtDir(c?.ventoDir ?? null)}`.trim()
      : "—",
    melhores,
    improprias: dados.praias.filter((p) => p.agua.status === "impropria").map((p) => p.praia.nome),
    monitoradas: comBoletim.length,
    maisCheias: [...dados.praias]
      .sort((a, b) => b.lotacaoPraia - a.lotacaoPraia)
      .filter((p) => rotuloLotacao(p.lotacaoPraia) !== "vazia")
      .slice(0, 3)
      .map((p) => p.praia.nome),
    periodos: dados.periodosAtivos.map((p) => p.nome),
    url,
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-6">
      {/* Cartão compacto, fácil de virar print para Instagram/WhatsApp. */}
      <article
        id="cartao"
        className="w-full overflow-hidden rounded-3xl bg-gradient-to-b from-cyan-700 to-cyan-900 p-5 text-white shadow-xl"
      >
        <header>
          <p className="text-xs uppercase tracking-widest text-cyan-200">
            Boletim das praias · Ubatuba
          </p>
          <h1 className="mt-1 text-xl font-bold">{primeiraMaiuscula(dataExtenso)}</h1>
          <p className="mt-1 text-sm text-cyan-100">
            🌊 {boletim.mar} · ☀️ {sol.nascer}–{sol.por}
          </p>
          {boletim.periodos.length > 0 && (
            <p className="mt-1 text-xs text-cyan-200">📅 {boletim.periodos.join(" · ")}</p>
          )}
        </header>
        <div className="mt-3 grid gap-2">
          {(Object.keys(melhores) as PerfilUsuario[]).map((perfil) => (
            <section key={perfil} className="rounded-2xl bg-white/10 px-3 py-2">
              <h2 className="text-sm font-semibold">{ROTULO_PERFIL_TEXTO[perfil]}</h2>
              <ol className="mt-1 flex flex-col gap-0.5">
                {melhores[perfil].map((i, k) => (
                  <li key={i.nome} className="flex items-center justify-between text-sm">
                    <span>
                      {k + 1}. {i.nome}
                    </span>
                    <span className={`rounded-full px-2 text-xs font-bold ${corNota(i.nota)}`}>
                      {i.nota.toFixed(1).replace(".", ",")}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <footer className="mt-3 text-xs text-cyan-100">
          {boletim.improprias.length ? (
            <p className="font-semibold text-rose-200">
              ⚠️ Água imprópria: {boletim.improprias.join(", ")}
            </p>
          ) : (
            <p>✅ Praias monitoradas próprias para banho</p>
          )}
          {boletim.maisCheias.length > 0 && (
            <p>👥 Devem encher mais: {boletim.maisCheias.join(", ")}</p>
          )}
          <p className="mt-1 text-cyan-300">marola · dados Open-Meteo e CETESB</p>
        </footer>
      </article>

      <Compartilhar texto={textoWhatsapp(boletim)} url={url + "boletim"} />
      <p className="text-xs text-slate-500 print:hidden">
        Dica: tire um print do cartão para postar no Instagram.{" "}
        <Link href="/" className="underline">
          Voltar ao app
        </Link>
      </p>
    </main>
  );
}
