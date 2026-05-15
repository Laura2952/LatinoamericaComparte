import { Link, useParams } from "react-router-dom";
import { FiInstagram, FiFacebook, FiMail, FiPhone } from "react-icons/fi";

export default function Footer() {
  const { paisSlug } = useParams();
  const currentYear = new Date().getFullYear();

  // Si no hay paisSlug, estamos en la home de Latinoamérica
  const isLatinoamerica = !paisSlug;
  const slug = paisSlug || "";

  const navLinks = isLatinoamerica
    ? [
        { label: "Colombia 🇨🇴", to: "/colombia" },
        { label: "Ecuador 🇪🇨", to: "/ecuador" },
        { label: "Chile 🇨🇱", to: "/chile" },
      ]
    : [
        { label: "Inicio", to: `/${slug}` },
        { label: "Noticias", to: `/${slug}/noticias` },
        { label: "Testimonios", to: `/${slug}/testimonios` },
        { label: "Contacto", to: `/${slug}/contacto` },
      ];

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* BRAND */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <span className="font-bold">C</span>
              </div>
              <h2 className="text-lg font-bold">
                {isLatinoamerica ? "Latinoamérica Comparte" : "Comparte"}
              </h2>
            </div>

            <p className="text-gray-400 text-sm leading-relaxed">
              Plataforma digital enfocada en compartir historias, noticias y conectar comunidades en Latinoamérica.
            </p>

            <div className="flex gap-3 mt-6">
              <a href="#" className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <FiInstagram />
              </a>
              <a href="#" className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <FiFacebook />
              </a>
            </div>
          </div>

          {/* NAVEGACIÓN */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              {isLatinoamerica ? "Países" : "Navegación"}
            </h3>
            <ul className="space-y-3 text-sm">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-400 hover:text-white transition">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* LEGAL */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Legal</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  Términos y condiciones
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  Política de privacidad
                </a>
              </li>
            </ul>
          </div>

          {/* CONTACTO */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Contacto</h3>
            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <FiMail />
                info@comparte.com
              </div>
              <div className="flex items-center gap-2">
                <FiPhone />
                +57 123 456 789
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Lunes a Viernes: 9:00 AM - 6:00 PM
              </p>
            </div>
          </div>

        </div>

        <div className="border-t border-white/10 mt-12 pt-6 text-center text-sm text-gray-500">
          © {currentYear} Latinoamérica Comparte. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
