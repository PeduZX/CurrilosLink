import { useEffect, useMemo, useState } from "react";
import { FileText, Printer, Search, SlidersHorizontal } from "lucide-react";
import Header from "../components/Header.jsx";
import MunicipioSelect from "../components/MunicipioSelect.jsx";
import { FUNCOES_TI } from "../data/funcoesTI.js";
import { UNIDADES_FEDERATIVAS } from "../data/unidadesFederativas.js";

const AVATARS = ["avatar-sky", "avatar-emerald", "avatar-violet", "avatar-orange"];

function initialsFromName(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "?";
}

function normalizarTexto(valor = "") {
  return String(valor).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function valoresUnicos(valores) {
  return [...new Set(valores.map((valor) => String(valor || "").trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
}

function FilterGroup({ title, options, selected, onToggle }) {
  return (
    <div className="filter-panel">
      <section className="filter-group">
        <h3 className="filter-title">{title}</h3>
        {options.length ? options.map((option) => (
          <label className="checkbox-row" key={option}>
            <input type="checkbox" checked={selected.includes(option)} onChange={() => onToggle(option)} />
            <span>{option}</span>
          </label>
        )) : <p className="filter-empty">As opções aparecem conforme os currículos cadastrados.</p>}
      </section>
    </div>
  );
}

function CandidateCard({ candidate, index }) {
  const [mostrarCurriculo, setMostrarCurriculo] = useState(false);
  useEffect(() => {
    if (!mostrarCurriculo) return undefined;
    const fecharComEsc = (event) => { if (event.key === "Escape") setMostrarCurriculo(false); };
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [mostrarCurriculo]);
  const tags = [candidate.situacao, candidate.linguagemProgramacao, candidate.habilidades]
    .filter(Boolean)
    .map((label, tagIndex) => ({ label, className: tagIndex === 0 ? "tag-status" : "tag-skills" }));

  return (
    <article className="card">
      <div className="card-header">
        <div className={`avatar ${AVATARS[index % AVATARS.length]}`}>{initialsFromName(candidate.nome)}</div>
        <div>
          <h2 className="candidate-name">{candidate.nome}</h2>
          <p className="candidate-role">{candidate.funcao || "Profissional"}</p>
        </div>
      </div>
      <div className="tag-row">
        {tags.map((tag, tagIndex) => <span className={`tag ${tag.className}`} key={`${tagIndex}-${tag.label}`}>{tag.label}</span>)}
      </div>
      <p className="candidate-description">{candidate.objetivo || candidate.habilidades || "Confira o perfil para conhecer este profissional."}</p>
      <div className="card-footer">
        <span className="candidate-location">{[candidate.cidade, candidate.unidadeFederativa].filter(Boolean).join(", ")}</span>
        <div className="card-actions">
          <button className="btn-outline" type="button" onClick={() => setMostrarCurriculo(true)}>
            <FileText size={16} /> Ver currículo
          </button>
        </div>
      </div>
      {mostrarCurriculo && (
        <div className="modal-overlay" onClick={() => setMostrarCurriculo(false)}>
          <section className="modal-box resume-modal" role="dialog" aria-modal="true" aria-label={`Currículo de ${candidate.nome}`} onClick={(event) => event.stopPropagation()}>
            <div className="resume-toolbar">
              <span>Prévia do currículo</span>
              <div>
                <button className="resume-print" type="button" onClick={() => window.print()}><Printer size={15} /> Imprimir / PDF</button>
                <button className="modal-close" type="button" onClick={() => setMostrarCurriculo(false)} aria-label="Fechar">×</button>
              </div>
            </div>
            <article className="resume-sheet">
              <header className="resume-header">
                <div className={`avatar ${AVATARS[index % AVATARS.length]}`}>{initialsFromName(candidate.nome)}</div>
                <div>
                  <h2>{candidate.nome}</h2>
                  <p>{candidate.funcao || "Profissional"}</p>
                  {(candidate.cidade || candidate.unidadeFederativa) && <span>{[candidate.cidade, candidate.unidadeFederativa].filter(Boolean).join(", ")}</span>}
                </div>
              </header>
              {[
                ["Resumo profissional", candidate.objetivo],
                ["Situação profissional", candidate.situacao],
                ["Habilidades", candidate.habilidades],
                ["Linguagens de programação", candidate.linguagemProgramacao],
                ["Competências pessoais", candidate.softskills],
              ].filter(([, value]) => value).map(([label, value]) => (
                <section className="resume-section" key={label}>
                  <h3>{label}</h3>
                  <p>{value}</p>
                </section>
              ))}
              {candidate.diplomas?.length > 0 && (
                <section className="resume-section resume-certificates">
                  <h3>Diplomas e certificados</h3>
                  <ul>
                    {candidate.diplomas.map((diploma) => (
                      <li key={diploma.arquivo}>
                        <details>
                          <summary>
                            <span>{diploma.nome}</span>
                            <small>{diploma.tipo === "application/pdf" ? "PDF · abrir prévia" : "Imagem · abrir prévia"}</small>
                          </summary>
                          {diploma.tipo === "application/pdf"
                            ? <iframe className="diploma-preview" src={`http://localhost:3000${diploma.url}`} title={`Diploma ${diploma.nome}`} />
                            : <img className="diploma-preview diploma-preview-image" src={`http://localhost:3000${diploma.url}`} alt={diploma.nome} />}
                          <a className="diploma-open-link" href={`http://localhost:3000${diploma.url}`} target="_blank" rel="noreferrer">Abrir em nova aba</a>
                        </details>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
          </section>
        </div>
      )}
    </article>
  );
}

export default function Home() {
  const [curriculos, setCurriculos] = useState([]);
  const [busca, setBusca] = useState("");
  const [filtrosSelecionados, setFiltrosSelecionados] = useState({ funcao: [], situacao: [], linguagem: [] });
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [cidadeFiltro, setCidadeFiltro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("http://localhost:3000/curriculos", { signal: controller.signal })
      .then(async (response) => {
        const dados = await response.json().catch(() => []);
        if (!response.ok) throw new Error(dados.message || "Não foi possível carregar os currículos.");
        setCurriculos(dados);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setErro("Não foi possível carregar os currículos. Verifique se o servidor está iniciado e tente novamente.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });
    return () => controller.abort();
  }, []);

  const opcoesFiltros = useMemo(() => ({
    funcao: valoresUnicos([...FUNCOES_TI, ...curriculos.map((item) => item.funcao)]),
    situacao: valoresUnicos([
      "Buscando oportunidade",
      "Disponível imediatamente",
      "Empregado, aberto a propostas",
      "Freelancer",
      ...curriculos.map((item) => item.situacao),
    ]),
    linguagem: valoresUnicos(curriculos.flatMap((item) => String(item.linguagemProgramacao || "").split(/[,;|]/))),
  }), [curriculos]);

  function alternarFiltro(grupo, opcao) {
    setFiltrosSelecionados((atuais) => ({
      ...atuais,
      [grupo]: atuais[grupo].includes(opcao)
        ? atuais[grupo].filter((valor) => valor !== opcao)
        : [...atuais[grupo], opcao],
    }));
  }

  function limparFiltros() {
    setBusca("");
    setFiltrosSelecionados({ funcao: [], situacao: [], linguagem: [] });
    setEstadoFiltro("");
    setCidadeFiltro("");
  }

  const curriculosFiltrados = useMemo(() => {
    const termo = normalizarTexto(busca.trim());
    return curriculos.filter((item) => {
      const combinaBusca = !termo || [item.nome, item.funcao, item.situacao, item.linguagemProgramacao, item.habilidades, item.objetivo, item.cidade, item.unidadeFederativa]
        .some((valor) => normalizarTexto(valor).includes(termo));
      const combinaFiltros = [
        ["funcao", item.funcao],
        ["situacao", item.situacao],
        ["linguagem", item.linguagemProgramacao],
      ].every(([grupo, valor]) => !filtrosSelecionados[grupo].length
        || filtrosSelecionados[grupo].some((filtro) => normalizarTexto(valor).includes(normalizarTexto(filtro))));
      const combinaLocalizacao = (!estadoFiltro || item.unidadeFederativa === estadoFiltro)
        && (!cidadeFiltro || item.cidade === cidadeFiltro);
      return combinaBusca && combinaFiltros && combinaLocalizacao;
    });
  }, [busca, curriculos, filtrosSelecionados, estadoFiltro, cidadeFiltro]);

  return (
    <div className="page">
      <Header />
      <form className="search-bar-wrap" onSubmit={(event) => event.preventDefault()} role="search">
        <div className="search-bar">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar por função, habilidade, nome ou cidade..." className="search-input" aria-label="Buscar currículos" />
          <button className="btn-primary" type="submit"><Search size={16} /> Buscar</button>
        </div>
      </form>
      <main className="content">
        <aside className="sidebar" aria-label="Filtros dos currículos">
          <div className="sidebar-heading">
            <h2><SlidersHorizontal size={17} /> Filtros</h2>
            <button type="button" onClick={limparFiltros}>Limpar</button>
          </div>
          <FilterGroup title="Área / função" options={opcoesFiltros.funcao} selected={filtrosSelecionados.funcao} onToggle={(value) => alternarFiltro("funcao", value)} />
          <FilterGroup title="Disponibilidade" options={opcoesFiltros.situacao} selected={filtrosSelecionados.situacao} onToggle={(value) => alternarFiltro("situacao", value)} />
          <div className="filter-panel">
            <section className="filter-group">
              <h3 className="filter-title">Localização</h3>
              <select className="filter-select" value={estadoFiltro} onChange={(event) => { setEstadoFiltro(event.target.value); setCidadeFiltro(""); }} aria-label="Filtrar por estado">
                <option value="">Todos os estados</option>
                {UNIDADES_FEDERATIVAS.map(({ nome }) => <option key={nome} value={nome}>{nome}</option>)}
              </select>
              {estadoFiltro && <div className="city-filter-select"><MunicipioSelect estado={estadoFiltro} value={cidadeFiltro} onChange={(event) => setCidadeFiltro(event.target.value)} className="filter-select" /></div>}
            </section>
          </div>
          <FilterGroup title="Linguagens" options={opcoesFiltros.linguagem} selected={filtrosSelecionados.linguagem} onToggle={(value) => alternarFiltro("linguagem", value)} />
        </aside>
        <section className="main" aria-live="polite">
          {!erro && <p className="results-count">{carregando ? "Carregando currículos..." : `${curriculosFiltrados.length} currículos encontrados`}</p>}
          {erro && <p className="results-count" role="alert">{erro}</p>}
          {!carregando && !erro && curriculosFiltrados.length === 0 && (
            <p className="results-count">{curriculos.length ? "Nenhum currículo corresponde à busca." : "Ainda não há currículos cadastrados."}</p>
          )}
          <div className="card-list">
            {curriculosFiltrados.map((candidate, index) => <CandidateCard key={candidate.id} candidate={candidate} index={index} />)}
          </div>
        </section>
      </main>
    </div>
  );
}
