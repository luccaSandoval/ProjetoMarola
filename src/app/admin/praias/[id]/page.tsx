import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioPraia } from "@/components/admin/FormularioPraia";
import { exigirAdmin } from "@/lib/admin";
import type { Praia } from "@/lib/tipos";
import { salvarPraia } from "../../acoes";

export const metadata: Metadata = { title: "Editar praia · admin" };

export default async function EditarPraia({ params }: PageProps<"/admin/praias/[id]">) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();

  if (id === "nova") {
    return (
      <section>
        <Link href="/admin/praias" className="text-sm hover:underline">
          ← Praias
        </Link>
        <h1 className="mt-2 text-xl font-bold">Nova praia</h1>
        <div className="mt-4">
          <FormularioPraia acao={salvarPraia.bind(null, null)} />
        </div>
      </section>
    );
  }

  const { data } = await supabase.from("praias").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const praia = data as Praia;

  return (
    <section>
      <Link href="/admin/praias" className="text-sm hover:underline">
        ← Praias
      </Link>
      <h1 className="mt-2 text-xl font-bold">{praia.nome}</h1>
      <p className="text-xs text-slate-500">
        Atualizado em {new Date(praia.atualizado_em).toLocaleString("pt-BR")}
      </p>
      <div className="mt-4">
        <FormularioPraia praia={praia} acao={salvarPraia.bind(null, praia.id)} />
      </div>
    </section>
  );
}
