import { useEffect, useState } from "react";
import { SIGLAS_POR_ESTADO } from "../data/unidadesFederativas.js";

export default function MunicipioSelect({ estado, value, onChange, required = false, id, className = "" }) {
  const [resultado, setResultado] = useState({ estado: "", status: "idle", municipios: [] });
  const sigla = SIGLAS_POR_ESTADO[estado];
  const resultadoAtual = resultado.estado === estado;
  const municipios = resultadoAtual && resultado.status === "success" ? resultado.municipios : [];
  const carregando = Boolean(estado && sigla && (!resultadoAtual || resultado.status === "loading"));
  const erro = Boolean(estado && (!sigla || (resultadoAtual && resultado.status === "error")));

  useEffect(() => {
    const estadoSigla = SIGLAS_POR_ESTADO[estado];
    if (!estado || !estadoSigla) return undefined;

    const controller = new AbortController();
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estadoSigla}/municipios?orderBy=nome`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Não foi possível carregar os municípios.");
        return response.json();
      })
      .then((dados) => setResultado({
        estado,
        status: "success",
        municipios: dados.map(({ nome }) => nome),
      }))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setResultado({ estado, status: "error", municipios: [] });
        }
      });

    return () => controller.abort();
  }, [estado]);

  if (erro) {
    return (
      <>
        <input
          name="cidade"
          id={id}
          type="text"
          className={className}
          maxLength={299}
          value={value}
          onChange={onChange}
          autoComplete="address-level2"
          placeholder="Digite sua cidade"
          required={required}
        />
        <small className="city-select-hint" role="status">
          Não foi possível carregar a lista agora. Você pode digitar a cidade.
        </small>
      </>
    );
  }

  return (
    <>
      <select
        name="cidade"
        id={id}
        className={className}
        value={value}
        onChange={onChange}
        required={required}
        disabled={!estado || carregando || municipios.length === 0}
        autoComplete="address-level2"
      >
        <option value="">
          {!estado
            ? "Selecione primeiro o estado"
            : carregando
              ? "Carregando cidades..."
              : "Selecione sua cidade"}
        </option>
        {municipios.map((municipio) => (
          <option key={municipio} value={municipio}>{municipio}</option>
        ))}
      </select>
      {carregando && (
        <small className="city-select-hint" role="status">
          Buscando municípios da UF selecionada...
        </small>
      )}
    </>
  );
}
