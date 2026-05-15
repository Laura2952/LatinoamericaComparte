import { NavLink } from "react-router-dom";
import { 
  FiHome, FiMail, FiFileText, FiMessageSquare, FiLogOut,
  FiUsers, FiGlobe, FiActivity
} from "react-icons/fi";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useContext(AuthContext);

  const navItems = [
    { path: "/admin", name: "Dashboard", icon: FiHome, roles: [1, 2, 3] },
    { path: "/admin/solicitudes", name: "Solicitudes", icon: FiMail, roles: [1, 2] },
    { path: "/admin/noticias", name: "Noticias", icon: FiFileText, roles: [1, 2, 3] },
    { path: "/admin/testimonios", name: "Testimonios", icon: FiMessageSquare, roles: [1, 2, 3] },
  ];

  const adminItems = [
    { path: "/admin/usuarios", name: "Usuarios", icon: FiUsers, roles: [1] },
    { path: "/admin/paises", name: "Países", icon: FiGlobe, roles: [1] },
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(user?.rol));
  const visibleAdminItems = adminItems.filter(item => item.roles.includes(user?.rol));

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <FiActivity size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Admin Panel</h1>
            <p className="text-gray-400 text-xs mt-0.5">Multipaís</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-gray-800">
        <p className="text-sm font-medium text-gray-300">Administrador</p>
        <p className="text-xs text-gray-500 mt-1">
          Rol: {user?.rol === 1 ? "Super Admin" : user?.rol === 2 ? "Admin País" : "Editor"}
        </p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span className="text-sm font-medium">{item.name}</span>
            </NavLink>
          );
        })}

        {visibleAdminItems.length > 0 && (
          <>
            <div className="my-4 border-t border-gray-800"></div>
            {visibleAdminItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-purple-600 text-white"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    }`
                  }
                >
                  <Icon size={18} />
                  <span className="text-sm font-medium">{item.name}</span>
                </NavLink>
              );
            })}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-lg text-red-400 hover:bg-red-600 hover:text-white transition-all duration-200"
        >
          <FiLogOut size={18} />
          <span className="text-sm font-medium">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}