/** fetch com timeout e novas tentativas (backoff exponencial) para APIs públicas. */
export async function buscarJson<T>(
  url: string,
  opcoes: RequestInit & { tentativas?: number; timeoutMs?: number } = {},
): Promise<T> {
  const { tentativas = 3, timeoutMs = 30_000, ...init } = opcoes;
  let ultimoErro: unknown;
  for (let i = 0; i < tentativas; i++) {
    try {
      const resp = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "User-Agent": "marola-app/0.1 (+ubatuba)", ...init.headers },
      });
      if (!resp.ok) {
        const corpo = await resp.text().catch(() => "");
        throw new Error(`HTTP ${resp.status} em ${new URL(url).host}: ${corpo.slice(0, 200)}`);
      }
      return (await resp.json()) as T;
    } catch (e) {
      ultimoErro = e;
      if (i < tentativas - 1) await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
  throw ultimoErro;
}
