import { executarIngestao, FONTES, type Fonte } from "@/lib/ingestao";
import { clienteServico } from "@/lib/supabase/servico";

/**
 * Dispara uma ingestão: GET /api/cron/previsao (ou balneabilidade, estacionamentos, todas).
 * Protegido por "Authorization: Bearer $CRON_SECRET".
 */
export async function GET(request: Request, ctx: RouteContext<"/api/cron/[fonte]">) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return Response.json({ erro: "não autorizado" }, { status: 401 });
  }
  const { fonte } = await ctx.params;
  const alvo: Fonte[] =
    fonte === "todas" ? [...FONTES] : FONTES.includes(fonte as Fonte) ? [fonte as Fonte] : [];
  if (alvo.length === 0) return Response.json({ erro: "fonte desconhecida" }, { status: 404 });

  const db = clienteServico();
  const resultados = [];
  for (const f of alvo) resultados.push(await executarIngestao(db, f));
  const ok = resultados.every((r) => r.sucesso);
  return Response.json({ resultados }, { status: ok ? 200 : 502 });
}
