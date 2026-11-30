// Copia o worker do MapLibre para public/: o empacotador do Next não resolve o worker sozinho
// ("Worker failed to load"). Roda automaticamente após o npm install (postinstall).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

const origem = "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs";
if (existsSync(origem)) {
  mkdirSync("public", { recursive: true });
  copyFileSync(origem, "public/maplibre-gl-worker.mjs");
}
