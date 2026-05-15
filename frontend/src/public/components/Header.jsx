import { useState, useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { FiMenu, FiX, FiGlobe } from "react-icons/fi";
import { AuthContext } from "../../context/AuthContext";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { paisSlug } = useParams();
  const { user, logout } = useContext(AuthContext);

  const isLatinoamerica = !paisSlug;
  const slugActual = paisSlug || "";

  const navItems = isLatinoamerica
    ? [
      { name: "Inicio", path: "/" },
      { name: "Colombia", path: "/colombia" },
      { name: "Ecuador", path: "/ecuador" },
      { name: "Chile", path: "/chile" },
      { name: "Argentina", path: "/argentina" },
    ]
    : [
      { name: "Inicio", path: `/${slugActual}` },
      { name: "Noticias", path: `/${slugActual}/noticias` },
      { name: "Testimonios", path: `/${slugActual}/testimonios` },
      { name: "Contacto", path: `/${slugActual}/contacto` },
    ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur bg-white/80 border-b">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold">
            {isLatinoamerica ? <FiGlobe size={18} /> : "C"}
          </div>
          <span className="font-bold text-gray-800">
            {isLatinoamerica ? "Latinoamérica Comparte" : "Comparte"}
          </span>
        </Link>

        {/* NAV DESKTOP */}
        <nav className="hidden md:flex gap-6">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="text-gray-600 hover:text-purple-600 transition"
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
              <Link to="/admin" className="px-4 py-2 bg-purple-600 text-white rounded-lg">
                Dashboard
              </Link>
              <button onClick={logout} className="text-red-500 text-sm">
                Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="px-4 py-2 bg-purple-600 text-white rounded-lg">
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* MOBILE TOGGLE */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden">
          {isOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isOpen && (
        <div className="md:hidden p-4 border-t">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="block py-2"
              onClick={() => setIsOpen(false)}
            >
              {item.name}
            </Link>
          ))}
          {!user && (
            <Link to="/login" className="block mt-4 text-purple-600">
              Iniciar sesión
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
