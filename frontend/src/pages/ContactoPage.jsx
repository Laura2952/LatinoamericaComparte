import { useEffect, useState } from "react";

export default function ContactosPage() {
  const [contactos, setContactos] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/contacto")
      .then(res => res.json())
      .then(data => setContactos(data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Contactos</h1>

      <div className="space-y-4">
        {contactos.map(c => (
          <div key={c.id} className="bg-white p-4 rounded-xl shadow">
            <p><b>{c.nombre}</b> ({c.email})</p>
            <p className="text-sm text-gray-600">{c.mensaje}</p>

            <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded">
              {c.estado}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}