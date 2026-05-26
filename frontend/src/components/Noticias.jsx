import { useEffect, useState, useCallback } from "react";
import {
  FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff,
  FiSearch, FiRefreshCw, FiCalendar, FiFilter,
  FiChevronLeft, FiChevronRight, FiX, FiSave, FiGlobe,
  FiVideo, FiYoutube
} from "react-icons/fi";
import api from "../api/api";

const ESTADOS = ["todos", "borrador", "publicado", "despublicado"];

// Valida que el string sea una URL de YouTube
function esUrlYoutubeValida(url) {
  if (!url || !url.trim()) return true; // opcional → vacío es válido
  return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)[\w-]+/i.test(url.trim());
}

export default function Noticias() {
  const [data, setData] = useState([]);
  const [paises, setPaises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroPais, setFiltroPais] = useState("todos");
  const [filtroFechaDesde, setFiltroFechaDesde] = useState("");
  const [filtroFechaHasta, setFiltroFechaHasta] = useState("");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingNoticia, setEditingNoticia] = useState(null);
  const [formData, setFormData] = useState({
    titulo: "",
    resumen: "",
    contenido: "",
    pais_id: 1,
    imagen_principal_url: "",
    video_url: "",
    estado: "borrador"
  });
  const itemsPerPage = 10;

  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get("/noticias"),
      api.get("/paises").catch(() => ({ data: [] }))
    ])
      .then(([noticiasRes, paisesRes]) => {
        setData(noticiasRes.data);
        setPaises(paisesRes.data);
        setError(null);
      })
      .catch(err => {
        console.error(err);
        let errorMsg = "Error al cargar noticias";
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

    // Validar URL de YouTube si se ingresó
    if (formData.video_url && !esUrlYoutubeValida(formData.video_url)) {
      alert("El enlace del video no parece ser de YouTube. Verifica el formato (ej: https://youtu.be/abc123 o https://youtube.com/watch?v=abc123).");
      return;
    }

    try {
      // Si video_url está vacío, enviar null para no guardar string vacío
      const payload = {
        ...formData,
        video_url: formData.video_url.trim() || null,
      };

      if (editingNoticia) {
        await api.put(`/noticias/${editingNoticia.id}`, payload);
      } else {
        await api.post("/noticias", payload);
      }
      fetchData();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Error al guardar la noticia");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("¿Estás seguro de eliminar esta noticia?")) {
      try {
        await api.delete(`/noticias/${id}`);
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
      await api.patch(`/noticias/${id}/estado`, { estado: nuevoEstado });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al cambiar estado");
    }
  };

  const openModal = (noticia = null) => {
    if (noticia) {
      setEditingNoticia(noticia);
      setFormData({
        titulo: noticia.titulo,
        resumen: noticia.resumen,
        contenido: noticia.contenido,
        pais_id: noticia.pais_id,
        imagen_principal_url: noticia.imagen_principal_url || "",
        video_url: noticia.video_url || "",
        estado: noticia.estado
      });
    } else {
      setEditingNoticia(null);
      setFormData({
        titulo: "",
        resumen: "",
        contenido: "",
        pais_id: paises[0]?.id || 1,
        imagen_principal_url: "",
        video_url: "",
        estado: "borrador"
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingNoticia(null);
  };

  const limpiarFiltros = () => {
    setSearchTerm("");
    setFiltroEstado("todos");
    setFiltroPais("todos");
    setFiltroFechaDesde("");
    setFiltroFechaHasta("");
    setCurrentPage(1);
  };

  const hayFiltrosActivos =
    searchTerm || filtroEstado !== "todos" || filtroPais !== "todos" ||
    filtroFechaDesde || filtroFechaHasta;

  const filteredData = data.filter(item => {
    const matchTexto =
      item.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.resumen?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.contenido?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchEstado = filtroEstado === "todos" || item.estado === filtroEstado;
    const matchPais =
      filtroPais === "todos" || String(item.pais_id) === String(filtroPais);

    const fechaItem = new Date(item.fecha_publicacion || item.created_at);
    const matchDesde = !filtroFechaDesde || fechaItem >= new Date(filtroFechaDesde);
    const matchHasta = !filtroFechaHasta || fechaItem <= new Date(filtroFechaHasta + "T23:59:59");

    return matchTexto && matchEstado && matchPais && matchDesde && matchHasta;
  });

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
    const t = { borrador: "Borrador", publicado: "Publicado", despublicado: "Despublicado" };
    return t[estado] || estado;
  };

  const getPaisNombre = (paisId) => {
    const pais = paises.find(p => p.id === paisId);
    return pais ? pais.nombre : "—";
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
            <h1 className="text-3xl font-bold text-gray-900">Noticias</h1>
            <p className="text-gray-500 mt-2">Gestiona las noticias del sistema</p>
          </div>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            <FiPlus size={18} /> Nueva Noticia
          </button>
        </div>

        {/* Barra de herramientas */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">

          <div className="flex gap-3 items-center">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por título, resumen o contenido..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${hayFiltrosActivos && !searchTerm
                ? "bg-blue-50 border-blue-300 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
            >
              <FiFilter size={16} />
              Filtros
              {hayFiltrosActivos && (
                <span className="bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {[filtroEstado !== "todos", filtroPais !== "todos", filtroFechaDesde, filtroFechaHasta].filter(Boolean).length}
                </span>
              )}
            </button>

            <button
              onClick={() => fetchData()}
              className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              title="Recargar"
            >
              <FiRefreshCw size={18} />
            </button>
          </div>

          {mostrarFiltros && (
            <div className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
                <select
                  value={filtroEstado}
                  onChange={(e) => { setFiltroEstado(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  {ESTADOS.map(e => (
                    <option key={e} value={e}>
                      {e === "todos" ? "Todos los estados" :
                        e === "borrador" ? "Borrador" :
                          e === "publicado" ? "Publicado" : "Despublicado"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  <FiGlobe className="inline mr-1" size={11} /> País
                </label>
                <select
                  value={filtroPais}
                  onChange={(e) => { setFiltroPais(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos los países</option>
                  {paises.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  <FiCalendar className="inline mr-1" size={11} /> Desde
                </label>
                <input
                  type="date"
                  value={filtroFechaDesde}
                  onChange={(e) => { setFiltroFechaDesde(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  <FiCalendar className="inline mr-1" size={11} /> Hasta
                </label>
                <input
                  type="date"
                  value={filtroFechaHasta}
                  onChange={(e) => { setFiltroFechaHasta(e.target.value); setCurrentPage(1); }}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {hayFiltrosActivos && (
                <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                  <button
                    onClick={limpiarFiltros}
                    className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800 transition"
                  >
                    <FiX size={14} /> Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          )}

          {hayFiltrosActivos && (
            <div className="mt-3 text-sm text-gray-500">
              Mostrando <strong>{filteredData.length}</strong> de <strong>{data.length}</strong> noticias
            </div>
          )}
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Título</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Resumen</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">País</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Multimedia</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Estado</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-gray-500">
                    {hayFiltrosActivos
                      ? "No hay noticias que coincidan con los filtros aplicados"
                      : "No hay noticias para mostrar"}
                  </td>
                </tr>
              ) : (
                paginatedData.map((noticia) => (
                  <tr key={noticia.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{noticia.titulo}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        <FiCalendar className="inline mr-1" size={12} />
                        {new Date(noticia.fecha_publicacion || noticia.created_at).toLocaleDateString("es-CO")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600 line-clamp-2">{noticia.resumen}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{getPaisNombre(noticia.pais_id)}</span>
                    </td>
                    <td className="px-6 py-4">
                      {noticia.video_url ? (
                        <span
                          className="inline-flex items-center gap-1 text-red-600 text-xs font-medium"
                          title={noticia.video_url}
                        >
                          <FiYoutube size={14} /> Video
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(noticia.estado)}`}>
                        {getEstadoTexto(noticia.estado)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => openModal(noticia)} className="p-1 text-blue-600 hover:bg-blue-50 rounded transition" title="Editar">
                          <FiEdit2 size={18} />
                        </button>
                        <button onClick={() => handleToggleEstado(noticia.id, noticia.estado)} className="p-1 text-green-600 hover:bg-green-50 rounded transition" title={noticia.estado === "publicado" ? "Despublicar" : "Publicar"}>
                          {noticia.estado === "publicado" ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        </button>
                        <button onClick={() => handleDelete(noticia.id)} className="p-1 text-red-600 hover:bg-red-50 rounded transition" title="Eliminar">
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

        {/* Modal de creación/edición */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b">
                <h2 className="text-xl font-bold">
                  {editingNoticia ? "Editar Noticia" : "Nueva Noticia"}
                </h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                  <FiX size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                  <input
                    type="text" required
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Resumen</label>
                  <textarea
                    required rows="2"
                    value={formData.resumen}
                    onChange={(e) => setFormData({ ...formData, resumen: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contenido</label>
                  <textarea
                    required rows="5"
                    value={formData.contenido}
                    onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">País</label>
                  <select
                    value={formData.pais_id}
                    onChange={(e) => setFormData({ ...formData, pais_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {paises.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL de Imagen</label>
                  <input
                    type="url"
                    value={formData.imagen_principal_url}
                    onChange={(e) => setFormData({ ...formData, imagen_principal_url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://..."
                  />
                </div>

                {/* 🎬 NUEVO CAMPO: URL de video de YouTube (opcional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FiVideo className="text-red-500" />
                    Video de YouTube
                    <span className="text-xs text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <input
                    type="url"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${formData.video_url && !esUrlYoutubeValida(formData.video_url)
                      ? "border-red-300 bg-red-50"
                      : ""
                      }`}
                    placeholder="https://youtu.be/abc123 o https://youtube.com/watch?v=abc123"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Si añades un video, se reproducirá automáticamente al abrir la noticia.
                  </p>
                  {formData.video_url && !esUrlYoutubeValida(formData.video_url) && (
                    <p className="text-xs text-red-600 mt-1">
                      ⚠ La URL no parece ser de YouTube
                    </p>
                  )}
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
                <div className="flex gap-3 pt-4">
                  <button type="submit" className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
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

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6">
            <div className="text-sm text-gray-500">
              Mostrando {paginatedData.length} de {filteredData.length} noticias
            </div>
            <div className="flex gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-50">
                <FiChevronLeft />
              </button>
              <span className="px-3 py-1 text-sm">
                Página {currentPage} de {totalPages}
              </span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-50">
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}