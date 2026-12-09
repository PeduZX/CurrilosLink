import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import MunicipioSelect from "../components/MunicipioSelect.jsx";
import FuncaoSelect from "../components/FuncaoSelect.jsx";
import LanguageTagsInput from "../components/LanguageTagsInput.jsx";
import { UNIDADES_FEDERATIVAS } from "../data/unidadesFederativas.js";
import "../styles/Perfil.css";

const CAMPOS_INICIAIS = {
  nome: "", email: "", idade: "", cpf: "", dataNascimento: "", telefone: "",
  unidadeFederativa: "", cidade: "", funcao: "", situacao: "",
  linguagemProgramacao: "", habilidades: "", objetivo: "", softskills: "",
};

const CAMPOS_PESSOAIS = [
  ["nome", "Nome completo"], ["email", "E-mail"], ["cpf", "CPF"],
  ["dataNascimento", "Data de nascimento"], ["idade", "Idade"],
  ["telefone", "Telefone"], ["unidadeFederativa", "Estado"], ["cidade", "Cidade"],
];

const CAMPOS_PROFISSIONAIS = [
  ["funcao", "Função"], ["situacao", "Situação"],
  ["linguagemProgramacao", "Linguagens de programação"],
  ["habilidades", "Habilidades"], ["objetivo", "Objetivo profissional"],
  ["softskills", "Soft skills"],
];

