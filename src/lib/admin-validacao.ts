import { z } from "zod";
import { mesclarPesos, PESOS_PADRAO } from "@/config/motor";

export const esquemaPeriodo = z
  .object({
    nome: z.string().trim().min(2, "Nome muito curto").max(80),
    tipo: z.enum(["feriado", "temporada", "evento"]),
    inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    fim: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
    multiplicador: z.preprocess(
      (v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v),
      z.number({ error: "Informe um número" }).min(0.1).max(5),
    ),
  })
  .refine((p) => p.fim >= p.inicio, { message: "O fim deve ser depois do início", path: ["fim"] });

export function lerPeriodoCalendario(form: FormData) {
  return esquemaPeriodo.safeParse({
    nome: form.get("nome") ?? "",
    tipo: form.get("tipo"),
    inicio: form.get("inicio") ?? "",
    fim: form.get("fim") || form.get("inicio") || "",
    multiplicador: form.get("multiplicador"),
  });
}

/** Coleta os caminhos "a.b.c" de todos os números de um objeto. */
function caminhosNumericos(obj: unknown, prefixo = ""): string[] {
  // Folhas = qualquer valor que não seja objeto (números, textos, booleanos...).
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    return Object.entries(obj).flatMap(([k, v]) =>
      caminhosNumericos(v, prefixo ? `${prefixo}.${k}` : k),
    );
  }
  return prefixo ? [prefixo] : [];
}

/**
 * Valida o JSON de sobrescrita dos pesos: precisa ser objeto, só pode conter chaves que existem
 * nos pesos padrão, e todos os valores finais precisam ser números finitos.
 */
export function validarPesos(
  texto: string,
): { ok: true; pesos: Record<string, unknown> } | { ok: false; erro: string } {
  let obj: unknown;
  try {
    obj = texto.trim() === "" ? {} : JSON.parse(texto);
  } catch {
    return { ok: false, erro: "JSON inválido. Confira vírgulas e aspas." };
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return { ok: false, erro: "O conteúdo precisa ser um objeto JSON ({ ... })." };
  }
  const validos = new Set(caminhosNumericos(PESOS_PADRAO));
  const enviados = caminhosNumericos(obj);
  const desconhecidos = enviados.filter((c) => !validos.has(c));
  if (desconhecidos.length) {
    return { ok: false, erro: `Chaves desconhecidas: ${desconhecidos.join(", ")}` };
  }
  const mesclado = mesclarPesos(obj);
  const ignorados = enviados.filter((c) => {
    const v = c.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj);
    const m = c.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], mesclado);
    return v !== m;
  });
  if (ignorados.length) return { ok: false, erro: `Valores inválidos em: ${ignorados.join(", ")}` };
  return { ok: true, pesos: obj as Record<string, unknown> };
}
