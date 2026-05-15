import { supabase } from "../config/supabase.js";


// CREAR SOLICITUD (PÚBLICO - HU-19)
export const crearSolicitudPublica = async (req, res) => {
  try {
    const { nombre, correo, telefono, finalidad, mensaje, pais_id } = req.body;

    if (!nombre || !correo || !telefono || !finalidad || !pais_id) {
      return res.status(400).json({ msg: "Faltan datos obligatorios" });
    }

    // 🔥 validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({ msg: "Correo inválido" });
    }

    const { error } = await supabase
      .from("solicitudes_contacto")
      .insert([
        {
          nombre,
          correo,
          telefono,
          finalidad,
          mensaje,
          pais_id,
          estado: "pendiente"
        }
      ]);

    if (error) return res.status(500).json(error);

    res.json({ msg: "Solicitud enviada correctamente ✅" });

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};


// LISTAR (ADMIN - HU-05)
export const getSolicitudes = async (req, res) => {
  try {
    const { rol, pais } = req.user;
    const { estado, pais_id } = req.query;

    let query = supabase.from("solicitudes_contacto").select("*");

    // filtro por país
    if (rol !== 1) {
      query = query.eq("pais_id", pais);
    }

    // filtro por estado
    if (estado) {
      query = query.eq("estado", estado);
    }

    // superadmin filtra país
    if (rol === 1 && pais_id) {
      query = query.eq("pais_id", pais_id);
    }

    const { data, error } = await query;

    if (error) return res.status(500).json(error);

    res.json(data);

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};


// DETALLE (HU-06)
export const getSolicitudById = async (req, res) => {
  const { id } = req.params;
  const { rol, pais } = req.user;

  const { data, error } = await supabase
    .from("solicitudes_contacto")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return res.status(500).json(error);
  if (!data) return res.status(404).json({ msg: "No existe" });

  // 🔒 validar país
  if (rol !== 1 && data.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  res.json(data);
};


// ACTUALIZAR ESTADO (HU-07)
export const actualizarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  const { rol, pais } = req.user;

  const estadosValidos = ["pendiente", "en_proceso", "gestionada", "cerrada"];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ msg: "Estado inválido" });
  }

  const { data: solicitud } = await supabase
    .from("solicitudes_contacto")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!solicitud) return res.status(404).json({ msg: "No existe" });

  // validar país
  if (rol !== 1 && solicitud.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { data, error } = await supabase
    .from("solicitudes_contacto")
    .update({
      estado,
      fecha_gestion: new Date(),
      gestionado_por: req.user.id
    })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
};


// ELIMINAR (HU-08)
export const eliminarSolicitud = async (req, res) => {
  const { id } = req.params;
  const { rol, pais } = req.user;

  const { data: solicitud } = await supabase
    .from("solicitudes_contacto")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!solicitud) return res.status(404).json({ msg: "No existe" });

  if (rol !== 1 && solicitud.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { error } = await supabase
    .from("solicitudes_contacto")
    .delete()
    .eq("id", id);

  if (error) return res.status(500).json(error);

  res.json({ msg: "Solicitud eliminada" });
};