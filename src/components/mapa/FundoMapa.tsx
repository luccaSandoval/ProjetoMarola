"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";
import { useEffect } from "react";
import { TileLayer, useMap } from "react-leaflet";
import { ATRIBUICAO, ESTILO_VETORIAL, TILE_URL_RASTER } from "./tiles";

/** Cores do design v4 sobre o estilo Positron: mar azul-claro e terra cor de areia. */
const COR_MAR = "#bfe0e4";
const COR_TERRA = "#f3efe6";

type MapaGL = ReturnType<ReturnType<typeof maplibreGL>["getMaplibreMap"]>;

/** Pinta mar e terra; devolve false se o estilo ainda não carregou. */
function pintarComCoresDoMarola(gl: MapaGL): boolean {
  const camadas = gl.getStyle()?.layers;
  if (!camadas?.length) return false;
  for (const c of camadas) {
    if (c.type === "background") gl.setPaintProperty(c.id, "background-color", COR_TERRA);
    else if (c.type === "fill" && /^water/.test(c.id))
      gl.setPaintProperty(c.id, "fill-color", COR_MAR);
  }
  return true;
}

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
    const gl = camada.getMaplibreMap();
    // Pinta uma vez, assim que o estilo chega (setPaintProperty dispara "styledata" de novo).
    const pintar = () => {
      let ok = false;
      try {
        ok = pintarComCoresDoMarola(gl);
      } catch {}
      if (ok) gl.off("styledata", pintar);
    };
    gl.on("styledata", pintar);
    return () => {
      gl.off("styledata", pintar);
      map.removeLayer(camada);
    };
  }, [map]);
  return null;
}
