import { Navigate } from "react-router-dom";

function lerSessao() {
  try {
    return JSON.parse(window.sessionStorage.getItem("curriloslink-user") || "null");
  } catch {
    return null;
  }
}

export default function ProtectedRoute({ roles, children }) {
  const sessao = lerSessao();
  if (!sessao?.token) return <Navigate to="/login" replace />;
  if (!roles.includes(sessao.tipoConta)) return <Navigate to="/" replace />;
  return children;
}
