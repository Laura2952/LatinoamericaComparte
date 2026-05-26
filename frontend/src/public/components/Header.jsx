import { useState, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import { AuthContext } from "../../context/AuthContext";

// 🎨 Mapeo de logos por slug de país
// Coloca los archivos JPEG en /public/logos/ y se cargarán automáticamente
const LOGOS = {
  latinoamerica: "/logos/latinoamerica.jpeg",
  colombia: "/logos/colombia.jpeg",
  ecuador: "/logos/ecuador.jpeg",
  chile: "/logos/chile.jpeg",
  argentina: "/logos/argentina.jpeg",
};

// Nombres "amigables" que se muestran al lado del logo
const NOMBRES_PAIS = {
  latinoamerica: "Latinoamérica Comparte",
  colombia: "Colombia Comparte",
  ecuador: "Ecuador Comparte",
  chile: "Chile Comparte",
  argentina: "Argentina Comparte",
};

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { paisSlug } = useParams();
  const { user, logout } = useContext(AuthContext);

  const isLatinoamerica = !paisSlug;
  const slugActual = paisSlug || "latinoamerica";

  // Logo y nombre dinámicos
  const logoSrc = LOGOS[slugActual] || LOGOS.latinoamerica;
  const nombreSitio = NOMBRES_PAIS[slugActual] || NOMBRES_PAIS.latinoamerica;

  const navItems = isLatinoamerica
    ? [
      { name: "Inicio", path: "/" },
      { name: "Colombia", path: "/colombia" },
      { name: "Ecuador", path: "/ecuador" },
      { name: "Chile", path: "/chile" },
      { name: "Argentina", path: "/argentina" },
    ]
    : [
      { name: "Inicio", path: `/${paisSlug}` },
      { name: "Noticias", path: `/${paisSlug}/noticias` },
      { name: "Testimonios", path: `/${paisSlug}/testimonios` },
      { name: "Contacto", path: `/${paisSlug}/contacto` },
    ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur bg-white/85 border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-3">
          <img
            src={logoSrc}
            alt={nombreSitio}
            className="w-10 h-10 object-contain rounded-lg"
            onError={(e) => {
              // Fallback si el logo del país no existe → usa el de latinoamerica
              e.currentTarget.src = LOGOS.latinoamerica;
            }}
          />
          <span className="font-bold text-gray-800 text-sm md:text-base hidden sm:inline">
            {nombreSitio}
          </span>
        </Link>

        {/* NAV DESKTOP */}
        <nav className="hidden md:flex gap-6">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="text-gray-600 hover:text-purple-600 transition font-medium"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* AUTH */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-gray-600">{user.nombre || "Usuario"}</span>
              <Link to="/admin" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                Dashboard
              </Link>
              <button onClick={logout} className="text-red-500 text-sm hover:underline">
                Salir
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:scale-105 transition"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* MOBILE TOGGLE */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-600">
          {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden p-4 border-t bg-white">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="block py-2 text-gray-700 hover:text-purple-600 transition"
              onClick={() => setIsOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          {!user && (
            <Link
              to="/login"
              className="block mt-4 text-purple-600 font-medium"
              onClick={() => setIsOpen(false)}
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      )}
    </header>
  );
}