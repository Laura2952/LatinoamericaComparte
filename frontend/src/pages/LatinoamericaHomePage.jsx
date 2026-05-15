import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../public/layouts/PublicLayout";
import ContactoCTA from "../public/components/ContactoCTA";
import {
  FiCalendar, FiArrowRight, FiUser, FiMessageCircle,
  FiTrendingUp, FiGlobe, FiMapPin
} from "react-icons/fi";
import { FaQuoteLeft } from "react-icons/fa";

const PAISES = [
  {
    slug: "colombia",
    nombre: "Colombia",
    capital: "Bogotá",
    imagen: "https://plus.unsplash.com/premium_photo-1732834278462-1dd8fba84815?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    descripcion: "Descubre la tierra del café, la biodiversidad y la alegría caribeña.",
  },
  {
    slug: "ecuador",
    nombre: "Ecuador",
    capital: "Quito",
    imagen: "https://images.unsplash.com/photo-1634344619862-03d6e30aea5a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    descripcion: "El país que tiene el mundo: selva, costa, sierra y Galápagos.",
  },
  {
    slug: "chile",
    nombre: "Chile",
    capital: "Santiago",
    imagen: "https://plus.unsplash.com/premium_photo-1697730274475-d5ae903038fe?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    descripcion: "Desde el desierto de Atacama hasta la Patagonia, tierra de contrastes.",
  },
  {
    slug: "argentina",
    nombre: "Argentina",
    capital: "Buenos Aires",
    imagen: "https://images.unsplash.com/photo-1589909202802-8f4aadce1849?q=80&w=1170&auto=format&fit=crop",
    descripcion: "Tierra de tango, fútbol y paisajes infinitos desde el Río de la Plata hasta la Patagonia.",
  },
];

// Argentina añadida aquí para que también cargue sus noticias y testimonios
const API_SLUGS = PAISES.map((p) => p.slug); // ["colombia","ecuador","chile","argentina"]

