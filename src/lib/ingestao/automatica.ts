import "server-only";
import { after } from "next/server";
import { clienteServico } from "@/lib/supabase/servico";
import { decidirAtualizacao } from "./frescor";
import { executarIngestao } from "./index";

/**
 * Atualização automática dos dados públicos enquanto o app roda localmente: quando a previsão
 * do banco está velha, o próprio servidor busca de novo (Open-Meteo e CETESB). Dispensa deixar
 * o agendador rodando. Desligue com MAROLA_ATUALIZAR_SOZINHO=false.
 */
const ESPERA_MAX_MS = 12_000;

/** Momento da última falha: espera um pouco antes de tentar de novo. */
let ultimaFalha: number | null = null;
let emAndamento: Promise<boolean> | null = null;

function ligada() {
  return (
    process.env.MAROLA_ATUALIZAR_SOZINHO !== "false" &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

function atualizar(): Promise<boolean> {
  emAndamento ??= (async () => {
    let ok = false;
    try {
      const db = clienteServico();
      const r = await executarIngestao(db, "previsao");
      if (r.sucesso) await executarIngestao(db, "balneabilidade");
      if (!r.sucesso) console.warn(`[marola] previsão não atualizada: ${r.mensagem}`);
      ok = r.sucesso;
    } catch (e) {
      console.warn("[marola] atualização automática falhou:", e);
    } finally {
      ultimaFalha = ok ? null : Date.now();
      emAndamento = null;
    }
    return ok;
  })();
  return emAndamento;
}

/**
 * Garante uma previsão recente. Devolve true se buscou dados novos agora (aí vale recarregar);
 * se só agendou para depois da resposta, devolve false.
 */
export async function garantirPrevisao(info: {
  buscadoEm: string | null;
  cobreAgora: boolean;
}): Promise<boolean> {
  if (!ligada()) return false;
  const acao = emAndamento
    ? "nada"
    : decidirAtualizacao({ ...info, agora: Date.now(), ultimaTentativa: ultimaFalha });
  if (acao === "fundo") {
    after(() => atualizar());
    return false;
  }
  if (acao === "agora") {
    const limite = new Promise<boolean>((ok) => setTimeout(() => ok(false), ESPERA_MAX_MS));
    return Promise.race([atualizar(), limite]);
  }
  return false;
}
