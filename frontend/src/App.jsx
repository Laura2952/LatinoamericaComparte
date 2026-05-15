import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";

import RecuperarPassword from "./pages/RecuperarPassword";

// Admin imports
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SolicitudesPage from "./pages/SolicitudesPage";
import NoticiasAdminPage from "./pages/NoticiasPage";
import TestimoniosAdminPage from "./pages/TestimoniosPage";
import UsuariosPage from "./pages/UsuariosPage";
import PaisesPage from "./pages/PaisesPage";
import PrivateRoute from "./components/PrivateRoute";

// Portal Público imports
import LatinoamericaHomePage from "./pages/LatinoamericaHomePage";
import HomePage from "./public/pages/HomePage";
import NoticiasPublicPage from "./public/pages/NoticiasPage";
import NoticiaDetallePage from "./public/pages/NoticiaDetalle";
import TestimoniosPublicPage from "./public/pages/TestimoniosPage";
import ContactoPage from "./public/pages/ContactoPage";

// 🤖 Chatbot widget
import ChatbotWidget from "./components/ChatbotWidget";

import { AuthContext } from "./context/AuthContext";

// Rutas públicas que muestran el chatbot
const RUTAS_PUBLICAS_CON_CHATBOT = ["/", "/:paisSlug", "/:paisSlug/noticias", "/:paisSlug/testimonios", "/:paisSlug/contacto"];

function App() {
  const { user } = useContext(AuthContext);

  return (
    <BrowserRouter>
      <Routes>

        {/* 🌎 LANDING PRINCIPAL */}
        <Route path="/" element={<LatinoamericaHomePage />} />

        {/* 🔥 RUTAS FIJAS */}
        <Route path="/recuperar" element={<RecuperarPassword />} />
        <Route path="/login" element={user ? <Navigate to="/admin" /> : <Login />} />

        {/* 🔐 PANEL ADMIN — sin chatbot */}
        <Route path="/admin" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/admin/solicitudes" element={<PrivateRoute><SolicitudesPage /></PrivateRoute>} />
        <Route path="/admin/noticias" element={<PrivateRoute><NoticiasAdminPage /></PrivateRoute>} />
        <Route path="/admin/testimonios" element={<PrivateRoute><TestimoniosAdminPage /></PrivateRoute>} />
        <Route path="/admin/usuarios" element={<PrivateRoute requiredRoles={[1]}><UsuariosPage /></PrivateRoute>} />
        <Route path="/admin/paises" element={<PrivateRoute requiredRoles={[1]}><PaisesPage /></PrivateRoute>} />

        {/* 🌍 RUTAS PÚBLICAS POR PAÍS */}
        <Route path="/:paisSlug/noticias/:slug" element={<NoticiaDetallePage />} />
        <Route path="/:paisSlug/noticias" element={<NoticiasPublicPage />} />
        <Route path="/:paisSlug/testimonios" element={<TestimoniosPublicPage />} />
        <Route path="/:paisSlug/contacto" element={<ContactoPage />} />
        <Route path="/:paisSlug" element={<HomePage />} />

        {/* 🔁 FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>

      {/* 🤖 Chatbot flotante — visible en rutas públicas */}
      {!user && <ChatbotWidget />}

    </BrowserRouter>
  );
}

export default App;
