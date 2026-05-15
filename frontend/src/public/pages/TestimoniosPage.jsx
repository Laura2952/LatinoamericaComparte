import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import { FiStar, FiArrowLeft, FiInstagram, FiFacebook, FiUser, FiX, FiBriefcase, FiGlobe } from "react-icons/fi";
import { FaQuoteLeft } from "react-icons/fa";

export default function TestimoniosPage() {
  const { paisSlug = "colombia" } = useParams();
  const [testimonios, setTestimonios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testimonioSeleccionado, setTestimonioSeleccionado] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3000/api/testimonios/public/${paisSlug}`)
      .then(res => res.json())
      .then(data => {
        setTestimonios(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [paisSlug]);

  const paisNombre = {
    colombia: "Colombia",
    chile: "Chile",
    ecuador: "Ecuador"
  }[paisSlug] || "Colombia";

  // Cerrar modal con Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setTestimonioSeleccionado(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin h-12 w-12 border-b-2 border-purple-600 rounded-full"></div>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>

      {/* HERO */}
      <section className="bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white py-24 text-center">
        <div className="max-w-4xl mx-auto px-4">

          <Link
            to={`/${paisSlug}`}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6"
          >
            <FiArrowLeft /> Volver
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Historias de Éxito
          </h1>

          <p className="opacity-90 text-lg">
            Lo que nuestra comunidad dice en {paisNombre}
          </p>

        </div>
      </section>

      {/* GRID DE TESTIMONIOS */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4">

          {testimonios.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No hay testimonios</p>
            </div>
          ) : (

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

              {testimonios.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 p-6 relative hover:-translate-y-1 cursor-pointer"
                  onClick={() => setTestimonioSeleccionado(t)}
                >
                  {/* ICONO */}
                  <FaQuoteLeft className="text-purple-100 absolute top-6 right-6" size={50} />

                  {/* TEXTO — truncado en la tarjeta */}
                  <p className="text-gray-700 italic leading-relaxed mb-6 line-clamp-4">
                    "{t.contenido}"
                  </p>

                  {/* USER */}
                  <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white overflow-hidden shrink-0">
                        {t.foto_url ? (
                          <img src={t.foto_url} className="w-full h-full object-cover" alt={t.nombre} />
                        ) : (
                          <FiUser />
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold">{t.nombre}</h4>
                        <p className="text-sm text-gray-500">
                          {t.cargo || "Cliente"} {t.empresa && `· ${t.empresa}`}
                        </p>
                      </div>
                    </div>

                    {/* STARS */}
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <FiStar key={i} className="text-yellow-400 fill-yellow-400" size={14} />
                      ))}
                    </div>

                  </div>

                  {/* SOCIAL */}
                  {(t.instagram_url || t.facebook_url) && (
                    <div className="flex gap-3 mt-6 pt-4 border-t">
                      {t.instagram_url && (
                        <a
                          href={t.instagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pink-500 hover:text-pink-600"
                          onClick={e => e.stopPropagation()}
                        >
                          <FiInstagram />
                        </a>
                      )}
                      {t.facebook_url && (
                        <a
                          href={t.facebook_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                          onClick={e => e.stopPropagation()}
                        >
                          <FiFacebook />
                        </a>
                      )}
                    </div>
                  )}

                  {/* Indicador de "ver más" */}
                  <div className="mt-4 pt-3 border-t border-dashed border-purple-100 text-purple-600 text-sm font-medium text-right">
                    Ver historia completa →
                  </div>

                </div>
              ))}

            </div>

          )}

        </div>
      </section>

      {/* MODAL DE DETALLE */}
      {testimonioSeleccionado && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setTestimonioSeleccionado(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >

            {/* Cabecera del modal */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-t-2xl p-8 text-white relative">
              <button
                onClick={() => setTestimonioSeleccionado(null)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 rounded-full p-1.5 transition"
              >
                <FiX size={20} />
              </button>

              <FaQuoteLeft size={36} className="text-white/30 mb-4" />

              <p className="text-lg italic leading-relaxed">
                "{testimonioSeleccionado.contenido}"
              </p>
            </div>

            {/* Cuerpo del modal */}
            <div className="p-8">

              {/* Perfil */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white overflow-hidden shrink-0">
                  {testimonioSeleccionado.foto_url ? (
                    <img
                      src={testimonioSeleccionado.foto_url}
                      className="w-full h-full object-cover"
                      alt={testimonioSeleccionado.nombre}
                    />
                  ) : (
                    <FiUser size={24} />
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-gray-900">{testimonioSeleccionado.nombre}</h3>
                  {testimonioSeleccionado.cargo && (
                    <p className="text-gray-600 flex items-center gap-1 mt-0.5">
                      <FiBriefcase size={13} />
                      {testimonioSeleccionado.cargo}
                    </p>
                  )}
                  {testimonioSeleccionado.empresa && (
                    <p className="text-purple-600 font-medium">{testimonioSeleccionado.empresa}</p>
                  )}
                </div>

                {/* Estrellas */}
                <div className="ml-auto flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="text-yellow-400 fill-yellow-400" size={18} />
                  ))}
                </div>
              </div>

              {/* Redes sociales */}
              {(testimonioSeleccionado.instagram_url || testimonioSeleccionado.facebook_url) && (
                <div className="flex gap-4 pt-4 border-t">
                  <p className="text-sm text-gray-500 flex items-center gap-1 mr-2">
                    <FiGlobe size={13} /> Redes:
                  </p>
                  {testimonioSeleccionado.instagram_url && (
                    <a
                      href={testimonioSeleccionado.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-pink-500 hover:text-pink-600 font-medium text-sm"
                    >
                      <FiInstagram /> Instagram
                    </a>
                  )}
                  {testimonioSeleccionado.facebook_url && (
                    <a
                      href={testimonioSeleccionado.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      <FiFacebook /> Facebook
                    </a>
                  )}
                </div>
              )}

              {/* Botón cerrar */}
              <div className="mt-6 text-center">
                <button
                  onClick={() => setTestimonioSeleccionado(null)}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium"
                >
                  Cerrar
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* CTA FINAL */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">
          ¿Quieres ser el próximo testimonio?
        </h2>

        <p className="mb-8">
          Únete a nuestra comunidad y comparte tu historia
        </p>

        <Link
          to={`/${paisSlug}/contacto`}
          className="bg-white text-purple-700 px-8 py-3 rounded-xl font-semibold hover:scale-105 transition"
        >
          Contactar
        </Link>
      </section>

    </PublicLayout>
  );
}
