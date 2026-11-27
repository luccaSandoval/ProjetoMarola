"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { distanciaMetros } from "@/lib/geo";
import { mensagemErroReporte, type OpcaoReporte } from "@/lib/reportes";
import { clienteNavegador } from "@/lib/supabase/navegador";

type Estado =
  | { fase: "inicio" }
  | { fase: "localizando" }
  | { fase: "longe"; distancia: number }
  | { fase: "sem_gps"; motivo: string }
  | { fase: "pronto" }
  | { fase: "enviando" }
  | { fase: "enviado"; texto: string }
  | { fase: "erro"; texto: string };

const IGNORAR_DISTANCIA = process.env.NEXT_PUBLIC_REPORTE_IGNORAR_DISTANCIA === "true";

export interface GrupoOpcoes {
  titulo: string;
  opcoes: OpcaoReporte[];
}

interface Props {
  praiaId: string;
  lat: number;
  lng: number;
  raioM: number;
  grupos: GrupoOpcoes[];
  estacionamentoId?: string;
  rotuloBotao?: string;
  /** Campo de preço (R$) para reportes de cobrança de estacionamento. */
  comPreco?: boolean;
}

/** Garante uma sessão (anônima) no Supabase e devolve o cliente. */
async function clienteComSessao() {
  const sb = clienteNavegador();
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    const { error } = await sb.auth.signInAnonymously();
    if (error) throw error;
  }
  return sb;
}

export function BlocoReporte({
  praiaId,
  lat,
  lng,
  raioM,
  grupos,
  estacionamentoId,
  rotuloBotao = "Estou aqui: avisar como está",
  comPreco = false,
}: Props) {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ fase: "inicio" });
  const [preco, setPreco] = useState("");

  function verificarDistancia() {
    if (IGNORAR_DISTANCIA) return setEstado({ fase: "pronto" });
    if (!("geolocation" in navigator)) {
      return setEstado({ fase: "sem_gps", motivo: "Seu navegador não informa a localização." });
    }
    setEstado({ fase: "localizando" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // A posição é usada só aqui, no aparelho. Nunca é enviada ao servidor.
        const d = distanciaMetros(
          { lat, lng },
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
        );
        setEstado(d <= raioM ? { fase: "pronto" } : { fase: "longe", distancia: d });
      },
      () =>
        setEstado({
          fase: "sem_gps",
          motivo: "Não conseguimos sua localização (permissão negada?).",
        }),
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 120_000 },
    );
  }

  async function enviar(opcao: OpcaoReporte) {
    setEstado({ fase: "enviando" });
    try {
      const sb = await clienteComSessao();
      const valorPreco = comPreco ? Number(preco.replace(",", ".")) : null;
      if (comPreco && (!Number.isFinite(valorPreco) || valorPreco === null || valorPreco <= 0)) {
        setEstado({ fase: "erro", texto: "Informe quanto estão cobrando (R$)." });
        return;
      }
      const { error } = await sb.rpc("criar_reporte", {
        p_praia_id: praiaId,
        p_tipo: opcao.tipo,
        p_valor: opcao.valor,
        p_estacionamento_id: estacionamentoId ?? null,
        p_preco: valorPreco,
      });
      if (error) throw error;
      setEstado({
        fase: "enviado",
        texto: "Valeu! Seu aviso já aparece para quem está decidindo onde ir.",
      });
      router.refresh();
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
      setEstado({ fase: "erro", texto: mensagemErroReporte(msg) });
    }
  }

  if (estado.fase === "inicio" || estado.fase === "localizando") {
    return (
      <button
        onClick={verificarDistancia}
        className="botao w-full"
        disabled={estado.fase === "localizando"}
      >
        {estado.fase === "localizando" ? "Verificando se você está na praia…" : rotuloBotao}
      </button>
    );
  }
  if (estado.fase === "longe") {
    return (
      <p className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800">
        Você está a {(estado.distancia / 1000).toFixed(1).replace(".", ",")} km daqui. Só dá para
        avisar estando a até {raioM} m. Sua localização não é enviada nem guardada.
      </p>
    );
  }
  if (estado.fase === "sem_gps") {
    return <p className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800">{estado.motivo}</p>;
  }
  if (estado.fase === "enviado") {
    return <p className="rounded-lg bg-emerald-100 p-3 text-sm text-emerald-900">{estado.texto}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {estado.fase === "erro" && (
        <p className="rounded-lg bg-rose-100 p-3 text-sm text-rose-900">{estado.texto}</p>
      )}
      {comPreco && (
        <label className="rotulo">
          Quanto estão cobrando? (R$)
          <input
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            inputMode="decimal"
            className="campo"
            placeholder="20"
          />
        </label>
      )}
      {grupos.map((g) => (
        <div key={g.titulo}>
          <p className="text-sm font-medium">{g.titulo}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {g.opcoes.map((o) => (
              <button
                key={o.valor}
                onClick={() => enviar(o)}
                disabled={estado.fase === "enviando"}
                className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm hover:border-cyan-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
              >
                <span aria-hidden>{o.emoji}</span> {o.rotulo}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
