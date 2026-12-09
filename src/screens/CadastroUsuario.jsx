import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import MunicipioSelect from "../components/MunicipioSelect.jsx";
import { UNIDADES_FEDERATIVAS } from "../data/unidadesFederativas.js";
import "../styles/Registration.css";

export default function CadastroUsuario() {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [idade, setIdade] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [unidadeFederativa, setUnidadeFederativa] = useState("");
  const [cidade, setCidade] = useState("");
  const [senha, setSenha] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMensagem("Cadastrando...");
    const tipoConta = new FormData(event.currentTarget).get("tipoConta") || "candidato";

    try {
      const response = await fetch("http://localhost:3000/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          cpf,
          telefone,
          dataNascimento,
          idade: Number(idade),
          unidadeFederativa,
          cidade,
          senha,
          tipoConta,
        }),
      });
      const resultado = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(resultado.message || resultado.mensagem || "Não foi possível cadastrar. Tente novamente.");
      }
      window.sessionStorage.setItem("curriloslink-user", JSON.stringify({
        id: resultado.userId,
        nome,
        email,
        tipoConta: resultado.tipoConta || tipoConta,
        token: resultado.token,
      }));
      navigate(tipoConta === "recrutador" ? "/recrutador" : "/perfil", { replace: true });
    } catch (error) {
      const semConexao = error instanceof TypeError || error.message === "Failed to fetch";
      setMensagem(semConexao
        ? "Não foi possível conectar ao servidor. Deixe o npm run dev aberto e confira se o MySQL está ativo."
        : error.message || "Não foi possível concluir o cadastro.");
    }
  }

  return (
    <div className="page">
      <Header page="cadastro" />

      <main className="registration-main">
        <section className="registration-card">
          <div className="registration-overline">
            <span className="registration-step">ETAPA 1 DE 2</span>
            <span className="registration-overline-label">
              INFORMAÇÕES DA CONTA
            </span>
          </div>
          <h1 className="registration-title">Vamos criar seu perfil</h1>
          <p className="registration-description">
            Preencha seus dados pessoais. Depois, você poderá adicionar suas
            informações profissionais ao currículo.
          </p>

          <div className="registration-section-heading">
            <h2>Dados pessoais</h2>
            <p>Os campos com * são obrigatórios.</p>
          </div>

          <form className="registration-form" onSubmit={handleSubmit}>
            <label className="form-field form-field-wide">
              <span>
                Nome completo <b>*</b>
              </span>
              <input
                name="nome"
                type="text"
                maxLength={299}
                autoComplete="name"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                placeholder="Ex.: Maria da Silva"
                id="inputName"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Como você vai usar o CurrilosLink?</span>
              <select name="tipoConta" defaultValue="candidato">
                <option value="candidato">Quero apresentar meu currículo</option>
                <option value="recrutador">Quero buscar profissionais</option>
              </select>
              <small className="upload-hint">Contas administrativas são liberadas pela equipe responsável.</small>
            </label>
            <label className="form-field form-field-wide">
              <span>E-mail <b>*</b></span>
              <input
                name="email"
                type="email"
                maxLength={299}
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Ex.: maria@dominio.com"
                id="inputEmail"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Senha <b>*</b></span>
              <input
                name="senha"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                placeholder="Mínimo de 8 caracteres"
                required
              />
            </label>
            <label className="form-field">
              <span>
                CPF <b>*</b>
              </span>
              <input
                name="cpf"
                type="text"
                inputMode="numeric"
                maxLength={14}
                value={cpf}
                onChange={(event) => setCpf(event.target.value)}
                placeholder="000.000.000-00"
                id="inputCpf"
                required
              />
            </label>
            <label className="form-field">
              <span>
                Telefone <b>*</b>
              </span>
              <input
                name="telefone"
                type="tel"
                maxLength={20}
                autoComplete="tel"
                value={telefone}
                onChange={(event) => setTelefone(event.target.value)}
                placeholder="(00) 00000-0000"
                id="inputTelefone"
                required
              />
            </label>
            <label className="form-field">
              <span>
                Data de nascimento <b>*</b>
              </span>
              <input
                name="dataNascimento"
                type="date"
                autoComplete="bday"
                value={dataNascimento}
                onChange={(event) => setDataNascimento(event.target.value)}
                id="inputDataNascimento"
                required
              />
            </label>
            <label className="form-field">
              <span>
                Idade <b>*</b>
              </span>
              <input
                name="idade"
                type="number"
                min="0"
                max="150"
                value={idade}
                onChange={(event) => setIdade(event.target.value)}
                placeholder="Sua idade"
                id="inputIdade"
                required
              />
            </label>
            <label className="form-field">
              <span>
                Estado <b>*</b>
              </span>
              <select
                name="unidadeFederativa"
                value={unidadeFederativa}
                onChange={(event) => {
                  setUnidadeFederativa(event.target.value);
                  setCidade("");
                }}
                id="inputUnidadeFederativa"
                required
              >
                <option value="" disabled>
                  Selecione seu estado
                </option>
                {UNIDADES_FEDERATIVAS.map(({ nome }) => (
                  <option key={nome} value={nome}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>
                Cidade <b>*</b>
              </span>
              <MunicipioSelect
                estado={unidadeFederativa}
                value={cidade}
                onChange={(event) => setCidade(event.target.value)}
                required
                id="inputCidade"
              />
            </label>
            <div className="form-actions">
              <button
                className="btn-outline"
                type="button"
                onClick={() => navigate("/")}
              >
                Cancelar
              </button>
              <button className="btn-primary" type="submit">
                Cadastrar
              </button>
            </div>
            {mensagem && (
              <p className="form-success" role="status">
                {mensagem}
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}
