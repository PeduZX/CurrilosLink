import { Link } from "react-router-dom";
import { ArrowRight, FileText, Search, Sparkles, UsersRound } from "lucide-react";
import Header from "../components/Header.jsx";
import "../styles/Landing.css";

const SESSION_KEY = "curriloslink-user";

function hasSession() {
  try {
    return Boolean(JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || "null")?.id);
  } catch {
    return false;
  }
}

export default function Landing() {
  const conectado = hasSession();

  return (
    <div className="landing-page">
      <Header page="home" />

      <main>
        <section className="landing-hero">
          <div className="hero-glow hero-glow-one" aria-hidden="true" />
          <div className="hero-glow hero-glow-two" aria-hidden="true" />
          <div className="hero-copy">
            <span className="landing-eyebrow"><Sparkles size={15} /> TALENTO E OPORTUNIDADE NO MESMO LUGAR</span>
            <h1>Seu próximo passo profissional <span>começa aqui.</span></h1>
            <p>Apresente suas habilidades, descubra profissionais e crie conexões que podem transformar sua carreira.</p>
            <div className="hero-actions">
              <Link className="landing-button landing-button-primary" to={conectado ? "/cadastro-curriculo" : "/cadastro-usuario"}>
                {conectado ? "Completar meu currículo" : "Criar meu currículo"}<ArrowRight size={17} />
              </Link>
              <Link className="landing-button landing-button-secondary" to="/explorar">
                <Search size={17} /> Explorar currículos
              </Link>
            </div>
            {!conectado && <p className="landing-login-note">Já tem uma conta? <Link to="/login">Entre por aqui</Link></p>}
            {conectado && <p className="landing-login-note">Sua conta está pronta para continuar. <Link to="/perfil">Acessar meu perfil</Link></p>}
          </div>

          <div className="hero-preview" aria-label="Prévia de um perfil profissional">
            <div className="preview-window-bar"><span /><span /><span /><i>Perfil profissional</i></div>
            <div className="preview-profile">
              <div className="preview-avatar">CL</div>
              <div><strong>Seu talento em destaque</strong><span>Perfil profissional</span></div>
              <span className="preview-status"><i /> Disponível</span>
            </div>
            <div className="preview-rule" />
            <span className="preview-label">SOBRE MIM</span>
            <div className="preview-lines"><i /><i /><i /></div>
            <span className="preview-label preview-label-skills">HABILIDADES</span>
            <div className="preview-tags"><span>Comunicação</span><span>Organização</span><span>Trabalho em equipe</span></div>
            <div className="preview-highlight"><FileText size={17} /><span><b>Seu currículo, do seu jeito</b><small>Atualize suas informações quando quiser</small></span><ArrowRight size={16} /></div>
            <div className="preview-orbit orbit-one" aria-hidden="true" />
            <div className="preview-orbit orbit-two" aria-hidden="true" />
          </div>
        </section>

        <section className="landing-benefits" aria-label="Como o CurrilosLink ajuda">
          <div className="benefit-heading"><span>UMA JORNADA MAIS SIMPLES</span><h2>Oportunidades começam com boas conexões</h2></div>
          <div className="benefit-grid">
            <article className="benefit-card"><span className="benefit-icon"><FileText size={20} /></span><h3>Monte seu perfil</h3><p>Reúna suas experiências, habilidades e objetivos em um lugar fácil de atualizar.</p></article>
            <article className="benefit-card"><span className="benefit-icon"><Search size={20} /></span><h3>Encontre talentos</h3><p>Pesquise currículos por nome, função, habilidade ou localização.</p></article>
            <article className="benefit-card"><span className="benefit-icon"><UsersRound size={20} /></span><h3>Crie conexões</h3><p>Mostre o que você sabe fazer e facilite o encontro entre pessoas e oportunidades.</p></article>
          </div>
        </section>

        <section className="landing-bottom-cta">
          <div><span>PRONTO PARA COMEÇAR?</span><h2>Seu próximo passo pode começar hoje.</h2></div>
          <Link className="landing-button landing-button-primary" to={conectado ? "/explorar" : "/cadastro-usuario"}>{conectado ? "Ver currículos" : "Criar minha conta"}<ArrowRight size={17} /></Link>
        </section>
      </main>
    </div>
  );
}
