import { useNavigate } from "react-router-dom";
import "../styles/Footer.css";

const LINKS = [
  { label: "Início", to: "/" },
  { label: "Explorar currículos", to: "/explorar" },
  { label: "Entrar", to: "/login" },
  { label: "Cadastrar", to: "/cadastro-usuario" },
  { label: "Cadastrar currículo", to: "/cadastro-curriculo" },
  { label: "Perfil", to: "/perfil" },
];

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-block">
          <button className="footer-brand" type="button" onClick={() => navigate("/")}>
            Currilos<span>Link</span>
          </button>
          <p>Conexões que movem carreiras.</p>
        </div>
        <nav className="footer-nav" aria-label="Links do rodapé">
          {LINKS.map(({ label, to }) => (
            <button type="button" key={to} onClick={() => navigate(to)}>{label}</button>
          ))}
        </nav>
        <p className="footer-copyright">© {new Date().getFullYear()} CurrilosLink</p>
      </div>
    </footer>
  );
}
