import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Renova a sessão do Supabase e protege as rotas /admin. */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL_INTERNA || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return resposta;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const ehLogin = pathname === "/admin/login";
  if (pathname.startsWith("/admin") && !ehLogin && (!user || user.is_anonymous)) {
    const destino = request.nextUrl.clone();
    destino.pathname = "/admin/login";
    return NextResponse.redirect(destino);
  }
  return resposta;
}

export const config = {
  matcher: ["/admin/:path*"],
};
