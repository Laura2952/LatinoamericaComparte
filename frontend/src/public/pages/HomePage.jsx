import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import SmartImage from "../../components/SmartImage";
import ContactoCTA from "../components/ContactoCTA";
import { FiCalendar, FiArrowRight, FiStar, FiUser, FiMessageCircle, FiTrendingUp } from "react-icons/fi";

export default function HomePage() {
  const { paisSlug = "colombia" } = useParams();
  const [noticias, setNoticias] = useState([]);
  const [testimonios, setTestimonios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`http://localhost:3000/api/noticias/public/${paisSlug}`).then(res => res.json()),
      fetch(`http://localhost:3000/api/testimonios/public/${paisSlug}`).then(res => res.json())
    ]).then(([noticiasData, testimoniosData]) => {
      setNoticias(noticiasData.slice(0, 6));
      setTestimonios(testimoniosData.slice(0, 4));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [paisSlug]);

  const paisNombre = {
    colombia: "Colombia",
    chile: "Chile",
    ecuador: "Ecuador",
    argentina: "Argentina"
  }[paisSlug] || "Colombia";

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>

      {/* 🔥 HERO */}
      <section className="relative bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white pb-32">
        <div className="absolute inset-0 bg-black/20"></div>

        <div className="relative max-w-7xl mx-auto px-4 py-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Bienvenido a {paisNombre} Comparte
            </h1>

            <p className="text-lg opacity-90 mb-10">
              Descubre noticias, historias reales y conecta con la comunidad
            </p>

            <div className="flex gap-4 flex-wrap">
              <Link
                to={`/${paisSlug}/noticias`}
                className="px-8 py-3 bg-white text-purple-700 rounded-xl font-semibold hover:scale-105 transition"
              >
                Ver Noticias
              </Link>

              <Link
                to={`/${paisSlug}/contacto`}
                className="px-8 py-3 border border-white/40 rounded-xl hover:bg-white hover:text-purple-700 transition"
              >
                Contacto
              </Link>
            </div>
          </div>
        </div>

        {/* 🔥 BLOQUE FLOTANTE */}
        <div className="absolute left-1/2 -bottom-16 transform -translate-x-1/2 w-full max-w-6xl px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">

            <div>
              <FiUser className="mx-auto text-purple-600 mb-2" size={28} />
              <h4 className="font-semibold">Comunidad</h4>
            </div>

            <div>
              <FiTrendingUp className="mx-auto text-purple-600 mb-2" size={28} />
              <h4 className="font-semibold">Impacto</h4>
            </div>

            <div>
              <FiMessageCircle className="mx-auto text-purple-600 mb-2" size={28} />
              <h4 className="font-semibold">Historias</h4>
            </div>

            <div>
              <FiCalendar className="mx-auto text-purple-600 mb-2" size={28} />
              <h4 className="font-semibold">Noticias</h4>
            </div>

          </div>
        </div>
      </section>

      {/* 📰 NOTICIAS */}
      <section className="pt-32 pb-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">

          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-bold">Últimas Noticias</h2>

            <Link
              to={`/${paisSlug}/noticias`}
              className="text-purple-600 flex items-center gap-2"
            >
              Ver todas <FiArrowRight />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {noticias.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1 transition"
              >
                <img
                  src={n.imagen_principal_url || "https://placehold.co/400x240"}
                  className="w-full h-48 object-cover rounded-t-2xl"
                />

                <div className="p-5">
                  <div className="text-sm text-gray-500 mb-2 flex items-center">
                    <FiCalendar className="mr-2" />
                    {new Date(n.fecha_publicacion || n.created_at).toLocaleDateString()}
                  </div>

                  <h3 className="font-bold text-lg mb-2">{n.titulo}</h3>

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
        </div>
      </section>

      {/* 💬 TESTIMONIOS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">

          <h2 className="text-3xl font-bold mb-10">Testimonios</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonios.map((t) => (
              <div key={t.id} className="bg-gray-50 p-6 rounded-xl hover:shadow-lg transition">
                <div className="mb-4 flex justify-center">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white">
                    <FiUser />
                  </div>
                </div>

                <p className="text-gray-600 italic mb-4">"{t.contenido}"</p>

                <h4 className="font-bold">{t.nombre}</h4>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 🚀 CTA */}

      <ContactoCTA />

    </PublicLayout>
  );
}