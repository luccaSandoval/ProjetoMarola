import type { Metadata } from "next";
import { entrar } from "../acoes";

export const metadata: Metadata = { title: "Entrar no admin" };

const MENSAGENS: Record<string, string> = {
  credenciais: "E-mail ou senha inválidos.",
  "sem-permissao": "Sua conta não tem acesso ao painel admin.",
};

export default async function LoginAdmin({ searchParams }: PageProps<"/admin/login">) {
  const { erro } = await searchParams;
  const mensagem = typeof erro === "string" ? MENSAGENS[erro] : undefined;
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 py-16">
      <h1 className="text-2xl font-bold">Painel admin</h1>
      {mensagem && <p className="mt-4 rounded bg-red-100 p-3 text-sm text-red-800">{mensagem}</p>}
      <form action={entrar} className="mt-6 flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          E-mail
          <input name="email" type="email" required className="campo" autoComplete="email" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Senha
          <input
            name="senha"
            type="password"
            required
            className="campo"
            autoComplete="current-password"
          />
        </label>
        <button className="botao">Entrar</button>
      </form>
    </main>
  );
}