export default function LatinoamericaHomePage() {
  const [noticias, setNoticias] = useState([]);
  const [testimonios, setTestimonios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const n = API_SLUGS.length;

    Promise.all([
      ...API_SLUGS.map((slug) =>
        fetch(`http://localhost:3000/api/noticias/public/${slug}`)
          .then((res) => res.json())
          .then((data) => (Array.isArray(data) ? data.map((item) => ({ ...item, paisSlug: slug })) : []))
          .catch(() => [])
      ),
      ...API_SLUGS.map((slug) =>
        fetch(`http://localhost:3000/api/testimonios/public/${slug}`)
          .then((res) => res.json())
          .then((data) => (Array.isArray(data) ? data.map((item) => ({ ...item, paisSlug: slug })) : []))
          .catch(() => [])
      ),
    ]).then((results) => {
      const todasNoticias = results.slice(0, n).flat();
      const todosTestimonios = results.slice(n).flat();

      todasNoticias.sort(
        (a, b) =>
          new Date(b.fecha_publicacion || b.created_at) -
          new Date(a.fecha_publicacion || a.created_at)
      );

      setNoticias(todasNoticias.slice(0, 6));
      setTestimonios(todosTestimonios.slice(0, 4));
      setLoading(false);
    });
  }, []);

  if (loading)
    return (
      <PublicLayout>
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </PublicLayout>
    );

  return (
    <PublicLayout>

      {/* ===== HERO ===== */}
      <section className="relative bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white pb-32">
        <div className="absolute inset-0 bg-black/20"></div>

        <div className="relative max-w-7xl mx-auto px-4 py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full mb-6 text-sm">
              <FiGlobe size={16} /> Latinoamérica Unida
            </div>

            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Latinoamérica Comparte
            </h1>

            <p className="text-lg opacity-90 mb-10">
              Noticias, historias y comunidad de Colombia, Ecuador, Chile y Argentina en un solo lugar.
            </p>

            <div className="flex gap-4 flex-wrap">
              <a
                href="#noticias"
                className="px-8 py-3 bg-white text-purple-700 rounded-xl font-semibold hover:scale-105 transition"
              >
                Ver Noticias
              </a>
              <a
                href="#paises"
                className="px-8 py-3 border border-white/40 rounded-xl hover:bg-white hover:text-purple-700 transition"
              >
                Explorar Países
              </a>
            </div>
          </div>
        </div>

        {/* BLOQUE FLOTANTE */}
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

      {/* ===== SECCIÓN PAÍSES ===== */}
      <section id="paises" className="pt-32 pb-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">

          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Elige tu País</h2>
            <p className="text-gray-500">Explora noticias y testimonios específicos de cada nación</p>
          </div>

          {/* 4 países: 2 columnas en móvil, 4 en escritorio */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {PAISES.map((pais) => (
              <Link
                key={pais.slug}
                to={`/${pais.slug}`}
                className="group block bg-white rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden"
              >
                <div className="relative h-40">
                  <img
                    src={pais.imagen}
                    alt={pais.nombre}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40"></div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <FiMapPin className="text-purple-500" size={14} />
                    <span className="text-sm text-gray-400">{pais.capital}</span>
                  </div>

                  <h3 className="text-lg font-bold mb-1">{pais.nombre}</h3>
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{pais.descripcion}</p>

                  <span className="inline-flex items-center gap-2 text-purple-600 font-semibold text-sm group-hover:gap-3 transition-all">
                    Ir a {pais.nombre} <FiArrowRight />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== NOTICIAS DE TODOS LOS PAÍSES ===== */}
      <section id="noticias" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">

          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-bold">Últimas Noticias</h2>
            <span className="text-sm text-gray-400">De los {API_SLUGS.length} países</span>
          </div>

          {noticias.length === 0 ? (
            <p className="text-gray-400 text-center py-12">No hay noticias disponibles aún.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {noticias.map((n) => (
                <div
                  key={`${n.paisSlug}-${n.id}`}
                  className="bg-white border border-gray-100 rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-1 transition"
                >
                  <img
                    src={n.imagen_principal_url || "https://placehold.co/400x240"}
                    className="w-full h-48 object-cover rounded-t-2xl"
                    alt={n.titulo}
                  />

                  <div className="p-5">
                    <div className="text-sm text-gray-500 mb-2 flex items-center gap-1">
                      <FiCalendar size={13} />
                      {new Date(n.fecha_publicacion || n.created_at).toLocaleDateString()}
                      <span className="ml-auto text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full capitalize">
                        {n.paisSlug}
                      </span>
                    </div>

                    <h3 className="font-bold text-lg mb-2 line-clamp-2">{n.titulo}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{n.resumen}</p>

                    <Link to={`/${n.paisSlug}/noticias/${n.slug}`} className="text-purple-600 font-medium">
                      Leer más →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== TESTIMONIOS DE TODOS LOS PAÍSES ===== */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 text-center">

          <h2 className="text-3xl font-bold mb-3">Testimonios</h2>
          <p className="text-gray-400 mb-10">Voces de nuestra comunidad latinoamericana</p>

          {testimonios.length === 0 ? (
            <p className="text-gray-400 py-12">No hay testimonios disponibles aún.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonios.map((t) => (
                <div
                  key={`${t.paisSlug}-${t.id}`}
                  className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition relative"
                >
                  <FaQuoteLeft className="text-purple-100 absolute top-4 right-4" size={36} />

                  <div className="mb-4 flex justify-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white overflow-hidden">
                      {t.foto_url ? (
                        <img src={t.foto_url} className="w-full h-full object-cover" alt={t.nombre} />
                      ) : (
                        <FiUser />
                      )}
                    </div>
                  </div>

                  <p className="text-gray-600 italic mb-3 text-sm line-clamp-4">"{t.contenido}"</p>
                  <h4 className="font-bold text-sm">{t.nombre}</h4>
                  <span className="text-xs text-purple-500 capitalize">{t.paisSlug}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== CONTACTO CTA CON SECCIONES DE PAÍSES ===== */}
      <section className="py-20 bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4">

          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">¿Con qué país quieres conectar?</h2>
            <p className="opacity-90">Selecciona el país y contáctanos directamente</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {PAISES.map((pais) => (
              <Link
                key={pais.slug}
                to={`/${pais.slug}/contacto`}
                className="group bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-6 text-center hover:bg-white/20 hover:-translate-y-1 transition-all duration-300"
              >
                <h3 className="text-xl font-bold mb-2">{pais.nombre}</h3>
                <p className="text-white/70 text-sm mb-4">{pais.capital}</p>
                <span className="inline-flex items-center gap-2 bg-white text-purple-700 px-5 py-2 rounded-xl font-semibold text-sm group-hover:gap-3 transition-all">
                  Contactar <FiArrowRight />
                </span>
              </Link>
            ))}
          </div>

          {/* Formulario general */}
          <ContactoCTA />
        </div>
      </section>

    </PublicLayout>
  );
}
