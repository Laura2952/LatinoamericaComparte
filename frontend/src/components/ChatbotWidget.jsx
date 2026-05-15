import { useState, useRef, useEffect } from "react";
import {
  FiMessageCircle, FiX, FiSend, FiRefreshCw,
  FiChevronDown, FiZap
} from "react-icons/fi";

const API_URL = "http://localhost:3000/api/chatbot/mensaje";

const SALUDO_INICIAL = {
  id: 0,
  tipo: "bot",
  texto:
    "¡Hola! 👋 Soy **Camila**, el asistente virtual de Colombia Comparte.\n\nPuedo ayudarte con:\n• 💡 Programa EDIFICA (emprendimiento)\n• 🎤 TOP SPEAKERS (conferencistas)\n• 🌟 NODUS (liderazgo)\n• 📞 Contacto e información general\n\n¿En qué te puedo ayudar?"
};

const PREGUNTAS_RAPIDAS = [
  "¿Qué es EDIFICA?",
  "¿Qué son los Top Speakers?",
  "¿Qué es NODUS?",
  "¿Cómo los contacto?"
];

// Genera una sesión única por carga de página
const SESSION_ID = `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;

function formatearTexto(texto) {
  // Convierte **negrita** y saltos de línea a JSX
  const lineas = texto.split("\n");
  return lineas.map((linea, i) => {
    const partes = linea.split(/\*\*(.+?)\*\*/g);
    const contenido = partes.map((parte, j) =>
      j % 2 === 1 ? <strong key={j}>{parte}</strong> : parte
    );
    return (
      <span key={i}>
        {contenido}
        {i < lineas.length - 1 && <br />}
      </span>
    );
  });
}

export default function ChatbotWidget() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([SALUDO_INICIAL]);
  const [input, setInput] = useState("");
  const [cargando, setCargando] = useState(false);
  const [pulsando, setPulsando] = useState(false);
  const finRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll al último mensaje
  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, cargando]);

  // Foco en input al abrir
  useEffect(() => {
    if (abierto) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [abierto]);

  const enviarMensaje = async (texto = input) => {
    const textoFinal = texto.trim();
    if (!textoFinal || cargando) return;

    const idUsuario = Date.now();
    setMensajes(prev => [
      ...prev,
      { id: idUsuario, tipo: "usuario", texto: textoFinal }
    ]);
    setInput("");
    setCargando(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: textoFinal, sessionId: SESSION_ID })
      });

      if (!res.ok) throw new Error("Error de red");

      const data = await res.json();
      setMensajes(prev => [
        ...prev,
        { id: Date.now(), tipo: "bot", texto: data.respuesta, intent: data.intent }
      ]);
    } catch {
      setMensajes(prev => [
        ...prev,
        {
          id: Date.now(),
          tipo: "bot",
          texto: "Lo siento, tuve un problema al conectarme. Por favor intenta de nuevo 🙏",
          esError: true
        }
      ]);
    } finally {
      setCargando(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const reiniciar = () => {
    setMensajes([SALUDO_INICIAL]);
    setInput("");
    setCargando(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensaje();
    }
  };

  const toggleBot = () => {
    setAbierto(v => !v);
    if (!abierto) setPulsando(false);
  };

  return (
    <>
      {/* ─── Botón flotante ────────────────────────────────────── */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

        {/* Burbuja de atención (cuando está cerrado) */}
        {!abierto && (
          <div className="bg-white text-gray-700 text-sm px-4 py-2 rounded-2xl shadow-lg border border-gray-100 max-w-[200px] animate-bounce-slow">
            ¿Tienes dudas? ¡Pregúntame! 💬
          </div>
        )}

        <button
          onClick={toggleBot}
          className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
            abierto
              ? "bg-gray-700 hover:bg-gray-800 rotate-0"
              : "bg-gradient-to-br from-purple-600 to-pink-600 hover:scale-110"
          }`}
          aria-label={abierto ? "Cerrar chatbot" : "Abrir chatbot"}
        >
          {abierto
            ? <FiChevronDown size={22} className="text-white" />
            : <FiMessageCircle size={24} className="text-white" />
          }
        </button>
      </div>

      {/* ─── Ventana del chat ──────────────────────────────────── */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col transition-all duration-300 origin-bottom-right ${
          abierto
            ? "scale-100 opacity-100 pointer-events-auto"
            : "scale-90 opacity-0 pointer-events-none"
        }`}
        style={{ height: "520px" }}
      >

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-700 to-pink-600 text-white rounded-t-2xl px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg select-none">
              C
            </div>
            <div>
              <p className="font-semibold text-sm leading-tight">Camila</p>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span className="text-xs text-white/80">Asistente de Colombia Comparte</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={reiniciar}
              className="p-1.5 hover:bg-white/20 rounded-lg transition"
              title="Nueva conversación"
            >
              <FiRefreshCw size={15} />
            </button>
            <button
              onClick={toggleBot}
              className="p-1.5 hover:bg-white/20 rounded-lg transition"
              title="Minimizar"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
          {mensajes.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.tipo === "usuario" ? "justify-end" : "justify-start"}`}
            >
              {msg.tipo === "bot" && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mr-2 mt-0.5">
                  C
                </div>
              )}
              <div
                className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.tipo === "usuario"
                    ? "bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-br-sm"
                    : msg.esError
                    ? "bg-red-50 text-red-700 border border-red-200 rounded-bl-sm"
                    : "bg-white text-gray-700 shadow-sm border border-gray-100 rounded-bl-sm"
                }`}
              >
                {formatearTexto(msg.texto)}
              </div>
            </div>
          ))}

          {/* Indicador de escritura */}
          {cargando && (
            <div className="flex justify-start items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                C
              </div>
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={finRef} />
        </div>

        {/* Preguntas rápidas */}
        {mensajes.length <= 1 && (
          <div className="px-4 py-2 border-t border-gray-100 bg-white shrink-0">
            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
              <FiZap size={11} /> Preguntas frecuentes
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PREGUNTAS_RAPIDAS.map((p) => (
                <button
                  key={p}
                  onClick={() => enviarMensaje(p)}
                  disabled={cargando}
                  className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-full hover:bg-purple-100 transition disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-3 py-3 border-t border-gray-100 bg-white rounded-b-2xl shrink-0">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu pregunta..."
              disabled={cargando}
              className="flex-1 px-3.5 py-2.5 text-sm bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-60 placeholder-gray-400"
            />
            <button
              onClick={() => enviarMensaje()}
              disabled={cargando || !input.trim()}
              className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-xl flex items-center justify-center hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100 shrink-0"
            >
              <FiSend size={16} />
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-300 mt-2">
            Powered by ML · Colombia Comparte
          </p>
        </div>

      </div>
    </>
  );
}
