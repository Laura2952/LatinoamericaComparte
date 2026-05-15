import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import SmartImage from "../../components/SmartImage";
import { FiArrowLeft, FiCheckCircle, FiMail, FiPhone, FiMapPin, FiSend } from "react-icons/fi";

export default function ContactoPage() {
  const { paisSlug = "colombia" } = useParams();

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    finalidad: "Servicio",
    mensaje: ""
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const paises = {
    colombia: { id: 1, nombre: "Colombia", direccion: "Bogotá, Colombia" },
    chile: { id: 2, nombre: "Chile", direccion: "Santiago, Chile" },
    ecuador: { id: 3, nombre: "Ecuador", direccion: "Quito, Ecuador" }
  };

  const finalidades = [
    "Servicio",
    "Programa EDIFICA",
    "Shows y conferencias",
    "Información general"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const pais = paises[paisSlug] || paises.colombia;
    const dataToSend = { ...formData, pais_id: pais.id };

    try {
      const response = await fetch("http://localhost:3000/api/solicitudes/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend)
      });

      if (response.ok) {
        setSuccess(true);
        setFormData({ nombre: "", correo: "", telefono: "", finalidad: "Servicio", mensaje: "" });
      } else {
        const data = await response.json();
        setError(data.msg || "Error al enviar");
      }
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  const paisNombre = paises[paisSlug]?.nombre || "Colombia";
  const paisDireccion = paises[paisSlug]?.direccion || "Bogotá, Colombia";

  if (success) {
    return (
      <PublicLayout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <div className="bg-green-100 w-20 h-20 flex items-center justify-center rounded-full mx-auto mb-6">
            <FiCheckCircle className="text-green-500" size={40} />
          </div>

          <h1 className="text-3xl font-bold mb-4">Mensaje enviado</h1>

          <p className="text-gray-600 mb-8">
            Nos pondremos en contacto contigo pronto.
          </p>

          <Link to={`/${paisSlug}`} className="text-purple-600 font-medium">
            Volver al inicio →
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>

      {/* 🔥 HERO */}
      <section className="bg-gradient-to-r from-purple-700 to-pink-600 text-white py-20">
        <div className="max-w-6xl mx-auto px-4">
          <Link to={`/${paisSlug}`} className="text-white/80 hover:text-white flex items-center gap-2 mb-6">
            <FiArrowLeft /> Volver
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold">
            Contáctanos
          </h1>

          <p className="mt-3 opacity-90">
            Estamos aquí para ayudarte
          </p>
        </div>
      </section>

      {/* 🔥 CONTENIDO */}
      <div className="max-w-6xl mx-auto px-4 py-20 grid lg:grid-cols-3 gap-10">

        {/* INFO */}
        <div className="space-y-6">

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="font-bold text-lg mb-4">Información</h3>

            <div className="space-y-4 text-gray-600">

              <div className="flex gap-3 items-start">
                <FiMapPin className="text-purple-500 mt-1" />
                <div>
                  <p className="font-medium text-gray-900">Dirección</p>
                  <p>{paisDireccion}</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <FiMail className="text-purple-500 mt-1" />
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <p>info@comparte.com</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <FiPhone className="text-purple-500 mt-1" />
                <div>
                  <p className="font-medium text-gray-900">Teléfono</p>
                  <p>+57 123 456 789</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* FORM */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-md p-8">

            <h3 className="text-xl font-bold mb-6">
              Envíanos un mensaje
            </h3>

            {error && (
              <div className="mb-4 text-red-600 bg-red-50 p-3 rounded">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid md:grid-cols-2 gap-5">
                <input
                  type="text"
                  placeholder="Nombre"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="input"
                />

                <input
                  type="email"
                  placeholder="Correo"
                  required
                  value={formData.correo}
                  onChange={(e) => setFormData({...formData, correo: e.target.value})}
                  className="input"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <input
                  type="tel"
                  placeholder="Teléfono"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  className="input"
                />

                <select
                  value={formData.finalidad}
                  onChange={(e) => setFormData({...formData, finalidad: e.target.value})}
                  className="input"
                >
                  {finalidades.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>

              <textarea
                rows="5"
                placeholder="Mensaje"
                value={formData.mensaje}
                onChange={(e) => setFormData({...formData, mensaje: e.target.value})}
                className="input"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:scale-[1.02] transition flex items-center justify-center gap-2"
              >
                {loading ? "Enviando..." : <><FiSend /> Enviar</>}
              </button>

            </form>

          </div>
        </div>

      </div>
    </PublicLayout>
  );
}