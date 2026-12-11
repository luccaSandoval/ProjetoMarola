import type { Metadata } from "next";
import { FormularioPesos } from "@/components/admin/FormularioPesos";
import { PESOS_PADRAO } from "@/config/motor";
import { exigirAdmin } from "@/lib/admin";
import { salvarPesos } from "../acoes";

export const metadata: Metadata = { title: "Pesos do motor · admin" };

export default async function AdminMotor() {
  const { supabase } = await exigirAdmin();
  const { data } = await supabase
    .from("config_motor")
    .select("pesos, atualizado_em")
    .eq("id", 1)
    .maybeSingle();
  const atual = JSON.stringify(data?.pesos ?? {}, null, 2);

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-xl font-bold">Pesos do motor</h1>
        <p className="mt-1 text-sm text-slate-500">
          Escreva só o que quer mudar, no mesmo formato dos padrões abaixo. Ex.:{" "}
          <code>{'{"familia": {"penalidadeOndaMax": 5}}'}</code>. Deixe <code>{"{}"}</code> para
          usar só os padrões do código (<code>src/config/motor.ts</code>).
        </p>
        {data?.atualizado_em && (
          <p className="text-xs text-slate-500">
            Última alteração:{" "}
            {new Date(data.atualizado_em).toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}
          </p>
        )}
      </div>
      <FormularioPesos atual={atual} acao={salvarPesos} />
      <details>
        <summary className="cursor-pointer text-sm font-medium">Ver pesos padrão</summary>
        <pre className="mt-2 overflow-x-auto rounded bg-slate-100 p-3 text-xs dark:bg-slate-800">
          {JSON.stringify(PESOS_PADRAO, null, 2)}
        </pre>
      </details>
    </section>
  );
}
