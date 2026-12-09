import { useEffect, useState } from "react";
import { ShieldCheck, UsersRound } from "lucide-react";
import Header from "../components/Header.jsx";
import "../styles/RoleDashboards.css";

function lerSessao() {
  try { return JSON.parse(window.sessionStorage.getItem("curriloslink-user") || "null"); }
  catch { return null; }
}

export default function Admin() {
  const sessao = lerSessao();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("http://localhost:3000/admin/usuarios", {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${sessao?.token}` },
    })
      .then(async (response) => {
        const dados = await response.json().catch(() => []);
        if (!response.ok) throw new Error(dados.message || "Não foi possível carregar as contas.");
        setUsuarios(dados);
      })
      .catch((error) => { if (error.name !== "AbortError") setMensagem(error.message || "Não foi possível conectar ao servidor."); })
      .finally(() => { if (!controller.signal.aborted) setCarregando(false); });
    return () => controller.abort();
  }, [sessao?.token]);

  async function alterarPapel(id, tipoConta) {
    setMensagem("Salvando tipo de conta...");
    try {
      const response = await fetch(`http://localhost:3000/admin/usuarios/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessao?.token}` },
        body: JSON.stringify({ tipoConta }),
      });
      const resultado = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(resultado.message || "Não foi possível atualizar a conta.");
      setUsuarios((atuais) => atuais.map((usuario) => usuario.id === id ? { ...usuario, tipoConta } : usuario));
      setMensagem("Tipo de conta atualizado.");
    } catch (error) {
      setMensagem(error.message || "Não foi possível conectar ao servidor.");
    }
  }

  return (
    <div className="page">
      <Header page="admin" />
      <main className="role-dashboard admin-dashboard">
        <div className="role-dashboard-heading">
          <span className="dashboard-eyebrow"><ShieldCheck size={15} /> ADMINISTRAÇÃO</span>
          <h1>Contas e permissões</h1>
          <p>Gerencie quem usa o CurrilosLink como candidato, recrutador ou administrador.</p>
        </div>
        <div className="admin-summary"><UsersRound size={19} /><span>{usuarios.length} contas cadastradas</span></div>
        {mensagem && <p className="dashboard-message" role="status">{mensagem}</p>}
        <div className="admin-user-list">
          {carregando && <p className="dashboard-empty">Carregando contas...</p>}
          {usuarios.map((usuario) => (
            <article className="admin-user-row" key={usuario.id}>
              <div><h2>{usuario.nome}</h2><p>{usuario.email}</p></div>
              <label><span>Tipo de conta</span><select value={usuario.tipoConta} disabled={usuario.id === sessao?.id} onChange={(event) => alterarPapel(usuario.id, event.target.value)}>
                <option value="candidato">Candidato</option><option value="recrutador">Recrutador</option><option value="admin">Administrador</option>
              </select></label>
            </article>
          ))}
          {!carregando && !usuarios.length && !mensagem && <p className="dashboard-empty">Nenhuma conta encontrada.</p>}
        </div>
      </main>
    </div>
  );
}
