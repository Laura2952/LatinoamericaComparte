import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import SmartImage from "../../components/SmartImage";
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
      alert("Enlace copiado");
    }
  };

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin h-12 w-12 border-b-2 border-purple-600 rounded-full"></div>
      </div>
    </PublicLayout>
  );

  if (error) return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Noticia no encontrada</h1>
        <p className="text-gray-500 mb-8">No está disponible.</p>
        <Link to={`/${paisSlug}/noticias`} className="text-purple-600">
          ← Volver
        </Link>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>

      {/* 🔥 HERO CON IMAGEN */}
      <section className="relative h-[300px] md:h-[450px] w-full overflow-hidden">
        <img
          src={noticia.imagen_principal_url || "https://placehold.co/1200x600"}
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/50"></div>

        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-4 pb-10 text-white">
          <Link
            to={`/${paisSlug}/noticias`}
            className="text-white/80 hover:text-white flex items-center gap-2 mb-4"
          >
            <FiArrowLeft /> Volver
          </Link>

          <h1 className="text-3xl md:text-5xl font-bold leading-tight">
            {noticia.titulo}
          </h1>

          <div className="flex items-center gap-4 mt-4 text-sm opacity-90">
            <div className="flex items-center gap-1">
              <FiCalendar />
              {new Date(noticia.fecha_publicacion || noticia.created_at).toLocaleDateString()}
            </div>

            <button
              onClick={compartir}
              className="flex items-center gap-1 hover:text-purple-300 transition"
            >
              <FiShare2 /> Compartir
            </button>
          </div>
        </div>
      </section>

      {/* 📰 CONTENIDO */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto px-4">

          {/* RESUMEN */}
          <p className="text-xl text-gray-700 font-medium mb-8">
            {noticia.resumen}
          </p>

          {/* CONTENIDO */}
          <div className="bg-white rounded-2xl shadow-md p-8">
            <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
              {noticia.contenido}
            </div>
          </div>

          {/* CTA FINAL */}
          <div className="mt-12 text-center">
            <Link
              to={`/${paisSlug}/noticias`}
              className="inline-flex items-center gap-2 text-purple-600 font-medium hover:gap-3 transition"
            >
              ← Ver más noticias
            </Link>
          </div>

        </div>
      </section>

    </PublicLayout>
  );
}