import supabase from "../config/supabase.js";
import nodemailer from "nodemailer";

export const crearContacto = async (req, res) => {
  try {
    const { nombre, email, mensaje } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({ msg: "Nombre y email son obligatorios" });
    }

    const { error } = await supabase
      .from("contactos")
      .insert([{ nombre, email, mensaje }]);

    if (error) throw error;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"Comparte" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "Nuevo contacto",
      html: `
        <h2>Nuevo contacto</h2>
        <p><b>Nombre:</b> ${nombre}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Mensaje:</b> ${mensaje}</p>
      `
    });

    await transporter.sendMail({
  from: `"Comparte" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Hemos recibido tu solicitud 🙌",
  html: `
    <h2>Hola ${nombre}</h2>
    <p>Gracias por contactarnos.</p>
    <p>En breve uno de nuestros asesores se comunicará contigo.</p>
    <br/>
    <small>Equipo Comparte</small>
  `
});

    res.json({ msg: "Guardado correctamente" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Error del servidor" });
  }

  export const obtenerContactos = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("contactos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);

  } catch (err) {
    res.status(500).json({ msg: "Error al obtener contactos" });
  }
};
export const actualizarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  const { error } = await supabase
    .from("contactos")
    .update({ estado })
    .eq("id", id);

  if (error) return res.status(500).json({ msg: "Error" });

  res.json({ msg: "Actualizado" });
};
};