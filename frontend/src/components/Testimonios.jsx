import { useEffect, useState, useCallback } from "react";
import { 
  FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, 
  FiSearch, FiRefreshCw, FiStar, FiUser,
  FiChevronLeft, FiChevronRight, FiX, FiSave
} from "react-icons/fi";
import api from "../api/api";

export default function Testimonios() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingTestimonio, setEditingTestimonio] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    contenido: "",
    foto_url: "",
    pais_id: 1,
    cargo: "",
    empresa: "",
    instagram_url: "",
    facebook_url: "",
    estado: "borrador"
  });
  const itemsPerPage = 10;

  const fetchData = useCallback(() => {
    setLoading(true);
    api.get("/testimonios")
      .then(res => {
        setData(res.data);
        setError(null);
      })
      .catch(err => {
        console.error(err);
        let errorMsg = "Error al cargar testimonios";
        if (err.response?.status === 401) errorMsg = "No autorizado";
        if (err.response?.status === 403) errorMsg = "No tienes permisos";
        setError(errorMsg);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTestimonio) {
        await api.put(`/testimonios/${editingTestimonio.id}`, formData);
      } else {
        await api.post("/testimonios", formData);
      }
      fetchData();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Error al guardar el testimonio");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("¿Estás seguro de eliminar este testimonio?")) {
      try {
        await api.delete(`/testimonios/${id}`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert("Error al eliminar");
      }
    }
  };

  const handleToggleEstado = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === "publicado" ? "despublicado" : "publicado";
    try {
      await api.patch(`/testimonios/${id}/estado`, { estado: nuevoEstado });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al cambiar estado");
    }
  };

  const openModal = (testimonio = null) => {
    if (testimonio) {
      setEditingTestimonio(testimonio);
      setFormData({
        nombre: testimonio.nombre,
        contenido: testimonio.contenido,
        foto_url: testimonio.foto_url || "",
        pais_id: testimonio.pais_id,
        cargo: testimonio.cargo || "",
        empresa: testimonio.empresa || "",
        instagram_url: testimonio.instagram_url || "",
        facebook_url: testimonio.facebook_url || "",
        estado: testimonio.estado
      });
    } else {
      setEditingTestimonio(null);
      setFormData({
        nombre: "",
        contenido: "",
        foto_url: "",
        pais_id: 1,
        cargo: "",
        empresa: "",
        instagram_url: "",
        facebook_url: "",
        estado: "borrador"
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTestimonio(null);
  };

  const filteredData = data.filter(item =>
    item.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.contenido?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getEstadoColor = (estado) => {
    const colors = {
      borrador: "bg-gray-100 text-gray-800",
      publicado: "bg-green-100 text-green-800",
      despublicado: "bg-red-100 text-red-800"
    };
    return colors[estado] || "bg-gray-100 text-gray-800";
  };

  const getEstadoTexto = (estado) => {
    const textos = {
      borrador: "Borrador",
      publicado: "Publicado",
      despublicado: "Despublicado"
    };
    return textos[estado] || estado;
  };

  if (loading) return (
    <div className="flex justify-center items-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Testimonios</h1>
            <p className="text-gray-500 mt-2">Gestiona los testimonios de clientes</p>
          </div>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            <FiPlus size={18} /> Nuevo Testimonio
          </button>
        </div>

        {/* Barra de herramientas */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar testimonios..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => fetchData()}
              className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            >
              <FiRefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Grid de testimonios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedData.length === 0 ? (
            <div className="col-span-full text-center py-16 text-gray-500">
              No hay testimonios para mostrar
            </div>
          ) : (
            paginatedData.map((testimonio) => (
              <div key={testimonio.id} className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                      {testimonio.foto_url ? (
                        <img src={testimonio.foto_url} alt={testimonio.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <FiUser size={32} />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{testimonio.nombre}</h3>
                      <p className="text-sm text-gray-500">
                        {testimonio.cargo}{testimonio.empresa ? ` en ${testimonio.empresa}` : ""}
                      </p>
                      <div className="flex gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <FiStar key={i} className="text-yellow-400 fill-yellow-400" size={14} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(testimonio.estado)}`}>
                        {getEstadoTexto(testimonio.estado)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-600 text-sm line-clamp-3">{testimonio.contenido}</p>
                  <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
                    <button
                      onClick={() => openModal(testimonio)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      <FiEdit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleToggleEstado(testimonio.id, testimonio.estado)}
                      className="p-1 text-green-600 hover:bg-green-50 rounded transition"
                    >
                      {testimonio.estado === "publicado" ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                    <button
                      onClick={() => handleDelete(testimonio.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal de creación/edición */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-xl font-bold">
                  {editingTestimonio ? "Editar Testimonio" : "Nuevo Testimonio"}
                </h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                  <FiX size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      type="text"
                      required
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
                    <input
                      type="text"
                      value={formData.cargo}
                      onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contenido</label>
                  <textarea
                    required
                    rows="4"
                    value={formData.contenido}
                    onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL de Foto</label>
                  <input
                    type="url"
                    value={formData.foto_url}
                    onChange={(e) => setFormData({ ...formData, foto_url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                    <input
                      type="text"
                      value={formData.empresa}
                      onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      value={formData.estado}
                      onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="borrador">Borrador</option>
                      <option value="publicado">Publicado</option>
                      <option value="despublicado">Despublicado</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
                    <input
                      type="url"
                      value={formData.instagram_url}
                      onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
                    <input
                      type="url"
                      value={formData.facebook_url}
                      onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                  >
                    <FiSave className="inline mr-2" /> Guardar
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6">
            <div className="text-sm text-gray-500">
              Mostrando {paginatedData.length} de {filteredData.length} testimonios
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p-1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="px-3 py-1 text-sm">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}