import { supabase } from "../config/supabase.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// 🔐 LOGIN con control de intentos + detección de contraseña temporal
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "Faltan datos" });
    }

    const { data: user, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("username", username)
      .maybeSingle();

    if (error) {
      console.log("Error Supabase:", error);
      return res.status(500).json({ msg: "Error en servidor" });
    }

    if (!user) {
      return res.status(404).json({ msg: "No existe usuario" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      const nuevosIntentos = (user.intentos_fallidos || 0) + 1;

      await supabase
        .from("usuarios")
        .update({ intentos_fallidos: nuevosIntentos })
        .eq("id", user.id);

      return res.status(401).json({
        msg: "Contraseña incorrecta",
        intentos_fallidos: nuevosIntentos,
      });
    }

    // Login correcto → resetear intentos
    await supabase
      .from("usuarios")
      .update({ intentos_fallidos: 0 })
      .eq("id", user.id);

    const token = jwt.sign(
      {
        id: user.id,
        rol: user.rol_id,
        pais: user.pais_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    // 🆕 Si la contraseña es temporal, se le avisa al frontend
    // para que muestre el modal de cambio forzado
    return res.json({
      token,
      password_temporal: !!user.password_temporal,
      usuario_id: user.id,
    });

  } catch (error) {
    console.log("Error general:", error);
    res.status(500).json({ msg: "Error interno del servidor" });
  }
};

// 🆕 RECUPERAR CONTRASEÑA — marca password_temporal = TRUE
export const recuperarPassword = async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ existe: false });
    }

    const { data: user, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("username", username)
      .single();

    if (error || !user) {
      return res.json({ existe: false });
    }

    // Generar nueva contraseña
    const nuevaPassword = Math.random().toString(36).slice(-8);
    const hash = await bcrypt.hash(nuevaPassword, 10);

    // Actualizar BD: nueva contraseña + flag temporal + reset intentos
    await supabase
      .from("usuarios")
      .update({
        password_hash: hash,
        intentos_fallidos: 0,
        password_temporal: true,                 // 👈 marcar como temporal
        fecha_cambio_password: new Date().toISOString(),
      })
      .eq("id", user.id);

    return res.json({
      existe: true,
      email: user.email,
      nuevaPassword,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ existe: false });
  }
};

// 🆕 CAMBIAR CONTRASEÑA FORZADO — primer login tras recuperación
export const cambiarPasswordForzado = async (req, res) => {
  try {
    const { usuario_id, password_actual, password_nueva } = req.body;

    if (!usuario_id || !password_actual || !password_nueva) {
      return res.status(400).json({ msg: "Faltan datos" });
    }

    if (password_nueva.length < 6) {
      return res.status(400).json({
        msg: "La contraseña nueva debe tener al menos 6 caracteres"
      });
    }

    // Obtener usuario
    const { data: user, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", usuario_id)
      .maybeSingle();

    if (error || !user) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    // Verificar contraseña actual (la recuperada)
    const valid = await bcrypt.compare(password_actual, user.password_hash);
    if (!valid) {
      return res.status(401).json({
        msg: "La contraseña actual no coincide con la que recibiste por correo"
      });
    }

    // Verificar que la nueva no sea igual a la actual
    const igual = await bcrypt.compare(password_nueva, user.password_hash);
    if (igual) {
      return res.status(400).json({
        msg: "La contraseña nueva debe ser diferente a la temporal"
      });
    }

    // Actualizar con la nueva contraseña y quitar el flag temporal
    const hash = await bcrypt.hash(password_nueva, 10);
    const { error: updErr } = await supabase
      .from("usuarios")
      .update({
        password_hash: hash,
        password_temporal: false,                  // 👈 ya no es temporal
        fecha_cambio_password: new Date().toISOString(),
        intentos_fallidos: 0,
      })
      .eq("id", usuario_id);

    if (updErr) {
      return res.status(500).json({ msg: "Error al actualizar contraseña" });
    }

    return res.json({
      ok: true,
      msg: "Contraseña actualizada correctamente"
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ msg: "Error en servidor" });
  }
};