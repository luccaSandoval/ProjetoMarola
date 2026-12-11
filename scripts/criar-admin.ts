/**
 * Cria (ou promove) um usuário administrador.
 * Uso: npm run admin:criar -- email@exemplo.com "senha-forte"
 */
import { clienteServico } from "../src/lib/supabase/servico";

async function main() {
  const [email, senha] = process.argv.slice(2);
  if (!email || !senha) {
    console.error('Uso: npm run admin:criar -- email@exemplo.com "senha-forte"');
    process.exit(1);
  }
  const supabase = clienteServico();

  let userId: string | undefined;
  const { data: criado, error } = await supabase.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });
  if (error) {
    // Usuário já existe: procura pelo e-mail.
    const { data: lista } = await supabase.auth.admin.listUsers({ perPage: 1000 });
    userId = lista?.users.find((u) => u.email === email)?.id;
    if (!userId) throw error;
  } else {
    userId = criado.user.id;
  }

  const { error: erroAdmin } = await supabase.from("admins").upsert({ user_id: userId });
  if (erroAdmin) throw erroAdmin;
  console.log(`✔ ${email} agora é admin.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
