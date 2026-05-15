import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { FiArrowLeft } from "react-icons/fi";
import emailjs from "@emailjs/browser";

// Mismas claves que usa Login.jsx
const STORAGE_KEY = "login_intentos_fallidos";
const BLOQUEO_KEY = "login_bloqueado";

export default function RecuperarPassword() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const [modal, setModal] = useState({
    visible: false,
    mensaje: "",
    exito: false, // 👈 marca si fue exitoso para redirigir al login
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim()) {
      setModal({
        visible: true,
        mensaje: "Ingresa tu usuario",
        exito: false,
      });
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/recuperar", { username });

      if (!res.data.existe) {
        setModal({
          visible: true,
          mensaje: "No existe este usuario ❌",
          exito: false,
        });
        return;
      }

      const { email, nuevaPassword } = res.data;

      // 🔥 ENVÍO CON EMAILJS
      await emailjs.send(
        "service_nkrrhow",
        "template_c1pmynk",
        {
          to_email: email,
          password: nuevaPassword,
        },
        "dlkwL6W8o3DH-n0fA"
      );

      // ✅ Desbloquear intentos en sessionStorage para que pueda intentar
      // entrar con la nueva contraseña sin estar bloqueado
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(BLOQUEO_KEY);

      setModal({
        visible: true,
        mensaje: "Correo enviado correctamente 📩 Revisa tu bandeja y vuelve al login para entrar con tu nueva contraseña.",
        exito: true,
      });

    } catch (error) {
      console.log("ERROR COMPLETO:", error);

      setModal({
        visible: true,
        mensaje: "Error al enviar ❌",
        exito: false,
      });
    } finally {
      setLoading(false);
    }
  };

  // Al cerrar el modal, si fue exitoso, lleva al login
  const cerrarModal = () => {
    const fueExito = modal.exito;
    setModal({ visible: false, mensaje: "", exito: false });
    if (fueExito) {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex w-1/2 bg-gradient-to-br from-purple-700 to-pink-600 text-white flex-col justify-center px-16">
        <h1 className="text-4xl font-bold mb-4">
          Recupera tu acceso 🔐
        </h1>
        <p className="opacity-90 text-lg">
          Te enviaremos un enlace para restablecer tu contraseña
        </p>
      </div>

      <div className="flex w-full md:w-1/2 justify-center items-center bg-gray-50 px-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl relative"
        >
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="absolute top-4 left-4 text-gray-400 hover:text-purple-600"
          >
            <FiArrowLeft size={20} />
          </button>

          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Recuperar contraseña
          </h2>

          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full mb-4 p-3 border rounded-xl"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold disabled:opacity-60"
          >
            {loading ? "Enviando..." : "Enviar"}
          </button>
        </form>
      </div>

      {modal.visible && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96 max-w-[90vw] relative text-center">
            <button
              onClick={cerrarModal}
              className="absolute top-2 right-3 text-gray-400 hover:text-red-500"
            >
              ✖
            </button>

            <p className="text-lg font-semibold mb-4">
              {modal.mensaje}
            </p>

            <button
              onClick={cerrarModal}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              {modal.exito ? "Ir al login" : "Aceptar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}