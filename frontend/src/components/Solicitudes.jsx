import { useEffect, useState, useCallback } from "react";
import { 
  FiSearch, FiRefreshCw, FiDownload, FiEye, FiTrash2,
  FiChevronLeft, FiChevronRight, FiCalendar, FiUser, FiMail, FiPhone
} from "react-icons/fi";
import api from "../api/api";

export default function Solicitudes() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const itemsPerPage = 10;

  const fetchData = useCallback(() => {
    setLoading(true);
    api.get("/solicitudes")
      .then(res => {
        setData(res.data);
        setError(null);
      })
      .catch(err => {
        console.error(err);
        setError("Error al cargar las solicitudes");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const cambiarEstado = async (id, estado) => {
    try {
      await api.put(`/solicitudes/${id}`, { estado });
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al cambiar estado");
    }
  };

  const eliminarSolicitud = async (id) => {
    if (confirm("¿Estás seguro de eliminar esta solicitud?")) {
      try {
        await api.delete(`/solicitudes/${id}`);
        fetchData();
        if (selectedSolicitud === id) setSelectedSolicitud(null);
      } catch (err) {
        console.error(err);
        alert("Error al eliminar");
      }
    }
  };

  const filteredData = data.filter(item => {
    if (filter !== "todas" && item.estado !== filter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return item.nombre?.toLowerCase().includes(search) ||
             item.correo?.toLowerCase().includes(search) ||
             item.telefono?.includes(search);
    }
    return true;
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getEstadoColor = (estado) => {
    const colors = {
      pendiente: "bg-yellow-100 text-yellow-800",
      en_proceso: "bg-blue-100 text-blue-800",
      gestionada: "bg-green-100 text-green-800",
      cerrada: "bg-gray-100 text-gray-800"
    };
    return colors[estado] || "bg-gray-100 text-gray-800";
  };

  const getEstadoTexto = (estado) => {
    const textos = {
      pendiente: "Pendiente",
      en_proceso: "En Proceso",
      gestionada: "Gestionada",
      cerrada: "Cerrada"
    };
    return textos[estado] || estado;
  };

  const exportToCSV = () => {
    const headers = ["Nombre", "Correo", "Teléfono", "Finalidad", "Estado", "Mensaje"];
    const csvData = filteredData.map(item => [
      item.nombre, item.correo, item.telefono, 
      item.finalidad, item.estado, item.mensaje || ""
    ]);
    const csvContent = [headers, ...csvData].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `solicitudes_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Solicitudes de Contacto</h1>
        <p className="text-gray-500 mt-1">Gestiona las solicitudes de los clientes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-2xl font-bold text-gray-900">{data.length}</p>
          <p className="text-sm text-gray-500">Total</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-2xl font-bold text-yellow-600">{data.filter(s => s.estado === "pendiente").length}</p>
          <p className="text-sm text-gray-500">Pendientes</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-2xl font-bold text-blue-600">{data.filter(s => s.estado === "en_proceso").length}</p>
          <p className="text-sm text-gray-500">En proceso</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-2xl font-bold text-green-600">{data.filter(s => s.estado === "gestionada").length}</p>
          <p className="text-sm text-gray-500">Gestionadas</p>
        </div>
      </div>

      {/* Barra de herramientas */}
      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            {["todas", "pendiente", "en_proceso", "gestionada", "cerrada"].map(estado => (
              <button
                key={estado}
                onClick={() => {
                  setFilter(estado);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg capitalize text-sm transition-colors ${
                  filter === estado
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {estado === "todas" ? "Todas" : getEstadoTexto(estado)}
              </button>
            ))}
          </div>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-2"
          >
            <FiDownload /> Exportar
          </button>
          <button
            onClick={() => fetchData()}
            className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            <FiRefreshCw />
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Cliente</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Contacto</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Finalidad</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Estado</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  No hay solicitudes para mostrar
                </td>
              </tr>
            ) : (
              paginatedData.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{s.nombre}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">{s.correo}</div>
                    <div className="text-sm text-gray-500">{s.telefono}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-700">{s.finalidad}</div>
                    {s.mensaje && (
                      <div className="text-xs text-gray-500 mt-1 truncate max-w-md">{s.mensaje}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={s.estado}
                      onChange={(e) => cambiarEstado(s.id, e.target.value)}
                      className={`px-2 py-1 rounded-full text-xs font-medium border-0 ${getEstadoColor(s.estado)}`}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="en_proceso">En proceso</option>
                      <option value="gestionada">Gestionada</option>
                      <option value="cerrada">Cerrada</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedSolicitud(selectedSolicitud === s.id ? null : s.id)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiEye size={18} />
                      </button>
                      <button
                        onClick={() => eliminarSolicitud(s.id)}
                        className="text-red-600 hover:text-red-800"
                      >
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

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-gray-500">
            Mostrando {paginatedData.length} de {filteredData.length} solicitudes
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

      {/* Modal detalle */}
      {selectedSolicitud && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Detalle de Solicitud</h2>
              <button onClick={() => setSelectedSolicitud(null)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              {(() => {
                const s = data.find(item => item.id === selectedSolicitud);
                return s ? (
                  <>
                    <div><label className="font-semibold">Nombre:</label> <p>{s.nombre}</p></div>
                    <div><label className="font-semibold">Correo:</label> <p>{s.correo}</p></div>
                    <div><label className="font-semibold">Teléfono:</label> <p>{s.telefono}</p></div>
                    <div><label className="font-semibold">Finalidad:</label> <p>{s.finalidad}</p></div>
                    <div><label className="font-semibold">Mensaje:</label> <p>{s.mensaje || "Sin mensaje"}</p></div>
                    <div><label className="font-semibold">Estado:</label> <p>{getEstadoTexto(s.estado)}</p></div>
                    <div><label className="font-semibold">Fecha:</label> <p>{new Date(s.created_at).toLocaleString()}</p></div>
                  </>
                ) : null;
              })()}
            </div>
            <div className="p-6 border-t flex justify-end">
              <button onClick={() => setSelectedSolicitud(null)} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}