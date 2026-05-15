import { useEffect, useState } from "react";
import {
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch,
  FiX, FiSave, FiKey, FiCalendar
} from "react-icons/fi";
import api from "../api/api";

export default function Usuarios() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [paises, setPaises] = useState([]);
  const [roles] = useState([
    { id: 1, nombre: "Super Admin" },
    { id: 2, nombre: "Admin País" },
    { id: 3, nombre: "Editor" }
  ]);
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    username: "",
    password: "",
    rol_id: 2,
    pais_id: ""
  });

  useEffect(() => {
    fetchData();
    api.get("/paises")
      .then(res => setPaises(res.data))
      .catch(() => { });
  }, []);

  const fetchData = () => {
    setLoading(true);
    api.get("/usuarios")
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/usuarios/${editingUser.id}`, formData);
      } else {
        await api.post("/usuarios", formData);
      }
      fetchData();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Error al guardar usuario");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("¿Estás seguro de eliminar este usuario?")) {
      try {
        await api.delete(`/usuarios/${id}`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert("Error al eliminar");
      }
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        nombre: user.nombre,
        email: user.email,
        username: user.username,
        password: "",
        rol_id: user.rol_id,
        pais_id: user.pais_id || ""
      });
    } else {
      setEditingUser(null);
      setFormData({
        nombre: "",
        email: "",
        username: "",
        password: "",
        rol_id: 2,
        pais_id: ""
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const filteredData = data.filter(item =>
    item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRolNombre = (rolId) => {
    const rol = roles.find(r => r.id === rolId);
    return rol ? rol.nombre : "Desconocido";
  };

  // Formatea fecha de cambio de contraseña
  const formatFechaPassword = (fecha) => {
    if (!fecha) return null;
    const d = new Date(fecha);
    return d.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-gray-500 mt-1">Gestiona los usuarios del sistema</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          <FiPlus /> Nuevo Usuario
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button onClick={fetchData} className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
            <FiRefreshCw />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Nombre</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Usuario</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Rol</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">País</th>
                {/* 🔑 NUEVA COLUMNA: Último cambio de contraseña */}
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                  <div className="flex items-center gap-1">
                    <FiKey size={13} />
                    Últ. cambio contraseña
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No hay usuarios para mostrar
                  </td>
                </tr>
              ) : (
                filteredData.map(user => (
                  <tr key={user.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-medium text-gray-900">{user.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.username}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.rol_id === 1 ? "bg-purple-100 text-purple-800" :
                        user.rol_id === 2 ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"
                        }`}>
                        {getRolNombre(user.rol_id)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.pais_id ? paises.find(p => p.id === user.pais_id)?.nombre || "N/A" : "Global"}
                    </td>
                    {/* 🔑 Fecha último cambio de contraseña */}
                    <td className="px-6 py-4 text-sm">
                      {user.fecha_cambio_password ? (
                        <div className="flex items-center gap-1 text-green-700">
                          <FiCalendar size={13} />
                          <span>{formatFechaPassword(user.fecha_cambio_password)}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-xs">Sin cambios</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openModal(user)} className="text-blue-600 hover:text-blue-800 transition">
                          <FiEdit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800 transition">
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de creación/edición */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">{editingUser ? "Editar Usuario" : "Nuevo Usuario"}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={e => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña
                  {editingUser && (
                    <span className="ml-1 text-xs text-gray-400 font-normal">
                      (dejar en blanco para no cambiar)
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder={editingUser ? "Nueva contraseña (opcional)" : ""}
                />
                {editingUser && formData.password && (
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                    <FiKey size={11} />
                    Se registrará la fecha de este cambio en el panel de administración.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select
                  value={formData.rol_id}
                  onChange={e => setFormData({ ...formData, rol_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {roles.map(rol => (
                    <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                  ))}
                </select>
              </div>
              {formData.rol_id !== 1 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
                  <select
                    required
                    value={formData.pais_id}
                    onChange={e => setFormData({ ...formData, pais_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Seleccionar país</option>
                    {paises.map(pais => (
                      <option key={pais.id} value={pais.id}>{pais.nombre}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
                  <FiSave className="inline mr-2" /> Guardar
                </button>
                <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
