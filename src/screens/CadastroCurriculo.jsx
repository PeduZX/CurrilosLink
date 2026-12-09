import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import FuncaoSelect from "../components/FuncaoSelect.jsx";
import LanguageTagsInput from "../components/LanguageTagsInput.jsx";
import "../styles/Registration.css";

function converterArquivoParaBase64(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () =>
      resolve({
        nome: arquivo.name,
        conteudo: String(leitor.result).split(",")[1],
      });
    leitor.onerror = () =>
      reject(new Error(`Não foi possível ler o arquivo ${arquivo.name}.`));
    leitor.readAsDataURL(arquivo);
  });
}

export default function CadastroCurriculo() {
  const navigate = useNavigate();
  const [mensagem, setMensagem] = useState("");
  const [funcao, setFuncao] = useState("");
  const [linguagens, setLinguagens] = useState("");

  function atualizarCampo(event) {
    if (event.target.name === "funcao") setFuncao(event.target.value);
    if (event.target.name === "linguagemProgramacao")
      setLinguagens(event.target.value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const usuario = JSON.parse(
      window.sessionStorage.getItem("curriloslink-user") || "null",
    );
    if (!usuario?.id) {
      navigate("/login");
      return;
    }

    setMensagem("Salvando currículo...");
    const dados = new FormData(event.currentTarget);
    try {
      const arquivos = dados
        .getAll("diplomas")
        .filter((arquivo) => arquivo instanceof File && arquivo.size > 0);
      if (arquivos.length > 4)
        throw new Error("Envie no máximo 4 diplomas por vez.");
      if (arquivos.some((arquivo) => arquivo.size > 4 * 1024 * 1024))
        throw new Error("Cada diploma pode ter no máximo 4 MB.");
      const diplomas = await Promise.all(
        arquivos.map(converterArquivoParaBase64),
      );
      const campos = Object.fromEntries(
        [...dados.entries()].filter(([campo]) => campo !== "diplomas"),
      );
      const response = await fetch(
        `http://localhost:3000/users/${usuario.id}/curriculo`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${usuario.token}`,
          },
          body: JSON.stringify({ ...campos, diplomas }),
        },
      );
      const resultado = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(
          resultado.message || "Não foi possível salvar o currículo.",
        );
      navigate("/explorar", { replace: true });
    } catch (error) {
      setMensagem(error.message || "Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="page">
      <Header page="curriculo" />
      <main className="registration-main">
        <section className="registration-card">
          <span className="badge-featured">CURRÍCULO PROFISSIONAL</span>
          <h1 className="registration-title">Conte sua experiência</h1>
          <p className="registration-description">
            Essas informações completam seu perfil e ajudam empresas a encontrar
            você.
          </p>

          <form className="registration-form" onSubmit={handleSubmit}>
            <label className="form-field form-field-wide">
              <span>Área ou função desejada</span>
              <FuncaoSelect
                name="funcao"
                value={funcao}
                onChange={atualizarCampo}
                required
              />
            </label>
            <label className="form-field">
              <span>Situação profissional</span>
              <select name="situacao" defaultValue="" required>
                <option value="" disabled>
                  Selecione sua situação
                </option>
                <option value="Buscando oportunidade">
                  Buscando oportunidade
                </option>
                <option value="Disponível imediatamente">
                  Disponível imediatamente
                </option>
                <option value="Empregado, aberto a propostas">
                  Empregado, aberto a propostas
                </option>
                <option value="Freelancer">Freelancer</option>
              </select>
            </label>
            <label className="form-field">
              <span>Linguagens de programação</span>
              <LanguageTagsInput
                name="linguagemProgramacao"
                value={linguagens}
                onChange={atualizarCampo}
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Habilidades</span>
              <textarea
                name="habilidades"
                rows="4"
                maxLength={299}
                placeholder="Conte sobre suas principais habilidades"
                required
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Objetivo profissional</span>
              <textarea
                name="objetivo"
                rows="3"
                maxLength={999}
                placeholder="Que tipo de oportunidade você procura?"
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Soft skills</span>
              <input
                name="softskills"
                type="text"
                maxLength={299}
                placeholder="Ex.: comunicação, colaboração, organização"
              />
            </label>
            <label className="form-field form-field-wide">
              <span>Diplomas e certificados</span>
              <input
                name="diplomas"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                multiple
              />
              <small className="upload-hint">
                PDF, PNG ou JPG · até 4 arquivos de 4 MB cada. Eles aparecerão
                na prévia do currículo.
              </small>
            </label>
            <div className="form-actions">
              <button
                className="btn-outline"
                type="button"
                onClick={() => navigate("/perfil")}
              >
                Cancelar
              </button>
              <button className="btn-primary" type="submit">
                Cadastrar currículo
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
