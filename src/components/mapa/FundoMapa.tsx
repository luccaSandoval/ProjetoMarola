"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import { useEffect } from "react";
import { TileLayer, useMap } from "react-leaflet";
import { ATRIBUICAO, ESTILO_VETORIAL, TILE_URL_RASTER } from "./tiles";

/** Camada de fundo: vetorial (OpenFreeMap) por padrão, ou raster se configurado. */
export function FundoMapa() {
  if (TILE_URL_RASTER) return <TileLayer url={TILE_URL_RASTER} attribution={ATRIBUICAO} />;
  return <FundoVetorial />;
}

function FundoVetorial() {
  const map = useMap();
  useEffect(() => {
    // Worker servido de /public (ver scripts/copiar-worker-mapa.mjs).
    setWorkerUrl("/maplibre-gl-worker.mjs");
    // "attribution" é opção padrão de camadas do Leaflet (a tipagem do plugin não a declara).
    const opcoes = { style: ESTILO_VETORIAL, attribution: ATRIBUICAO };
    const camada = maplibreGL(opcoes as Parameters<typeof maplibreGL>[0]).addTo(map);
    return () => {
      map.removeLayer(camada);
    };
  }, [map]);
  return null;
}
