import { useState, useContext, useEffect } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { FiUser, FiLock, FiArrowLeft, FiEye, FiEyeOff, FiAlertTriangle } from "react-icons/fi";
import toast from "react-hot-toast";
import CambiarPasswordForzado from "../components/CambiarPasswordForzado";

const MAX_INTENTOS = 3;
const STORAGE_KEY = "login_intentos_fallidos";
const BLOQUEO_KEY = "login_bloqueado";

export default function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Estado del modal de cambio forzado
  const [cambioForzado, setCambioForzado] = useState(null);
  // { usuarioId, passwordTemporal, token } — null si no aplica

  const [intentosFallidos, setIntentosFallidos] = useState(() => {
    const guardado = sessionStorage.getItem(STORAGE_KEY);
    return guardado ? parseInt(guardado, 10) : 0;
  });

  const [bloqueado, setBloqueado] = useState(() => {
    return sessionStorage.getItem(BLOQUEO_KEY) === "true";
  });

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const intentosRestantes = MAX_INTENTOS - intentosFallidos;

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, String(intentosFallidos));
  }, [intentosFallidos]);

  useEffect(() => {
    sessionStorage.setItem(BLOQUEO_KEY, String(bloqueado));
  }, [bloqueado]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (bloqueado) {
      toast.error("Cuenta bloqueada. Usa '¿Olvidaste tu contraseña?' para recuperar el acceso.");
      return;
    }

    if (!form.username.trim() || !form.password.trim()) {
      toast.error("Completa todos los campos");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);

      // Login exitoso → resetear intentos y bloqueo
      setIntentosFallidos(0);
      setBloqueado(false);
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(BLOQUEO_KEY);

      // 🆕 Si la contraseña es temporal → mostrar modal de cambio forzado
      if (res.data.password_temporal) {
        setCambioForzado({
          usuarioId: res.data.usuario_id,
          passwordTemporal: form.password,
          token: res.data.token,
        });
        toast("Debes cambiar tu contraseña temporal antes de continuar", {
          icon: "🔒",
          duration: 4000,
        });
        return;
      }

      // Caso normal
      login(res.data.token);
      toast.success("Bienvenido 👋");
      navigate("/admin");

    } catch (err) {
      let mensaje = "Error al iniciar sesión";
      if (err.response?.status === 401) mensaje = "Contraseña incorrecta";
      if (err.response?.status === 404) mensaje = "Usuario no encontrado";
      if (err.response?.data?.msg) mensaje = err.response.data.msg;

      const nuevosIntentos = intentosFallidos + 1;
      console.log(`[LOGIN] Intento fallido ${nuevosIntentos}/${MAX_INTENTOS}`);

      if (nuevosIntentos >= MAX_INTENTOS) {
        setIntentosFallidos(nuevosIntentos);
        setBloqueado(true);
        toast.error(`🚫 Has agotado los ${MAX_INTENTOS} intentos. Cuenta bloqueada.`, {
          duration: 5000,
        });
      } else {
        setIntentosFallidos(nuevosIntentos);
        const restantes = MAX_INTENTOS - nuevosIntentos;
        toast.error(
          `${mensaje}. Te queda${restantes === 1 ? "" : "n"} ${restantes} intento${restantes === 1 ? "" : "s"}.`,
          { duration: 4000 }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Callback cuando el modal de cambio forzado termina exitosamente
  const handleCambioExitoso = (token) => {
    setCambioForzado(null);
    login(token);
    toast.success("Bienvenido 👋");
    navigate("/admin");
  };

  return (
    <>
      <div className="min-h-screen flex">

        {/* PANEL IZQUIERDO */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-br from-purple-700 to-pink-600 text-white flex-col justify-center px-16">
          <h1 className="text-4xl font-bold mb-4">
            Bienvenido de nuevo 👋
          </h1>
          <p className="opacity-90 text-lg">
            Accede al panel administrativo de Comparte
          </p>
        </div>

        {/* FORM */}
        <div className="flex w-full md:w-1/2 justify-center items-center bg-gray-50 px-6">

          <form
            onSubmit={handleSubmit}
            className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl relative animate-fade-in"
          >

            {/* VOLVER */}
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="absolute top-4 left-4 text-gray-400 hover:text-purple-600 transition"
            >
              <FiArrowLeft size={20} />
            </button>

            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
              Iniciar sesión
            </h2>

            {/* ALERTA DE INTENTOS */}
            {intentosFallidos > 0 && !bloqueado && (
              <div className="mb-4 flex items-center gap-2 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-xl px-4 py-3 text-sm">
                <FiAlertTriangle className="shrink-0" />
                <span>
                  Intento <strong>{intentosFallidos}</strong> de <strong>{MAX_INTENTOS}</strong>. Te queda{intentosRestantes === 1 ? "" : "n"}{" "}
                  <strong>{intentosRestantes}</strong> intento{intentosRestantes === 1 ? "" : "s"}.
                </span>
              </div>
            )}

            {/* BLOQUEO TOTAL */}
            {bloqueado && (
              <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-300 text-red-800 rounded-xl px-4 py-3 text-sm">
                <FiAlertTriangle className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">🚫 Acceso bloqueado</p>
                  <p>Has superado el límite de {MAX_INTENTOS} intentos fallidos.</p>
                  <Link to="/recuperar" className="underline font-medium mt-1 inline-block">
                    Recupera tu contraseña aquí →
                  </Link>
                </div>
              </div>
            )}

            {/* USER */}
            <div className="mb-4 relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Usuario"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                disabled={loading || bloqueado}
              />
            </div>

            {/* PASSWORD */}
            <div className="mb-2 relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                disabled={loading || bloqueado}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600"
                disabled={bloqueado}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {/* LINKS */}
            <div className="flex justify-between mb-6 text-sm">
              <Link to="/recuperar" className="text-purple-600 hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
              <Link to="/" className="text-purple-600 hover:underline">
                Volver al inicio
              </Link>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading || bloqueado}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:scale-[1.02] transition flex justify-center items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              {bloqueado ? "🚫 Acceso bloqueado" : loading ? "Ingresando..." : "Entrar"}
            </button>

            <p className="text-sm text-gray-500 text-center mt-6">
              Panel exclusivo para administradores
            </p>

          </form>
        </div>
      </div>

      {/* 🔐 Modal de cambio forzado de contraseña */}
      {cambioForzado && (
        <CambiarPasswordForzado
          usuarioId={cambioForzado.usuarioId}
          passwordTemporal={cambioForzado.passwordTemporal}
          token={cambioForzado.token}
          onExito={handleCambioExitoso}
        />
      )}
    </>
  );
}