import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useTheme } from "../hooks/useTheme.js";
import "../styles/Header.css";

const SESSION_KEY = "curriloslink-user";

const HEADER_CONTENT = {
  home: { prompt: "Encontre seu próximo talento" },
  login: { prompt: "Ainda não tem uma conta?" },
  cadastro: { prompt: "Já tem uma conta?" },
  curriculo: { prompt: "Complete seu perfil profissional" },
  perfil: { prompt: "Gerencie suas informações" },
  recrutador: { prompt: "Busque profissionais de TI" },
  admin: { prompt: "Gerencie contas e permissões" },
};

export default function Header({ page = "home" }) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [menuAberto, setMenuAberto] = useState(false);
  const content = HEADER_CONTENT[page] ?? HEADER_CONTENT.home;

  function irPara(destino) {
    setMenuAberto(false);
    navigate(destino);
  }

  function sair() {
    window.sessionStorage.removeItem(SESSION_KEY);
    setUsuario(null);
    setMenuAberto(false);
    navigate("/");
  }

  const usuarioConectado = Boolean(usuario?.token);

  const links = usuarioConectado && usuario?.tipoConta === "admin"
    ? [
        { label: "Início", to: "/" },
        { label: "Administração", to: "/admin" },
        { label: "Currículos", to: "/explorar" },
      ]
    : usuarioConectado && usuario?.tipoConta === "recrutador"
      ? [
        { label: "Início", to: "/" },
        { label: "Buscar talentos", to: "/recrutador" },
        { label: "Currículos", to: "/explorar" },
        { label: "Meu perfil", to: "/perfil" },
      ]
      : usuarioConectado
        ? [
        { label: "Início", to: "/" },
        { label: "Currículos", to: "/explorar" },
        { label: "Meu perfil", to: "/perfil" },
        { label: "Cadastrar currículo", to: "/cadastro-curriculo" },
        ]
        : page === "login"
          ? [{ label: "Criar conta", to: "/cadastro-usuario" }, { label: "Início", to: "/" }]
          : page === "cadastro"
            ? [{ label: "Entrar", to: "/login" }, { label: "Início", to: "/" }]
            : [{ label: "Entrar", to: "/login" }, { label: "Cadastrar", to: "/cadastro-usuario" }, { label: "Currículos", to: "/explorar" }];

  return (
    <header className={`header header--${page}`}>
      <button className="logo" type="button" onClick={() => irPara("/")} aria-label="CurrilosLink, página inicial">
        Currilos<span className="logo-accent">Link</span>
      </button>

      <div className="header-controls">
        {usuarioConectado && (
          <span className="session-status" title={`Conectado como ${usuario.nome || usuario.email}`}>
            <span className="session-dot" />
            <span className="session-label">Olá, {usuario.nome?.split(" ")[0] || "usuário"}</span>
          </span>
        )}
        <label className="switch" htmlFor={`theme-switch-${page}`} title={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
          <input
            type="checkbox"
            id={`theme-switch-${page}`}
            checked={theme === "dark"}
            onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
            aria-label="Alternar entre tema claro e escuro"
          />
          <span className="slider" />
        </label>
        <button className="menu-toggle" type="button" onClick={() => setMenuAberto((aberto) => !aberto)} aria-expanded={menuAberto} aria-controls="main-navigation" aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}>
          {menuAberto ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      <nav className={`nav ${menuAberto ? "nav--open" : ""}`} id="main-navigation" aria-label="Navegação principal">
            {content.prompt && <span className="header-prompt">{content.prompt}</span>}
            {usuarioConectado && <span className="nav-session"><span className="session-dot" /> Sessão ativa</span>}
            {links.map(({ label, to }) => (
              <button className="nav-link" key={to} type="button" onClick={() => irPara(to)}>{label}</button>
            ))}
            {usuarioConectado && <button className="nav-link nav-logout" type="button" onClick={sair}><LogOut size={16} /> Sair da conta</button>}
      </nav>
      {menuAberto && <button className="menu-backdrop" type="button" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} />}
    </header>
  );
}
