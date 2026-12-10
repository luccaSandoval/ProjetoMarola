import { fmtNota } from "@/lib/apresentacao";
import { ROTULO_PERFIL_TEXTO } from "@/lib/textos";
import type { PerfilUsuario } from "@/lib/motor";

export interface ItemBoletim {
  nome: string;
  nota: number;
}

export interface DadosBoletim {
  dataExtenso: string;
  mar: string;
  tempo: string;
  melhores: Record<PerfilUsuario, ItemBoletim[]>;
  improprias: string[];
  monitoradas: number;
  maisCheias: string[];
  periodos: string[];
  url: string;
}

const nota = (n: number) => fmtNota(n);

/** Texto pronto para colar no WhatsApp (usa *negrito* do WhatsApp). */
export function textoWhatsapp(b: DadosBoletim): string {
  const linhas = [
    `🌊 *Boletim das praias de Ubatuba* · ${b.dataExtenso}`,
    "",
    `Mar: ${b.mar}`,
    `Tempo: ${b.tempo}`,
  ];
  if (b.periodos.length) linhas.push(`📅 ${b.periodos.join(", ")}`);
  linhas.push("");
  for (const perfil of Object.keys(b.melhores) as PerfilUsuario[]) {
    if (b.melhores[perfil].length === 0) continue;
    const top = b.melhores[perfil].map((i) => `${i.nome} (${nota(i.nota)})`).join(", ");
    linhas.push(`${ROTULO_PERFIL_TEXTO[perfil]}: ${top}`);
  }
  linhas.push("");
  linhas.push(
    b.improprias.length
      ? `⚠️ Água imprópria (CETESB): ${b.improprias.join(", ")}`
      : `✅ Todas as ${b.monitoradas} praias monitoradas próprias para banho (CETESB)`,
  );
  if (b.maisCheias.length) linhas.push(`👥 Devem encher mais: ${b.maisCheias.join(", ")}`);
  linhas.push("", `Detalhes e estacionamento: ${b.url}`);
  return linhas.join("\n");
}
