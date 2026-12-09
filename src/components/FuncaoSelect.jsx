import { useState } from "react";
import { FUNCOES_TI } from "../data/funcoesTI.js";

export default function FuncaoSelect({ name = "funcao", value = "", onChange, required = false }) {
  const [personalizada, setPersonalizada] = useState(Boolean(value && !FUNCOES_TI.includes(value)));
  const valorSelect = personalizada ? "__outra__" : value;

  function emitirValor(novoValor) {
    onChange({ target: { name, value: novoValor } });
  }

  return (
    <>
      <select
        name={`${name}Opcao`}
        value={valorSelect}
        required={required && !personalizada}
        onChange={(event) => {
          const proximo = event.target.value;
          const usarPersonalizada = proximo === "__outra__";
          setPersonalizada(usarPersonalizada);
          emitirValor(usarPersonalizada ? "" : proximo);
        }}
      >
        <option value="">Selecione uma área de TI</option>
        {FUNCOES_TI.map((funcao) => <option key={funcao} value={funcao}>{funcao}</option>)}
        <option value="__outra__">Outra função de TI</option>
      </select>
      {personalizada && (
        <input
          name={name}
          type="text"
          maxLength={299}
          value={value}
          onChange={(event) => emitirValor(event.target.value)}
          placeholder="Digite sua função em TI"
          required={required}
        />
      )}
      {!personalizada && <input type="hidden" name={name} value={value} />}
    </>
  );
}
