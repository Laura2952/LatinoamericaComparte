import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import { FiCalendar, FiArrowLeft, FiShare2, FiPlay } from "react-icons/fi";

/**
 * Extrae el ID de un video de YouTube desde cualquier formato común:
 * - https://www.youtube.com/watch?v=ID
 * - https://youtu.be/ID
 * - https://www.youtube.com/embed/ID
 * - https://www.youtube.com/shorts/ID
 * Devuelve null si no encuentra un ID válido.
 */
function extraerVideoId(url) {
  if (!url) return null;
  try {
    const patrones = [
      /youtube\.com\/watch\?v=([\w-]{11})/,
      /youtu\.be\/([\w-]{11})/,
      /youtube\.com\/embed\/([\w-]{11})/,
      /youtube\.com\/shorts\/([\w-]{11})/,
    ];
    for (const p of patrones) {
      const m = url.match(p);
      if (m && m[1]) return m[1];
    }
  } catch { }
  return null;
}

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

  // Scroll al inicio al cargar
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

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

  const videoId = extraerVideoId(noticia.video_url);
  const tieneVideo = Boolean(videoId);

  return (
    <PublicLayout>

      {/* 🎬 SI HAY VIDEO → REPRODUCTOR COMO HERO (con autoplay) */}
      {tieneVideo ? (
        <section className="relative bg-black">
          <div className="max-w-6xl mx-auto px-4 pt-10">

            <Link
              to={`/${paisSlug}/noticias`}
              className="text-white/80 hover:text-white inline-flex items-center gap-2 mb-4"
            >
              <FiArrowLeft /> Volver
            </Link>

            {/* Contenedor 16:9 responsive */}
            <div className="relative w-full pb-[56.25%] bg-black rounded-2xl overflow-hidden shadow-2xl">
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={noticia.titulo}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Título debajo del video */}
            <div className="text-white pt-8 pb-10">
              <div className="inline-flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full text-xs font-medium mb-4">
                <FiPlay size={11} /> Video reproduciéndose
              </div>

              <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
                {noticia.titulo}
              </h1>

              <div className="flex items-center gap-6 text-sm text-white/80">
                <div className="flex items-center gap-1">
                  <FiCalendar />
                  {new Date(noticia.fecha_publicacion || noticia.created_at).toLocaleDateString()}
                </div>

                <button
                  onClick={compartir}
                  className="flex items-center gap-1 hover:text-white transition"
                >
                  <FiShare2 /> Compartir
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        // 🖼️ SI NO HAY VIDEO → HERO CON IMAGEN (igual que antes)
        <section className="relative h-[300px] md:h-[450px] w-full overflow-hidden">
          <img
            src={noticia.imagen_principal_url || "https://placehold.co/1200x600"}
            className="w-full h-full object-cover"
            alt={noticia.titulo}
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
      )}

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

          {/* 📸 SI HAY VIDEO Y HAY IMAGEN → MOSTRAR IMAGEN COMO COMPLEMENTO */}
          {tieneVideo && noticia.imagen_principal_url && (
            <div className="mt-8 rounded-2xl overflow-hidden shadow-md">
              <img
                src={noticia.imagen_principal_url}
                alt={noticia.titulo}
                className="w-full h-auto"
              />
            </div>
          )}

          {/* CTA FINAL */}
          <div className="mt-12 text-center">
            <Link
              to={`/${paisSlug}/noticias`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition"
            >
              <FiArrowLeft /> Ver más noticias
            </Link>
          </div>
        </div>
      </section>

    </PublicLayout>
  );
}