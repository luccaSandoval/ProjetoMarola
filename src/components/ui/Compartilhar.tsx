"use client";

import { useState } from "react";

export function Compartilhar({ texto, url }: { texto: string; url: string }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }
  async function compartilhar() {
    if (navigator.share) {
      await navigator
        .share({ title: "Boletim das praias de Ubatuba", text: texto, url })
        .catch(() => {});
    } else {
      await copiar();
    }
  }
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <button onClick={compartilhar} className="botao">
        Compartilhar
      </button>
      <button
        onClick={copiar}
        className="rounded border border-slate-300 px-4 py-2 text-sm dark:border-slate-700"
      >
        {copiado ? "Copiado!" : "Copiar texto para WhatsApp"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(texto)}`}
        target="_blank"
        rel="noreferrer"
        className="rounded border border-slate-300 px-4 py-2 text-sm dark:border-slate-700"
      >
        Enviar no WhatsApp
      </a>
    </div>
  );
}
