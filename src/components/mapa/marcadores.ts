import L from "leaflet";

import { faixaNota, fmtNota } from "@/lib/apresentacao";

/** Cores da bolinha da nota no pino (mesma escala do quadradinho de nota). */
const COR_NOTA = {
  alta: "background:#0f766e;color:#ffffff",
  media: "background:#cfe9e4;color:#0e2a38",
  baixa: "background:#ede6d8;color:#0e2a38",
} as const;

const escapar = (t: string) =>
  t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Pino de praia em pílula: bolinha com a nota + nome (+ "Cheia"). O ativo fica escuro e maior. */
export function iconePraia(p: { nota: number; nome: string; cheia?: boolean }, ativo = false) {
  return L.divIcon({
    className: "marcador-marola",
    html: `<div class="pino-praia${ativo ? " ativo" : ""}"><span class="pino-nota" style="${COR_NOTA[faixaNota(p.nota)]}">${fmtNota(p.nota)}</span><span class="pino-nome">${escapar(p.nome)}</span>${p.cheia ? '<span class="pino-cheia">Cheia</span>' : ""}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

const ALFINETE = (cor: string, miolo: string, rotulo = "") => `
<svg xmlns="http://www.w3.org/2000/svg" width="34" height="42" viewBox="0 0 44 54" aria-hidden="true">
  <defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#0e2a38" flood-opacity=".28"/></filter></defs>
  <path filter="url(#s)" d="M22 51 C 22 51 4 33 4 20 A 18 18 0 0 1 40 20 C 40 33 22 51 22 51 Z"
        fill="#ffffff" stroke="${cor}" stroke-width="3"/>
  <circle cx="22" cy="20" r="14" fill="${cor}"/>
  ${miolo}
  ${rotulo}
</svg>`;

/** Guarda-solzinho (cabe no círculo de 28 px do alfinete). */
const GUARDA_SOL = `
  <path d="M11 20 Q22 6 33 20 Z" fill="#ffffff"/>
  <path d="M11 20 Q14.5 17 17.5 20 Q22 16.5 26.5 20 Q29.5 17 33 20" fill="#ff8f80"/>
  <rect x="21" y="19" width="2" height="12" rx="1" fill="#12343b"/>
  <path d="M15 31 Q22 28 29 31" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>`;

const COR_VAGA = { tem_vaga: "#7fd4c9", pouca_vaga: "#f2b544", lotado: "#e58a73" } as const;

/** Marcador de estacionamento: alfinete com "P" (ou "P1", "P2"…), na cor da situação das vagas. */
export function iconeEstacionamento(nivel: keyof typeof COR_VAGA, numero?: number, ativo = false) {
  const p = `<text x="22" y="25.5" text-anchor="middle" font-family="Inter, sans-serif"
    font-weight="800" font-size="15" fill="#12343b">P${numero ?? ""}</text>`;
  return L.divIcon({
    className: `marcador-marola${ativo ? " marcador-ativo" : ""}`,
    html: ALFINETE(COR_VAGA[nivel], "", p),
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    tooltipAnchor: [0, -36],
  });
}

/** A própria praia no mapa de estacionamento: guarda-sol em ink. */
export function iconeAPraia() {
  return L.divIcon({
    className: "marcador-marola",
    html: ALFINETE("#0e2a38", GUARDA_SOL),
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    tooltipAnchor: [0, -36],
  });
}
