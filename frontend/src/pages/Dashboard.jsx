import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardStats from "../components/DashboardStats";
import api from "../api/api";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({});

  useEffect(() => {
    Promise.all([
      api.get("/solicitudes").catch(() => ({ data: [] })),
      api.get("/noticias").catch(() => ({ data: [] })),
      api.get("/testimonios").catch(() => ({ data: [] })),
      api.get("/usuarios").catch(() => ({ data: [] }))
    ]).then(([solicitudes, noticias, testimonios, usuarios]) => {
      setStats({
        solicitudes: solicitudes.data?.length || 0,
        noticias: noticias.data?.length || 0,
        testimonios: testimonios.data?.length || 0,
        usuarios: usuarios.data?.length || 0
      });
    });
  }, []);

  const getRolNombre = (rol) => {
    const roles = { 1: "Super Admin", 2: "Admin País", 3: "Editor" };
    return roles[rol] || "Usuario";
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-2">
            Bienvenido, {getRolNombre(user?.rol)}
          </p>
        </div>

        <DashboardStats stats={stats} />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Accesos Rápidos</h3>
            <div className="space-y-2">
              <a href="/admin/solicitudes" className="block p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition">
                📧 Ver solicitudes pendientes
              </a>
              <a href="/admin/noticias" className="block p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition">
                📰 Crear nueva noticia
              </a>
              <a href="/admin/testimonios" className="block p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition">
                ⭐ Publicar testimonio
              </a>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-sm p-6 text-white">
            <h3 className="font-semibold mb-2">💡 Pro Tip</h3>
            <p className="text-sm opacity-90">
              Recuerda gestionar las solicitudes de contacto para mantener al día la comunicación con los clientes.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
  useEffect(() => {
  const interval = setInterval(() => {
    fetch("http://localhost:3000/api/contacto")
      .then(res => res.json())
      .then(data => {
        if (data.length > contactos.length) {
          toast.success("Nuevo contacto recibido 🔔");
        }
        setContactos(data);
      });
  }, 5000);

  return () => clearInterval(interval);
}, [contactos]);
}