import type { Metadata } from "next";
import { TelaMapa, type PraiaNoMapa } from "@/components/mapa/TelaMapa";
import { NavInferior } from "@/components/ui/NavInferior";
import { lerPerfil, SeletorPerfil } from "@/components/ui/SeletorPerfil";
import { fmtNum } from "@/lib/clima";
import { linksComoChegar } from "@/lib/estacionamento";
import { carregarDadosDoDia, rankingDoDia } from "@/lib/painel";
import { descreverReporte, tempoRelativo } from "@/lib/reportes";
import { agoraNaPraia } from "@/lib/visao";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mapa" };

export default async function PaginaMapa({ searchParams }: PageProps<"/mapa">) {
  const perfil = lerPerfil((await searchParams).perfil);
  const dados = await carregarDadosDoDia();
  const agora = new Date();
  const praias: PraiaNoMapa[] = rankingDoDia(dados, perfil).map(({ item, resultado }) => {
    const a = agoraNaPraia(item, resultado.condicoes, agora);
    const vento = [a.ventoTipo, fmtNum(a.ventoKmh, 0, " km/h")].filter(Boolean).join(" ");
    return {
      slug: item.praia.slug,
      nome: item.praia.nome,
      lat: item.praia.lat,
      lng: item.praia.lng,
      nota: resultado.nota,
      lotacao: a.lotacao,
      condicoes: [
        fmtNum(a.ondaM, 1, " m"),
        a.swell.replace(/(\d)s$/, "$1 s"),
        vento,
        `água ${fmtNum(a.aguaC, 0, " °C")}`,
      ].join(" · "),
      aguaImpropria: item.agua.status === "impropria",
      reportes: item.reportes.map((r) => ({
        id: r.id,
        texto: descreverReporte(r.tipo, r.valor, r.preco),
        quando: tempoRelativo(r.criado_em, agora),
      })),
      detalhes: `/praia/${item.praia.slug}?perfil=${perfil}`,
      ir: linksComoChegar(item.praia.lat, item.praia.lng).googleMaps,
    };
  });

  return (
    <>
      <main className="relative h-[calc(100dvh-84px)] w-full overflow-hidden bg-sea">
        <h1 className="sr-only">Mapa das praias de Ubatuba</h1>
        <TelaMapa
          praias={praias}
          topo={
            <div className="rounded-full [&_.chip]:border-0 [&_.chip]:shadow-[0_2px_8px_rgba(14,42,56,0.12)]">
              <SeletorPerfil atual={perfil} base="/mapa" />
            </div>
          }
        />
      </main>
      <NavInferior ativo="mapa" perfil={perfil} />
    </>
  );
}
