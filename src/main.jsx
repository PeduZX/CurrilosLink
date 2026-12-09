import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './styles/global.css'
import Landing from './screens/Landing.jsx'
import Curriculos from './screens/Home.jsx'
import CadastroUsuario from './screens/CadastroUsuario.jsx'
import CadastroCurriculo from './screens/CadastroCurriculo.jsx'
import Perfil from './screens/Perfil.jsx'
import Recrutador from './screens/Recrutador.jsx'
import Admin from './screens/Admin.jsx'
import Login from './screens/Login.jsx'
import PageTransition from './components/PageTransition.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import ThemeProvider from './components/ThemeProvider.jsx'
import './styles/themes.css'
import './styles/palette.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
          <Route path="/explorar" element={<PageTransition><Curriculos /></PageTransition>} />
          <Route path="/cadastro-usuario" element={<PageTransition><CadastroUsuario /></PageTransition>} />
          <Route path="/cadastro-curriculo" element={<PageTransition><ProtectedRoute roles={["candidato"]}><CadastroCurriculo /></ProtectedRoute></PageTransition>} />
          <Route path="/perfil" element={<PageTransition><Perfil /></PageTransition>} />
          <Route path="/recrutador" element={<PageTransition><ProtectedRoute roles={["recrutador", "admin"]}><Recrutador /></ProtectedRoute></PageTransition>} />
          <Route path="/admin" element={<PageTransition><ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
)

