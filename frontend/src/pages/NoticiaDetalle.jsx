import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import { FiCalendar, FiArrowLeft, FiShare2 } from "react-icons/fi";

export default function NoticiaDetalle() {
  const { paisSlug = "colombia", slug } = useParams();
  const [noticia, setNoticia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3000/api/noticias/public/${paisSlug}/${slug}`)
      .then(res => {
        if (!res.ok) throw new Error("Noticia no encontrada");
        return res.json();
      })
      .then(data => {
        setNoticia(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [paisSlug, slug]);

  const compartir = () => {
    if (navigator.share) {
      navigator.share({
        title: noticia?.titulo,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Enlace copiado al portapapeles");
    }
  };

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    </PublicLayout>
  );

  if (error) return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Noticia no encontrada</h1>
        <p className="text-gray-500 mb-8">Lo sentimos, la noticia que buscas no está disponible.</p>
        <Link to={`/${paisSlug}/noticias`} className="text-purple-600 hover:text-purple-700">
          ← Ver todas las noticias
        </Link>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* Volver */}
          <Link to={`/${paisSlug}/noticias`} className="inline-flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-6 transition">
            <FiArrowLeft /> Volver a noticias
          </Link>

          {/* Imagen */}
          {noticia.imagen_principal_url && (
            <div className="rounded-2xl overflow-hidden mb-8 shadow-lg">
              <img
                src={noticia.imagen_principal_url}
                alt={noticia.titulo}
                className="w-full h-64 md:h-96 object-cover"
              />
            </div>
          )}

          {/* Título */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            {noticia.titulo}
          </h1>

          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-4 border-b">
            <div className="flex items-center gap-1">
              <FiCalendar size={16} />
              {new Date(noticia.fecha_publicacion || noticia.created_at).toLocaleDateString()}
            </div>
            <button
              onClick={compartir}
              className="flex items-center gap-1 text-purple-600 hover:text-purple-700 transition"
            >
              <FiShare2 size={16} /> Compartir
            </button>
          </div>

          {/* Contenido */}
          <div className="prose prose-lg max-w-none">
            <p className="text-xl text-gray-700 font-medium mb-6">{noticia.resumen}</p>
            <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
              {noticia.contenido}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-8 border-t">
            <Link
              to={`/${paisSlug}/noticias`}
              className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium"
            >
              ← Ver todas las noticias
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}