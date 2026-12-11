"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/app/admin/acoes";
import { ROTULO_TIPO, type Estacionamento, type TipoEstacionamento } from "@/lib/estacionamento";

type Props = {
  estacionamento?: Estacionamento;
  praias: { id: string; nome: string }[];
  praiaPadrao?: string;
  acao: (estado: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
};

const tri = (v: boolean | null | undefined) => (v === true ? "sim" : v === false ? "nao" : "");

export function FormularioEstacionamento({ estacionamento: e, praias, praiaPadrao, acao }: Props) {
  const [estado, formAction, pendente] = useActionState(acao, {});
  const erro = (c: string) =>
    estado.erros?.[c] ? (
      <span className="text-xs text-red-700">{estado.erros[c].join(" · ")}</span>
    ) : null;

  return (
    <form action={formAction} className="grid gap-6">
      {estado.erro && <p className="rounded bg-red-100 p-3 text-sm text-red-800">{estado.erro}</p>}
      {estado.ok && <p className="rounded bg-green-100 p-3 text-sm text-green-800">Salvo!</p>}
      <fieldset className="grupo">
        <legend>Ponto</legend>
        <label className="rotulo">
          Praia
          <select
            name="praia_id"
            defaultValue={e?.praia_id ?? praiaPadrao}
            className="campo"
            required
          >
            <option value="">Escolha…</option>
            {praias.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
          {erro("praia_id")}
        </label>
        <label className="rotulo">
          Nome (opcional)
          <input name="nome" defaultValue={e?.nome ?? ""} className="campo" />
        </label>
        <label className="rotulo">
          Tipo
          <select name="tipo" defaultValue={e?.tipo ?? "rua_gratuito"} className="campo">
            {(Object.keys(ROTULO_TIPO) as TipoEstacionamento[]).map((t) => (
              <option key={t} value={t}>
                {ROTULO_TIPO[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="rotulo">
          Horário
          <input
            name="horario"
            defaultValue={e?.horario ?? ""}
            className="campo"
            placeholder="8h–18h"
          />
        </label>
        <label className="rotulo">
          Latitude
          <input name="lat" defaultValue={e?.lat} className="campo" required inputMode="decimal" />
          {erro("lat")}
        </label>
        <label className="rotulo">
          Longitude
          <input name="lng" defaultValue={e?.lng} className="campo" required inputMode="decimal" />
          {erro("lng")}
        </label>
      </fieldset>
      <fieldset className="grupo">
        <legend>Detalhes</legend>
        <label className="rotulo">
          Capacidade aproximada (vagas)
          <input
            name="capacidade_aprox"
            defaultValue={e?.capacidade_aprox ?? ""}
            className="campo"
            inputMode="numeric"
          />
          {erro("capacidade_aprox")}
        </label>
        <label className="rotulo">
          Preço médio (R$, vazio = gratuito/desconhecido)
          <input
            name="preco_medio"
            defaultValue={e?.preco_medio ?? ""}
            className="campo"
            inputMode="decimal"
          />
          {erro("preco_medio")}
        </label>
        <label className="rotulo">
          Distância a pé até a areia (m)
          <input
            name="distancia_areia_m"
            defaultValue={e?.distancia_areia_m ?? ""}
            className="campo"
            inputMode="numeric"
          />
          {erro("distancia_areia_m")}
        </label>
        <div className="flex gap-4">
          {(["sombra", "seguranca"] as const).map((c) => (
            <label key={c} className="rotulo">
              {c === "sombra" ? "Sombra" : "Segurança"}
              <select name={c} defaultValue={tri(e?.[c])} className="campo">
                <option value="">Não sei</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </select>
            </label>
          ))}
        </div>
        <label className="rotulo sm:col-span-2">
          Notas internas
          <textarea
            name="notas_internas"
            defaultValue={e?.notas_internas ?? ""}
            rows={2}
            className="campo"
          />
        </label>
      </fieldset>
      <fieldset className="grupo">
        <legend>Status</legend>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="validado"
            defaultChecked={e?.status_validacao === "validado"}
          />
          Dados conferidos (validado)
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="ativo" defaultChecked={e?.ativo ?? true} />
          Ativo (aparece no app)
        </label>
      </fieldset>
      <div>
        <button className="botao" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
