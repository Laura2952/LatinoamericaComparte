import { motion } from "framer-motion";
import { FiMail, FiFileText, FiMessageSquare, FiUsers } from "react-icons/fi";

export default function DashboardStats({ stats = {} }) {

  const cards = [
    {
      title: "Solicitudes",
      value: stats.solicitudes || 0,
      icon: FiMail,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600"
    },
    {
      title: "Noticias",
      value: stats.noticias || 0,
      icon: FiFileText,
      bgColor: "bg-green-50",
      textColor: "text-green-600"
    },
    {
      title: "Testimonios",
      value: stats.testimonios || 0,
      icon: FiMessageSquare,
      bgColor: "bg-purple-50",
      textColor: "text-purple-600"
    },
    {
      title: "Usuarios",
      value: stats.usuarios || 0,
      icon: FiUsers,
      bgColor: "bg-orange-50",
      textColor: "text-orange-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

      {cards.map((card, index) => {
        const Icon = card.icon;

        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{
              y: -6,
              scale: 1.02,
              boxShadow: "0 20px 40px rgba(0,0,0,0.08)"
            }}
            className="bg-white rounded-2xl p-6 border border-gray-100 cursor-pointer transition"
          >
            <div className="flex items-center justify-between">

              {/* TEXTO */}
              <div>
                <p className="text-sm text-gray-500">
                  {card.title}
                </p>

                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {card.value}
                </p>
              </div>

              {/* ICONO */}
              <div
                className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center`}
              >
                <Icon className={`${card.textColor}`} size={22} />
              </div>

            </div>

            {/* 🔥 BARRA DECORATIVA */}
            <div className="mt-4 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${card.textColor.replace("text", "bg")} w-2/3`}
              />
            </div>

          </motion.div>
        );
      })}

    </div>
  );
}