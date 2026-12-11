"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Tooltip } from "react-leaflet";
import { FundoMapa } from "./FundoMapa";
import { iconeAPraia, iconeEstacionamento } from "./marcadores";

export interface PontoMapa {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  nivel: "tem_vaga" | "pouca_vaga" | "lotado";
}

export default function MapaEstacionamentos({
  praia,
  pontos,
}: {
  praia: { nome: string; lat: number; lng: number };
  pontos: PontoMapa[];
}) {
  return (
    <MapContainer
      center={[praia.lat, praia.lng]}
      zoom={15}
      scrollWheelZoom={false}
      className="h-60 w-full rounded-3xl"
    >
      <FundoMapa />
      <Marker position={[praia.lat, praia.lng]} icon={iconeAPraia()}>
        <Tooltip permanent direction="top">
          {praia.nome}
        </Tooltip>
      </Marker>
      {pontos.map((p, i) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={iconeEstacionamento(p.nivel, i + 1)}>
          <Tooltip direction="top">{`P${i + 1} · ${p.nome}`}</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
