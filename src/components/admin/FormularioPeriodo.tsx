"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/app/admin/acoes";

export function FormularioPeriodo({
  acao,
}: {
  acao: (estado: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
}) {
  const [estado, formAction, pendente] = useActionState(acao, {});
  return (
    <form action={formAction} className="grupo">
      <legend>Adicionar período</legend>
      {estado.erro && (
        <p className="rounded bg-red-100 p-2 text-sm text-red-800 sm:col-span-2">
          {estado.erro}{" "}
          {Object.values(estado.erros ?? {})
            .flat()
            .join(" · ")}
        </p>
      )}
      {estado.ok && (
        <p className="rounded bg-green-100 p-2 text-sm text-green-800 sm:col-span-2">Adicionado!</p>
      )}
      <label className="rotulo">
        Nome
        <input name="nome" className="campo" required placeholder="Festival de Inverno" />
      </label>
      <label className="rotulo">
        Tipo
        <select name="tipo" className="campo">
          <option value="feriado">Feriado (substitui o fim de semana)</option>
          <option value="evento">Evento (substitui o fim de semana)</option>
          <option value="temporada">Temporada (multiplica tudo)</option>
        </select>
      </label>
      <label className="rotulo">
        Início
        <input name="inicio" type="date" className="campo" required />
      </label>
      <label className="rotulo">
        Fim (vazio = um dia)
        <input name="fim" type="date" className="campo" />
      </label>
      <label className="rotulo">
        Multiplicador de lotação (1 = normal; 2 = dobro)
        <input name="multiplicador" defaultValue="1.5" className="campo" inputMode="decimal" />
      </label>
      <div className="flex items-end">
        <button className="botao" disabled={pendente}>
          Adicionar
        </button>
      </div>
    </form>
  );
}
