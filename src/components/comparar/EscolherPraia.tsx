"use client";

/** Lista de praias que já envia o formulário ao escolher (sem precisar do botão). */
export function EscolherPraia({
  nome,
  rotulo,
  valor,
  praias,
}: {
  nome: "a" | "b";
  rotulo: string;
  valor: string | null;
  praias: { slug: string; nome: string }[];
}) {
  return (
    <label className="rotulo min-w-0 flex-1">
      <span className="text-xs font-semibold text-muted dark:text-slate-400">{rotulo}</span>
      <select
        name={nome}
        defaultValue={valor ?? ""}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="campo min-h-12 w-full text-[15px]"
      >
        <option value="" disabled>
          Escolha
        </option>
        {praias.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.nome}
          </option>
        ))}
      </select>
    </label>
  );
}
