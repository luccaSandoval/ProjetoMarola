/**
 * Tema claro/escuro. A escolha fica no navegador (localStorage); sem escolha, segue o sistema.
 * O atributo `data-tema` no <html> é aplicado antes da pintura pelo SCRIPT_TEMA (sem "piscar").
 */
export type Tema = "claro" | "escuro";

export const CHAVE_TEMA = "marola-tema";

/** Script inline para o <head>: aplica o tema salvo (ou o do sistema) antes da primeira pintura. */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE_TEMA}");if(t!=="claro"&&t!=="escuro"){t=matchMedia("(prefers-color-scheme: dark)").matches?"escuro":"claro"}document.documentElement.dataset.tema=t}catch(e){}})()`;

export function proximoTema(atual: Tema): Tema {
  return atual === "escuro" ? "claro" : "escuro";
}
