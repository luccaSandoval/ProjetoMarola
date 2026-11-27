/**
 * Ingestão de dados públicos pela linha de comando.
 *
 *   npm run ingerir                    # previsão + balneabilidade
 *   npm run ingerir -- estacionamentos # seed de estacionamentos do OSM (rodar de vez em quando)
 *   npm run ingerir:agendado           # fica rodando: previsão a cada 2h, balneabilidade a cada 12h
 */
import { executarIngestao, FONTES, type Fonte } from "../src/lib/ingestao";
import { clienteServico } from "../src/lib/supabase/servico";

const HORA = 3_600_000;
const AGENDA: { fonte: Fonte; intervalo: number }[] = [
  { fonte: "previsao", intervalo: 2 * HORA },
  { fonte: "balneabilidade", intervalo: 12 * HORA },
];

async function rodar(fontes: Fonte[]) {
  const db = clienteServico();
  let falhou = false;
  for (const f of fontes) {
    const r = await executarIngestao(db, f);
    const quando = new Date().toLocaleString("pt-BR");
    console.log(`[${quando}] ${r.sucesso ? "✔" : "✖"} ${f}: ${r.mensagem}`);
    falhou ||= !r.sucesso;
  }
  return !falhou;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--agendado")) {
    console.log("Agendador iniciado (Ctrl+C para parar).");
    for (const { fonte, intervalo } of AGENDA) {
      await rodar([fonte]);
      setInterval(() => void rodar([fonte]), intervalo);
    }
    return;
  }
  const pedidas = args.filter((a) => !a.startsWith("--"));
  const fontes: Fonte[] =
    pedidas.length === 0
      ? ["previsao", "balneabilidade"]
      : pedidas.includes("todas")
        ? [...FONTES]
        : (pedidas.filter((p) => (FONTES as readonly string[]).includes(p)) as Fonte[]);
  if (fontes.length === 0) {
    console.error(`Fontes válidas: ${FONTES.join(", ")}, todas`);
    process.exit(1);
  }
  const ok = await rodar(fontes);
  process.exit(ok ? 0 : 1);
}

void main();
