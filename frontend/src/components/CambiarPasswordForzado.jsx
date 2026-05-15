import { useState } from "react";
import api from "../api/api";
import { FiLock, FiEye, FiEyeOff, FiCheck, FiAlertTriangle, FiShield } from "react-icons/fi";
import toast from "react-hot-toast";

/**
 * Modal de cambio de contraseña forzado.
 * Se muestra cuando el usuario inicia sesión con una contraseña recuperada
 * (password_temporal === true en la BD).
 *
 * Props:
 *  - usuarioId: id del usuario que debe cambiar la contraseña
 *  - passwordTemporal: contraseña recuperada que el usuario acaba de usar
 *  - onExito: callback que se llama al terminar exitosamente (recibe el token original)
 *  - token: token JWT que se entrega al callback tras el cambio exitoso
 */
export default function CambiarPasswordForzado({ usuarioId, passwordTemporal, token, onExito }) {
    const [form, setForm] = useState({
        actual: passwordTemporal || "",
        nueva: "",
        confirmar: "",
    });

    const [mostrar, setMostrar] = useState({
        actual: false,
        nueva: false,
        confirmar: false,
    });

    const [loading, setLoading] = useState(false);

    // Validaciones básicas en tiempo real
    const validaciones = {
        longitud: form.nueva.length >= 6,
        diferente: form.nueva !== form.actual && form.nueva.length > 0,
        coincide: form.nueva === form.confirmar && form.confirmar.length > 0,
    };

    const todasOk = Object.values(validaciones).every(Boolean);

    const toggle = (campo) =>
        setMostrar(m => ({ ...m, [campo]: !m[campo] }));

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!todasOk) {
            toast.error("Revisa que la nueva contraseña cumpla todas las condiciones");
            return;
        }

        setLoading(true);
        try {
            await api.post("/auth/cambiar-password-forzado", {
                usuario_id: usuarioId,
                password_actual: form.actual,
                password_nueva: form.nueva,
            });

            toast.success("Contraseña actualizada correctamente ✅");
            onExito(token);

        } catch (err) {
            const mensaje = err.response?.data?.msg || "Error al cambiar la contraseña";
            toast.error(mensaje);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[95vh] overflow-y-auto">

                {/* Cabecera */}
                <div className="bg-gradient-to-r from-purple-700 to-pink-600 text-white px-6 py-5 rounded-t-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <FiShield size={20} />
                        </div>
                        <h2 className="font-bold text-lg">Cambio de contraseña requerido</h2>
                    </div>
                    <p className="text-sm text-white/90">
                        Por seguridad, debes establecer una contraseña personal antes de continuar.
                    </p>
                </div>

                {/* Aviso */}
                <div className="bg-amber-50 border-l-4 border-amber-400 px-4 py-3 mx-6 mt-6 rounded-r-lg flex items-start gap-2">
                    <FiAlertTriangle className="text-amber-600 mt-0.5 shrink-0" size={16} />
                    <p className="text-xs text-amber-800">
                        Estás usando una contraseña temporal recuperada por correo. Cámbiala ahora para acceder al sistema.
                    </p>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="px-6 pt-4 pb-6 space-y-4">

                    {/* Contraseña actual (recuperada) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Contraseña recuperada
                        </label>
                        <div className="relative">
                            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type={mostrar.actual ? "text" : "password"}
                                value={form.actual}
                                onChange={(e) => setForm({ ...form, actual: e.target.value })}
                                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                                placeholder="La que recibiste por correo"
                                disabled={loading}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => toggle("actual")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600"
                                disabled={loading}
                            >
                                {mostrar.actual ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Nueva contraseña */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nueva contraseña
                        </label>
                        <div className="relative">
                            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type={mostrar.nueva ? "text" : "password"}
                                value={form.nueva}
                                onChange={(e) => setForm({ ...form, nueva: e.target.value })}
                                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                                placeholder="Elige una contraseña personal"
                                disabled={loading}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => toggle("nueva")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600"
                                disabled={loading}
                            >
                                {mostrar.nueva ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Confirmar contraseña */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Confirmar nueva contraseña
                        </label>
                        <div className="relative">
                            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type={mostrar.confirmar ? "text" : "password"}
                                value={form.confirmar}
                                onChange={(e) => setForm({ ...form, confirmar: e.target.value })}
                                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm"
                                placeholder="Repite la nueva contraseña"
                                disabled={loading}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => toggle("confirmar")}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600"
                                disabled={loading}
                            >
                                {mostrar.confirmar ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Validaciones en vivo */}
                    {form.nueva.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-3 space-y-1.5">
                            <Regla ok={validaciones.longitud} texto="Mínimo 6 caracteres" />
                            <Regla ok={validaciones.diferente} texto="Diferente a la contraseña temporal" />
                            <Regla ok={validaciones.coincide} texto="Las contraseñas coinciden" />
                        </div>
                    )}

                    {/* Botón */}
                    <button
                        type="submit"
                        disabled={loading || !todasOk}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:scale-[1.02] transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {loading ? "Actualizando..." : "Confirmar cambio"}
                    </button>

                    <p className="text-xs text-gray-400 text-center">
                        No podrás acceder al sistema hasta que cambies tu contraseña
                    </p>
                </form>
            </div>
        </div>
    );
}

// Componente auxiliar para cada regla de validación
function Regla({ ok, texto }) {
    return (
        <div className={`flex items-center gap-2 text-xs ${ok ? "text-green-700" : "text-gray-500"}`}>
            <div
                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${ok ? "bg-green-500" : "bg-gray-300"
                    }`}
            >
                {ok && <FiCheck className="text-white" size={10} />}
            </div>
            <span>{texto}</span>
        </div>
    );
}