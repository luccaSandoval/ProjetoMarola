"use client";

import { useActionState, useState } from "react";
import type { EstadoFormulario } from "@/app/admin/acoes";
import { CATEGORIAS, ROTULO_CATEGORIA, type Anunciante } from "@/lib/anunciantes";

type Props = {
  anunciante?: Anunciante;
  praias: { id: string; nome: string }[];
  estacionamentos: { id: string; praia_id: string; nome: string | null }[];
  acao: (estado: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
};

export function FormularioAnunciante({ anunciante: a, praias, estacionamentos, acao }: Props) {
  const [estado, formAction, pendente] = useActionState(acao, {});
  const [categoria, setCategoria] = useState(a?.categoria ?? "quiosque");
  const [praiaId, setPraiaId] = useState(a?.praia_id ?? "");
  const erro = (c: string) =>
    estado.erros?.[c] ? (
      <span className="text-xs text-red-700">{estado.erros[c].join(" · ")}</span>
    ) : null;
  const hoje = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="grid gap-6">
      {estado.erro && <p className="rounded bg-red-100 p-3 text-sm text-red-800">{estado.erro}</p>}
      {estado.ok && <p className="rounded bg-green-100 p-3 text-sm text-green-800">Salvo!</p>}
      <fieldset className="grupo">
        <legend>Anunciante</legend>
        <label className="rotulo">
          Nome
          <input name="nome" defaultValue={a?.nome} className="campo" required />
          {erro("nome")}
        </label>
        <label className="rotulo">
          Categoria
          <select
            name="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as typeof categoria)}
            className="campo"
          >
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {ROTULO_CATEGORIA[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="rotulo">
          Praia
          <select
            name="praia_id"
            value={praiaId}
            onChange={(e) => setPraiaId(e.target.value)}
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
        {categoria === "estacionamento" && (
          <label className="rotulo">
            Ponto de estacionamento (opcional)
            <select
              name="estacionamento_id"
              defaultValue={a?.estacionamento_id ?? ""}
              className="campo"
            >
              <option value="">Nenhum</option>
              {estacionamentos
                .filter((e) => e.praia_id === praiaId)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome ?? "(sem nome)"}
                  </option>
                ))}
            </select>
            {erro("estacionamento_id")}
          </label>
        )}
      </fieldset>
      <fieldset className="grupo">
        <legend>Card de destaque</legend>
        <label className="rotulo sm:col-span-2">
          Título (até 80 caracteres)
          <input name="titulo" defaultValue={a?.titulo} className="campo" required maxLength={80} />
          {erro("titulo")}
        </label>
        <label className="rotulo sm:col-span-2">
          Texto curto (até 240)
          <textarea
            name="texto"
            defaultValue={a?.texto ?? ""}
            className="campo"
            rows={2}
            maxLength={240}
          />
        </label>
        <label className="rotulo">
          Imagem (URL, opcional)
          <input name="imagem_url" defaultValue={a?.imagem_url ?? ""} className="campo" />
          {erro("imagem_url")}
        </label>
        <label className="rotulo">
          Site (URL, opcional)
          <input
            name="link_url"
            defaultValue={a?.link_url ?? ""}
            className="campo"
            placeholder="https://"
          />
          {erro("link_url")}
        </label>
        <label className="rotulo">
          WhatsApp (opcional)
          <input
            name="whatsapp"
            defaultValue={a?.whatsapp ?? ""}
            className="campo"
            placeholder="5512999999999"
          />
          {erro("whatsapp")}
        </label>
      </fieldset>
      <fieldset className="grupo">
        <legend>Período</legend>
        <label className="rotulo">
          Início
          <input
            type="date"
            name="inicio"
            defaultValue={a?.inicio ?? hoje}
            className="campo"
            required
          />
        </label>
        <label className="rotulo">
          Fim
          <input type="date" name="fim" defaultValue={a?.fim} className="campo" required />
          {erro("fim")}
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="ativo" defaultChecked={a?.ativo ?? true} />
          Ativo
        </label>
        <label className="rotulo sm:col-span-2">
          Notas internas (contrato, valor, contato…)
          <textarea
            name="notas_internas"
            defaultValue={a?.notas_internas ?? ""}
            className="campo"
            rows={2}
          />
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
