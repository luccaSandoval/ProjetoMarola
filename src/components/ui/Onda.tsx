import Link from "next/link";
import { Hibisco } from "@/components/ui/Hibisco";

/** Faixa decorativa de onda (verde-água) com chamada para o boletim — como o rodapé da referência. */
export function BannerOnda() {
  return (
    <Link
      href="/boletim"
      className="relative mt-8 block overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1d8a8a] to-[#12555b] p-5 text-white sombra-suave"
    >
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-20 w-full opacity-40"
      >
        <path d="M0 70 C 60 40 120 100 200 70 S 340 40 400 70 V 120 H 0 Z" fill="#8ccfc8" />
        <path d="M0 90 C 70 70 140 115 220 92 S 350 75 400 95 V 120 H 0 Z" fill="#dff1ef" />
      </svg>
      <span className="relative flex items-start justify-between gap-3">
        <span>
          <span className="block text-lg font-extrabold">Siga a maré 🌊</span>
          <span className="mt-1 block max-w-[16rem] text-sm text-white/85">
            O boletim de hoje, pronto para mandar no grupo da família.
          </span>
          <span className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-tinta">
            Ver boletim →
          </span>
        </span>
        <Hibisco tamanho={56} className="shrink-0 drop-shadow" />
      </span>
    </Link>
  );
}

/** Divisória de onda fina, para separar seções. */
export function Divisoria() {
  return (
    <svg viewBox="0 0 400 16" preserveAspectRatio="none" aria-hidden className="my-6 h-3 w-full">
      <path
        d="M0 8 Q 25 0 50 8 T 100 8 T 150 8 T 200 8 T 250 8 T 300 8 T 350 8 T 400 8"
        fill="none"
        stroke="#bfe3df"
        strokeWidth="2.5"
      />
    </svg>
  );
}
