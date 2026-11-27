"use client";

import { useActionState } from "react";
import type { EstadoFormulario } from "@/app/admin/acoes";
import { PONTOS_CARDEAIS } from "@/lib/praias/formulario";
import {
  CAMPOS_VALIDAVEIS,
  EFEITOS_DIRECAO,
  ITENS_ESTRUTURA,
  NIVEIS_ABRIGO,
  PERFIS_PRAIA,
  REGIOES,
  ROTULOS,
  type Praia,
} from "@/lib/tipos";

type Props = {
  praia?: Praia;
  acao: (estado: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
};

function Erro({ estado, campo }: { estado: EstadoFormulario; campo: string }) {
  const msgs = estado.erros?.[campo];
  if (!msgs) return null;
  return <span className="text-xs text-red-700">{msgs.join(" · ")}</span>;
}

export function FormularioPraia({ praia, acao }: Props) {
  const [estado, formAction, pendente] = useActionState(acao, {});
  const pendentes = new Set(praia?.campos_a_validar ?? CAMPOS_VALIDAVEIS);

  return (
    <form action={formAction} className="grid gap-6">
      {estado.erro && <p className="rounded bg-red-100 p-3 text-sm text-red-800">{estado.erro}</p>}
      {estado.ok && <p className="rounded bg-green-100 p-3 text-sm text-green-800">Salvo!</p>}

      <fieldset className="grupo">
        <legend>Identificação</legend>
        <label className="rotulo">
          Nome
          <input name="nome" defaultValue={praia?.nome} required className="campo" />
          <Erro estado={estado} campo="nome" />
        </label>
        <label className="rotulo">
          Slug (endereço da página)
          <input name="slug" defaultValue={praia?.slug} required className="campo" />
          <Erro estado={estado} campo="slug" />
        </label>
        <label className="rotulo">
          Região
          <select name="regiao" defaultValue={praia?.regiao ?? "centro"} className="campo">
            {REGIOES.map((r) => (
              <option key={r} value={r}>
                {ROTULOS.regiao[r]}
              </option>
            ))}
          </select>
        </label>
        <label className="rotulo">
          Popularidade (1 = vazia, 5 = muito cheia na temporada)
          <input
            name="popularidade"
            type="number"
            min={1}
            max={5}
            defaultValue={praia?.popularidade ?? 3}
            className="campo"
          />
          <Erro estado={estado} campo="popularidade" />
        </label>
      </fieldset>

      <fieldset className="grupo">
        <legend>Localização e mar</legend>
        <label className="rotulo">
          Latitude
          <input
            name="lat"
            defaultValue={praia?.lat}
            required
            className="campo"
            inputMode="decimal"
          />
          <Erro estado={estado} campo="lat" />
        </label>
        <label className="rotulo">
          Longitude
          <input
            name="lng"
            defaultValue={praia?.lng}
            required
            className="campo"
            inputMode="decimal"
          />
          <Erro estado={estado} campo="lng" />
        </label>
        <label className="rotulo">
          Orientação (graus para onde a praia &quot;olha&quot;; 180 = Sul)
          <input
            name="orientacao_graus"
            type="number"
            min={0}
            max={359}
            defaultValue={praia?.orientacao_graus ?? 150}
            className="campo"
          />
          <Erro estado={estado} campo="orientacao_graus" />
        </label>
        <label className="rotulo">
          Abrigo ao swell
          <select name="abrigo" defaultValue={praia?.abrigo ?? "semi"} className="campo">
            {NIVEIS_ABRIGO.map((n) => (
              <option key={n} value={n}>
                {ROTULOS.abrigo[n]}
              </option>
            ))}
          </select>
        </label>
        <div className="sm:col-span-2">
          <p className="text-sm font-medium">Ajuste por direção do swell (opcional)</p>
          <p className="text-xs text-slate-500">
            Deixe em &quot;automático&quot; para o motor calcular pela orientação e pelo abrigo.
          </p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {PONTOS_CARDEAIS.map((p) => (
              <label key={p} className="flex flex-col text-xs">
                Swell de {p}
                <select
                  name={`direcao_${p}`}
                  defaultValue={praia?.abrigo_por_direcao?.[p] ?? ""}
                  className="campo"
                >
                  <option value="">Automático</option>
                  {EFEITOS_DIRECAO.map((e) => (
                    <option key={e} value={e}>
                      {ROTULOS.efeito[e]}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="grupo">
        <legend>Perfis e estrutura</legend>
        <div>
          <p className="text-sm font-medium">Perfis</p>
          {PERFIS_PRAIA.map((p) => (
            <label key={p} className="mr-4 inline-flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                name="perfis"
                value={p}
                defaultChecked={praia?.perfis.includes(p)}
              />
              {ROTULOS.perfil[p]}
            </label>
          ))}
        </div>
        <div>
          <p className="text-sm font-medium">Estrutura</p>
          {ITENS_ESTRUTURA.map((i) => (
            <label key={i} className="mr-4 inline-flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                name={`estrutura_${i}`}
                defaultChecked={praia?.estrutura?.[i]}
              />
              {ROTULOS.estrutura[i]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grupo">
        <legend>Conteúdo</legend>
        <label className="rotulo sm:col-span-2">
          URL da foto (opcional)
          <input name="foto_url" defaultValue={praia?.foto_url ?? ""} className="campo" />
          <Erro estado={estado} campo="foto_url" />
        </label>
        <label className="rotulo sm:col-span-2">
          Descrição pública
          <textarea
            name="descricao"
            defaultValue={praia?.descricao ?? ""}
            rows={3}
            className="campo"
          />
        </label>
        <label className="rotulo sm:col-span-2">
          Notas internas (não aparecem no app)
          <textarea
            name="notas_internas"
            defaultValue={praia?.notas_internas ?? ""}
            rows={3}
            className="campo"
          />
        </label>
      </fieldset>

      <fieldset className="grupo">
        <legend>Validação</legend>
        <div className="sm:col-span-2">
          <p className="text-sm font-medium">Campos ainda a validar</p>
          <p className="text-xs text-slate-500">
            Desmarque conforme for confirmando com moradores/surfistas.
          </p>
          {CAMPOS_VALIDAVEIS.map((c) => (
            <label key={c} className="mr-4 inline-flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                name="campos_a_validar"
                value={c}
                defaultChecked={pendentes.has(c)}
              />
              {ROTULOS.campo[c]}
            </label>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="ativo" defaultChecked={praia?.ativo ?? true} />
          Praia ativa (aparece no app)
        </label>
      </fieldset>

      <div>
        <button className="botao" disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
