import { rotuloEstrelas } from "@/lib/estrelas";

const PONTAS =
  "M12 2.6 L14.8 8.6 L21.3 9.3 L16.4 13.7 L17.8 20.2 L12 16.9 L6.2 20.2 L7.6 13.7 L2.7 9.3 L9.2 8.6 Z";

/** Uma estrela: cheia, meia (preenchida até a metade) ou vazia. */
function Estrela({ preenchimento, tamanho }: { preenchimento: 0 | 0.5 | 1; tamanho: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path d={PONTAS} fill="#e9dfd0" stroke="#d6c8b4" strokeWidth="1" strokeLinejoin="round" />
      {preenchimento > 0 && (
        <path
          d={PONTAS}
          fill="#f6b73c"
          stroke="#e09a1a"
          strokeWidth="1"
          strokeLinejoin="round"
          style={preenchimento === 0.5 ? { clipPath: "inset(0 50% 0 0)" } : undefined}
        />
      )}
    </svg>
  );
}

/** 5 estrelas com meias (valor de 0 a 5, em passos de 0,5). */
export function Estrelas({ valor, tamanho = 16 }: { valor: number; tamanho?: number }) {
  return (
    <span role="img" aria-label={rotuloEstrelas(valor)} className="inline-flex items-center gap-px">
      {[0, 1, 2, 3, 4].map((i) => {
        const resto = valor - i;
        const p = resto >= 1 ? 1 : resto >= 0.5 ? 0.5 : 0;
        return <Estrela key={i} preenchimento={p} tamanho={tamanho} />;
      })}
    </span>
  );
}
