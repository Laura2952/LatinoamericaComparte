import { useState } from "react";
import toast from "react-hot-toast";

export default function ContactoCTA() {
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    mensaje: ""
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nombre || !form.email) {
      toast.error("Completa los campos obligatorios");
      return;
    }

    try {
      setLoading(true);

      // 🔥 AQUÍ conectas con tu backend
      await fetch("http://localhost:3000/api/contacto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      toast.success("Te contactaremos pronto 🙌");

      setForm({
        nombre: "",
        email: "",
        mensaje: ""
      });

    } catch {
      toast.error("Error al enviar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-center">

      <div className="max-w-xl mx-auto px-4">

        <h2 className="text-3xl font-bold mb-4">
          ¿Te interesa formar parte?
        </h2>

        <p className="mb-8 opacity-90">
          Déjanos tus datos y nos pondremos en contacto contigo
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            placeholder="Tu nombre"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full px-4 py-3 rounded-xl text-gray-800 outline-none"
          />

          <input
            type="email"
            placeholder="Tu correo"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl text-gray-800 outline-none"
          />

          <textarea
            placeholder="Cuéntanos en qué estás interesado (opcional)"
            value={form.mensaje}
            onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
            className="w-full px-4 py-3 rounded-xl text-gray-800 outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:scale-105 transition"
          >
            {loading ? "Enviando..." : "Quiero que me contacten"}
          </button>

        </form>

      </div>
    </section>
  );
}