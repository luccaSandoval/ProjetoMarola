import { z } from "zod";

const numOpcional = (min: number, max: number) =>
  z.preprocess(
    (v) =>
      v === null || v === undefined || (typeof v === "string" && v.trim() === "")
        ? null
        : Number(String(v).replace(",", ".")),
    z.number({ error: "Informe um número" }).min(min).max(max).nullable(),
  );

const numero = (min: number, max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v),
    z.number({ error: "Informe um número" }).min(min).max(max),
  );

const textoOpcional = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().max(500).nullable(),
);

const triEstado = z.preprocess(
  (v) => (v === "sim" ? true : v === "nao" ? false : null),
  z.boolean().nullable(),
);

export const esquemaEstacionamento = z.object({
  praia_id: z.uuid("Escolha a praia"),
  nome: textoOpcional,
  tipo: z.enum(["rua_gratuito", "particular_pago", "pousada_quiosque"]),
  lat: numero(-24.5, -22.5),
  lng: numero(-46, -44),
  capacidade_aprox: numOpcional(0, 5000).pipe(z.number().int().nullable()),
  preco_medio: numOpcional(0, 500),
  horario: textoOpcional,
  distancia_areia_m: numOpcional(0, 5000).pipe(z.number().int().nullable()),
  sombra: triEstado,
  seguranca: triEstado,
  status_validacao: z.enum(["a_validar", "validado"]),
  ativo: z.boolean(),
  notas_internas: textoOpcional,
});

export type DadosEstacionamento = z.infer<typeof esquemaEstacionamento>;

export function lerFormularioEstacionamento(form: FormData) {
  return esquemaEstacionamento.safeParse({
    praia_id: form.get("praia_id"),
    nome: form.get("nome") ?? "",
    tipo: form.get("tipo"),
    lat: form.get("lat"),
    lng: form.get("lng"),
    capacidade_aprox: form.get("capacidade_aprox"),
    preco_medio: form.get("preco_medio"),
    horario: form.get("horario") ?? "",
    distancia_areia_m: form.get("distancia_areia_m"),
    sombra: form.get("sombra"),
    seguranca: form.get("seguranca"),
    status_validacao: form.get("validado") === "on" ? "validado" : "a_validar",
    ativo: form.get("ativo") === "on",
    notas_internas: form.get("notas_internas") ?? "",
  });
}
