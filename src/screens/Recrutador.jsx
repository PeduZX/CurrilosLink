import { useEffect, useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import Header from "../components/Header.jsx";
import "../styles/RoleDashboards.css";

function lerSessao() {
  try { return JSON.parse(window.sessionStorage.getItem("curriloslink-user") || "null"); }
  catch { return null; }
}

function normalizar(texto = "") {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function Recrutador() {
  const sessao = lerSessao();
  const [curriculos, setCurriculos] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("http://localhost:3000/recrutador/curriculos", {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${sessao?.token}` },
    })
      .then(async (response) => {
        const dados = await response.json().catch(() => []);
        if (!response.ok) throw new Error(dados.message || "Não foi possível carregar os perfis.");
        setCurriculos(dados);
      })
      .catch((error) => { if (error.name !== "AbortError") setErro(error.message || "Não foi possível conectar ao servidor."); })
      .finally(() => { if (!controller.signal.aborted) setCarregando(false); });
    return () => controller.abort();
  }, [sessao?.token]);

  const resultados = useMemo(() => {
    const termo = normalizar(busca.trim());
    if (!termo) return curriculos;
    return curriculos.filter((pessoa) => [pessoa.nome, pessoa.funcao, pessoa.linguagemProgramacao, pessoa.habilidades, pessoa.cidade, pessoa.unidadeFederativa]
      .some((valor) => normalizar(valor).includes(termo)));
  }, [busca, curriculos]);

  return (
    <div className="page">
      <Header page="recrutador" />
      <main className="role-dashboard">
        <div className="role-dashboard-heading">
          <span className="dashboard-eyebrow"><UsersRound size={15} /> ÁREA DO RECRUTADOR</span>
          <h1>Encontre profissionais de TI</h1>
          <p>Pesquise currículos por função, linguagem, habilidade ou localização.</p>
        </div>
        <label className="role-search"><Search size={18} /><input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Ex.: Analista de dados, Python, São Paulo" /></label>
        <div className="dashboard-count">{carregando ? "Carregando perfis..." : `${resultados.length} profissionais encontrados`}</div>
        {erro && <p className="dashboard-message" role="alert">{erro}</p>}
        <div className="recruiter-results">
          {resultados.map((pessoa, index) => (
            <article className="recruiter-result" key={pessoa.id}>
              <div className={`avatar ${["avatar-sky", "avatar-emerald", "avatar-violet", "avatar-orange"][index % 4]}`}>{pessoa.nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase()}</div>
              <div className="recruiter-result-main">
                <h2>{pessoa.nome}</h2><p>{pessoa.funcao || "Profissional de TI"}</p>
                <div className="recruiter-tags">{[pessoa.situacao, pessoa.linguagemProgramacao].filter(Boolean).map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
              <span className="recruiter-location">{[pessoa.cidade, pessoa.unidadeFederativa].filter(Boolean).join(", ")}</span>
            </article>
          ))}
          {!carregando && !erro && resultados.length === 0 && <p className="dashboard-empty">Ainda não há currículos que correspondam à pesquisa.</p>}
        </div>
      </main>
    </div>
  );
}
