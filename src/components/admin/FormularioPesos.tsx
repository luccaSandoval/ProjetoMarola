"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/app/admin/acoes";

export function FormularioPesos({
  atual,
  acao,
}: {
  atual: string;
  acao: (estado: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
}) {
  const [estado, formAction, pendente] = useActionState(acao, {});
  return (
    <form action={formAction} className="flex flex-col gap-2">
      {estado.erro && <p className="rounded bg-red-100 p-2 text-sm text-red-800">{estado.erro}</p>}
      {estado.ok && (
        <p className="rounded bg-green-100 p-2 text-sm text-green-800">Pesos salvos e aplicados.</p>
      )}
      <textarea
        name="pesos"
        defaultValue={atual}
        rows={14}
        className="campo font-mono text-xs"
        spellCheck={false}
      />
      <div>
        <button className="botao" disabled={pendente}>
          Salvar sobrescritas
        </button>
      </div>
    </form>
  );
}
