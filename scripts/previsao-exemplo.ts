/**
 * SÓ PARA DESENVOLVIMENTO: grava uma previsão de exemplo (fixture real do Open-Meteo, com as
 * datas deslocadas para hoje) quando a API estiver indisponível ou sem internet.
 * Uso: npm run dev:previsao-exemplo
 */
import marine from "../src/lib/fontes/__fixtures__/open-meteo-marine.json";
import { dataLocal } from "../src/lib/datas";
import { normalizarPrevisao } from "../src/lib/fontes/openMeteo";
import { clienteServico } from "../src/lib/supabase/servico";

async function main() {
  const db = clienteServico();
  const { data: praias, error } = await db.from("praias").select("id");
  if (error) throw error;
  const hoje = dataLocal();
  const base = normalizarPrevisao(1, (marine as unknown[])[0] as never, null)[0];
  const diaFixture = base[0].t.slice(0, 10);
  const deslocar = (t: string) => {
    const dias = (Date.parse(`${hoje}T00:00Z`) - Date.parse(`${diaFixture}T00:00Z`)) / 86_400_000;
    const d = new Date(Date.parse(`${t}:00Z`) + dias * 86_400_000);
    return d.toISOString().slice(0, 16);
  };
  const horas = base.map((h, i) => ({
    ...h,
    t: deslocar(h.t),
    ventoKmh: 10 + (i % 12),
    ventoDir: 90,
    chuvaProb: 10,
    tempC: 27,
    codigoTempo: 1,
  }));
  const linhas = praias.map((p) => ({ praia_id: p.id, horas, fonte: "exemplo" }));
  const { error: e2 } = await db.from("previsoes").upsert(linhas);
  if (e2) throw e2;
  console.log(`✔ previsão de exemplo gravada para ${linhas.length} praias (${hoje}).`);
}

void main();