export default function Perfil() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState(CAMPOS_INICIAIS);
  const [rascunho, setRascunho] = useState(CAMPOS_INICIAIS);
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const usuario = JSON.parse(window.sessionStorage.getItem("curriloslink-user") || "null");
    if (!usuario?.id || !usuario?.token) {
      navigate("/login", { replace: true });
      return;
    }

    fetch(`http://localhost:3000/users/${usuario.id}`, {
      headers: { Authorization: `Bearer ${usuario.token}` },
    })
      .then(async (response) => {
        const dados = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(dados.message || "Não foi possível carregar o perfil.");
        const perfilCarregado = {
          ...CAMPOS_INICIAIS,
          ...dados,
          dataNascimento: dados.dataNascimento ? String(dados.dataNascimento).slice(0, 10) : "",
        };
        setPerfil(perfilCarregado);
        setRascunho(perfilCarregado);
      })
      .catch((error) => setMensagem(error.message || "Não foi possível conectar ao servidor."))
      .finally(() => setCarregando(false));
  }, [navigate]);

  function atualizarCampo(event) {
    const { name, value } = event.target;
    setRascunho((atual) => ({ ...atual, [name]: value }));
  }

  function atualizarEstado(event) {
    const unidadeFederativa = event.target.value;
    setRascunho((atual) => ({ ...atual, unidadeFederativa, cidade: "" }));
  }

  async function salvarPerfil(event) {
    event.preventDefault();
    const usuario = JSON.parse(window.sessionStorage.getItem("curriloslink-user") || "null");
    if (!usuario?.id || !usuario?.token) return navigate("/login", { replace: true });

    setSalvando(true);
    setMensagem("");
    try {
      const response = await fetch(`http://localhost:3000/users/${usuario.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${usuario.token}` },
        body: JSON.stringify({ ...rascunho, idade: Number(rascunho.idade) }),
      });
      const resultado = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(resultado.message || "Não foi possível salvar o perfil.");
      setPerfil(rascunho);
      setEditando(false);
      setMensagem(resultado.message || "Perfil atualizado.");
    } catch (error) {
      setMensagem(error.message || "Não foi possível conectar ao servidor.");
    } finally {
      setSalvando(false);
    }
  }

  function iniciarEdicao() {
    setRascunho(perfil);
    setMensagem("");
    setEditando(true);
  }

  function cancelarEdicao() {
    setRascunho(perfil);
    setEditando(false);
    setMensagem("");
  }

  function renderizarCampo([campo, rotulo]) {
    if (campo === "unidadeFederativa") {
      return (
        <label className="form-field" key={campo}>
          <span>{rotulo}</span>
          <select name={campo} value={rascunho[campo]} onChange={atualizarEstado} required>
            <option value="">Selecione seu estado</option>
            {UNIDADES_FEDERATIVAS.map(({ nome }) => <option key={nome} value={nome}>{nome}</option>)}
          </select>
        </label>
      );
    }
    if (campo === "cidade") {
      return (
        <label className="form-field" key={campo}>
          <span>{rotulo}</span>
          <MunicipioSelect estado={rascunho.unidadeFederativa} value={rascunho.cidade} onChange={atualizarCampo} required />
        </label>
      );
    }
    if (campo === "funcao") {
      return (
        <label className="form-field" key={campo}>
          <span>{rotulo}</span>
          <FuncaoSelect name={campo} value={rascunho[campo]} onChange={atualizarCampo} />
        </label>
      );
    }
    if (campo === "linguagemProgramacao") {
      return (
        <label className="form-field" key={campo}>
          <span>{rotulo}</span>
          <LanguageTagsInput name={campo} value={rascunho[campo]} onChange={atualizarCampo} />
        </label>
      );
    }
    return (
      <label className={`form-field ${campo === "nome" || campo === "email" ? "form-field-wide" : ""}`} key={campo}>
        <span>{rotulo}</span>
        <input
          name={campo}
          type={campo === "email" ? "email" : campo === "dataNascimento" ? "date" : campo === "idade" ? "number" : "text"}
          min={campo === "idade" ? "0" : undefined}
          max={campo === "idade" ? "150" : undefined}
          value={rascunho[campo] ?? ""}
          onChange={atualizarCampo}
          autoComplete={campo === "nome" ? "name" : campo === "email" ? "email" : campo === "telefone" ? "tel" : undefined}
          required={["nome", "email", "cpf", "dataNascimento", "idade", "telefone"].includes(campo)}
        />
      </label>
    );
  }

  return (
    <div className="page">
      <Header page="perfil" />
      <main className="profile-main">
        <section className="profile-card">
          <div className="profile-topline">
            <div className="profile-avatar" aria-hidden="true">{perfil.nome ? perfil.nome.trim().slice(0, 1).toUpperCase() : "P"}</div>
            <div className="profile-heading">
              <span className="profile-kicker">MEU ESPAÇO</span>
              <h1>{perfil.nome || "Seu perfil"}</h1>
              <p>{perfil.funcao || "Adicione suas informações para apresentar seu perfil."}</p>
            </div>
            {!editando && !carregando && <button className="btn-primary profile-edit" type="button" onClick={iniciarEdicao}>Editar informações</button>}
          </div>

          {mensagem && <p className="profile-message" role="status">{mensagem}</p>}
          {carregando ? <p className="profile-loading">Carregando perfil...</p> : editando ? (
            <form className="profile-form" onSubmit={salvarPerfil}>
              <section className="profile-section">
                <h2>Dados pessoais</h2>
                <div className="profile-fields">{CAMPOS_PESSOAIS.map(renderizarCampo)}</div>
              </section>
              <section className="profile-section">
                <h2>Informações profissionais</h2>
                <div className="profile-fields">{CAMPOS_PROFISSIONAIS.map(renderizarCampo)}</div>
              </section>
              <div className="form-actions">
                <button className="btn-outline" type="button" onClick={cancelarEdicao} disabled={salvando}>Cancelar</button>
                <button className="btn-primary" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Guardar alterações"}</button>
              </div>
            </form>
          ) : (
            <div className="profile-details">
              <section className="profile-section">
                <h2>Dados pessoais</h2>
                <dl className="profile-fields">
                  {CAMPOS_PESSOAIS.map(([campo, rotulo]) => <div className="profile-detail" key={campo}><dt>{rotulo}</dt><dd>{perfil[campo] || "Não informado"}</dd></div>)}
                </dl>
              </section>
              <section className="profile-section">
                <h2>Informações profissionais</h2>
                <dl className="profile-fields">
                  {CAMPOS_PROFISSIONAIS.map(([campo, rotulo]) => <div className="profile-detail" key={campo}><dt>{rotulo}</dt><dd>{perfil[campo] || "Não informado"}</dd></div>)}
                </dl>
              </section>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
