import { supabase } from "../config/supabase.js";
import bcrypt from "bcryptjs";

export const crearUsuario = async (req, res) => {
  try {
    const { nombre, email, username, password, rol_id, pais_id } = req.body;

    if (!nombre || !email || !username || !password) {
      return res.status(400).json({ msg: "Faltan datos" });
    }

    const hash = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from("usuarios")
      .insert([
        {
          nombre,
          email,
          username,
          password_hash: hash,
          rol_id,
          pais_id,
        },
      ])
      .select();

    if (error) {
      if (error.code === "23505") {
        return res.status(400).json({
          msg: "El usuario o email ya existe",
        });
      }
      console.log("Error Supabase:", error);
      return res.status(500).json({ msg: "Error en servidor" });
    }

    res.json(data);

  } catch (error) {
    console.log("Error general:", error);
    res.status(500).json({ msg: "Error servidor" });
  }
};

// Listar usuarios
export const getUsuarios = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*");

    if (error) {
      console.log(error);
      return res.status(500).json({ msg: "Error al obtener usuarios" });
    }

    res.json(data);

  } catch (error) {
    res.status(500).json({ msg: "Error servidor" });
  }
};

export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, username, password, rol_id, pais_id } = req.body;

    let updateData = {
      nombre,
      email,
      username,
      rol_id,
      pais_id,
    };

    // Si envían password → se encripta y se guarda la fecha de cambio
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      updateData.password_hash = hash;
      // 🔑 Registrar fecha y hora del cambio de contraseña
      updateData.fecha_cambio_password = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("usuarios")
      .update(updateData)
      .eq("id", id)
      .select();

    if (error) {
      if (error.code === "23505") {
        return res.status(400).json({ msg: "Email o username ya existe" });
      }
      return res.status(500).json(error);
    }

    res.json(data);

  } catch (error) {
    res.status(500).json({ msg: "Error servidor" });
  }
};

export const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("usuarios")
      .delete()
      .eq("id", id);

    if (error) return res.status(500).json(error);

    res.json({ msg: "Usuario eliminado" });

  } catch (error) {
    res.status(500).json({ msg: "Error servidor" });
  }
};