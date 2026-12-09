import { useState } from "react";
import { Plus, X } from "lucide-react";
import { GRUPOS_LINGUAGENS } from "../data/linguagensProgramacao.js";
import "../styles/LanguageTagsInput.css";

function tagsFromValue(value) {
  return [...new Set(String(value || "").split(/[,;\n]/).map((tag) => tag.trim()).filter(Boolean))];
}

export default function LanguageTagsInput({ name, value = "", onChange }) {
  const [selecionada, setSelecionada] = useState("");
  const [erro, setErro] = useState("");
  const tags = tagsFromValue(value);

  function atualizar(proximasTags) {
    const novoValor = proximasTags.join(", ");
    if (novoValor.length > 299) {
      setErro("O limite de 299 caracteres foi atingido.");
      return false;
    }
    setErro("");
    onChange({ target: { name, value: novoValor } });
    return true;
  }

  function adicionar() {
    if (!selecionada || tags.includes(selecionada)) return;
    if (atualizar([...tags, selecionada])) setSelecionada("");
  }

  return (
    <div className="language-tags-control">
      {tags.length > 0 && (
        <div className="language-tag-list" aria-label="Linguagens selecionadas">
          {tags.map((tag) => (
            <span className="language-tag" key={tag}>
              {tag}
              <button type="button" aria-label={`Remover ${tag}`} onClick={() => atualizar(tags.filter((item) => item !== tag))}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="language-select-row">
        <select value={selecionada} onChange={(event) => setSelecionada(event.target.value)} aria-label="Escolher linguagem de programação">
          <option value="">Selecione uma linguagem</option>
          {GRUPOS_LINGUAGENS.map(({ nome, opcoes }) => {
            const disponiveis = opcoes.filter((linguagem) => !tags.includes(linguagem));
            return disponiveis.length ? (
              <optgroup label={nome} key={nome}>
                {disponiveis.map((linguagem) => <option value={linguagem} key={linguagem}>{linguagem}</option>)}
              </optgroup>
            ) : null;
          })}
        </select>
        <button className="language-add-button" type="button" onClick={adicionar} disabled={!selecionada}>
          <Plus size={16} /> Adicionar
        </button>
      </div>
      <input type="hidden" name={name} value={value} />
      <small>{erro || "Selecione as linguagens que você conhece; você pode escolher mais de uma."}</small>
    </div>
  );
}
