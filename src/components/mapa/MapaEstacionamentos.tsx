"use client";

import "leaflet/dist/leaflet.css";
import { TILE_ATRIBUICAO, TILE_SUBDOMINIOS, TILE_URL } from "./tiles";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";

export interface PontoMapa {
  id: string;
  nome: string;
  lat: number;
  lng: number;
  nivel: "tem_vaga" | "pouca_vaga" | "lotado";
}

const COR = { tem_vaga: "#9fe3c4", pouca_vaga: "#ffe08a", lotado: "#f4837c" };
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
      className="rabisco h-60 w-full"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATRIBUICAO} subdomains={TILE_SUBDOMINIOS} />
      <CircleMarker
        center={[praia.lat, praia.lng]}
        radius={8}
        pathOptions={{ color: "#141414", weight: 2.5, fillColor: "#f6a5a0", fillOpacity: 1 }}
      >
        <Tooltip permanent direction="top">
          🏖️ {praia.nome}
        </Tooltip>
      </CircleMarker>
      {pontos.map((p, i) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={9}
          pathOptions={{ color: "#141414", weight: 2.5, fillColor: COR[p.nivel], fillOpacity: 1 }}
        >
          <Tooltip direction="top">{`P${i + 1} · ${p.nome}`}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
