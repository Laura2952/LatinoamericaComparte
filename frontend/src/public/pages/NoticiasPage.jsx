import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import SmartImage from "../../components/SmartImage";
import { FiCalendar, FiSearch, FiArrowLeft, FiGrid, FiList } from "react-icons/fi";

export default function NoticiasPage() {
  const { paisSlug = "colombia" } = useParams();
  const [noticias, setNoticias] = useState([]);
  const [filteredNoticias, setFilteredNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  useEffect(() => {
    fetch(`http://localhost:3000/api/noticias/public/${paisSlug}`)
      .then(res => res.json())
      .then(data => {
        setNoticias(data);
        setFilteredNoticias(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [paisSlug]);

  useEffect(() => {
    const filtered = noticias.filter(n =>
      n.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.resumen?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredNoticias(filtered);
  }, [searchTerm, noticias]);

  const paisNombre = {
    colombia: "Colombia",
    chile: "Chile",
    ecuador: "Ecuador"
  }[paisSlug] || "Colombia";

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin h-12 w-12 border-b-2 border-purple-600 rounded-full"></div>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>

      {/* 🔥 HERO */}
      <section className="bg-gradient-to-r from-purple-700 to-pink-600 text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <Link to={`/${paisSlug}`} className="flex items-center gap-2 text-white/80 mb-6 hover:text-white">
            <FiArrowLeft /> Volver
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold">
            Noticias de {paisNombre}
          </h1>

          <p className="mt-3 opacity-90">
            Mantente informado con lo último
          </p>
        </div>
      </section>

      {/* 🔥 FILTROS */}
      <div className="max-w-6xl mx-auto px-4 -mt-10 mb-10">
        <div className="bg-white rounded-2xl shadow-lg p-5 flex flex-col md:flex-row gap-4 justify-between items-center">

          {/* BUSCADOR */}
          <div className="relative w-full md:w-96">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input
              type="text"
              placeholder="Buscar noticias..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {/* VISTAS */}
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg ${viewMode === "grid" ? "bg-purple-100 text-purple-600" : "text-gray-400"}`}
            >
              <FiGrid />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg ${viewMode === "list" ? "bg-purple-100 text-purple-600" : "text-gray-400"}`}
            >
              <FiList />
            </button>
          </div>

        </div>
      </div>

      {/* 📰 RESULTADOS */}
      <div className="max-w-6xl mx-auto px-4 pb-20">

        {filteredNoticias.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">No se encontraron resultados</p>
          </div>
        ) : viewMode === "grid" ? (

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredNoticias.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1 transition"
              >

                {/* 🔥 IMAGEN PRO */}
                <SmartImage
                  src={n.imagen_principal_url}
                  alt={n.titulo}
                />

                <div className="p-5">
                  <div className="text-sm text-gray-500 mb-2 flex items-center">
                    <FiCalendar className="mr-2"/>
                    {new Date(n.fecha_publicacion || n.created_at).toLocaleDateString()}
                  </div>

                  <h2 className="font-bold text-lg mb-2">{n.titulo}</h2>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {n.resumen}
                  </p>

                  <Link to={`/${paisSlug}/noticias/${n.slug}`} className="text-purple-600">
                    Leer más →
                  </Link>
                </div>
              </div>
            ))}
          </div>

        ) : (

          <div className="space-y-6">
            {filteredNoticias.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl shadow-md p-5 flex gap-5 hover:shadow-lg transition"
              >

                {/* 🔥 IMAGEN PRO */}
                <SmartImage
                  src={n.imagen_principal_url}
                  alt={n.titulo}
                  height="h-28"
                  className="rounded-lg"
                />

                <div>
                  <h2 className="font-bold text-lg">{n.titulo}</h2>

                  <p className="text-gray-600 text-sm mb-2">{n.resumen}</p>

                  <Link to={`/${paisSlug}/noticias/${n.slug}`} className="text-purple-600">
                    Leer más →
                  </Link>
                </div>
              </div>
            ))}
          </div>

        )}

        {/* CONTADOR */}
        <div className="text-center mt-10 text-gray-500 text-sm">
          {filteredNoticias.length} resultados
        </div>

      </div>

    </PublicLayout>
  );
}