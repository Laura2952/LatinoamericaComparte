import { supabase } from "../config/supabase.js";

// CREAR (HU-09)
export const crearTestimonio = async (req, res) => {
  try {
    const { rol, pais, id } = req.user;

    const {
      nombre,
      contenido,
      foto_url,
      pais_id,
      cargo,
      empresa,
      instagram_url,
      facebook_url,
      estado
    } = req.body;

    // Validación básica
    if (!nombre || !contenido || !foto_url || !pais_id) {
      return res.status(400).json({ msg: "Faltan datos obligatorios" });
    }

    // admin/editor solo su país
    if (rol !== 1 && pais_id !== pais) {
      return res.status(403).json({ msg: "No autorizado para este país" });
    }

    const { data, error } = await supabase
      .from("testimonios")
      .insert([
        {
          nombre,
          contenido,
          foto_url,
          pais_id,
          cargo,
          empresa,
          instagram_url,
          facebook_url,
          estado: estado || "borrador",
          autor_id: id
        }
      ])
      .select();

    if (error) return res.status(500).json(error);

    res.json(data);

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};



// LISTAR (HU-12)
export const getTestimonios = async (req, res) => {
  try {
    const { rol, pais } = req.user;

    const { estado, pais_id } = req.query;

    let query = supabase.from("testimonios").select("*");

    // filtro por país
    if (rol !== 1) {
      query = query.eq("pais_id", pais);
    }

    // filtro por estado
    if (estado) {
      query = query.eq("estado", estado);
    }

    // superadmin filtra por país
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



// EDITAR (HU-10)
export const actualizarTestimonio = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol, pais } = req.user;

    const { data: testimonio } = await supabase
      .from("testimonios")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!testimonio) {
      return res.status(404).json({ msg: "No existe" });
    }

    // validar país
    if (rol !== 1 && testimonio.pais_id !== pais) {
      return res.status(403).json({ msg: "No autorizado" });
    }

    const { data, error } = await supabase
      .from("testimonios")
      .update(req.body)
      .eq("id", id)
      .select();

    if (error) return res.status(500).json(error);

    res.json(data);

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};



// ELIMINAR (HU-11)
export const eliminarTestimonio = async (req, res) => {
  const { id } = req.params;
  const { rol, pais } = req.user;

  const { data: testimonio } = await supabase
    .from("testimonios")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!testimonio) {
    return res.status(404).json({ msg: "No existe" });
  }

  if (rol !== 1 && testimonio.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { error } = await supabase
    .from("testimonios")
    .delete()
    .eq("id", id);

  if (error) return res.status(500).json(error);

  res.json({ msg: "Eliminado" });
};



// PUBLICAR / DESPUBLICAR (HU-13)
export const cambiarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  const { rol, pais } = req.user;

  const estadosValidos = ["borrador", "publicado", "despublicado"];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ msg: "Estado inválido" });
  }

  const { data: testimonio } = await supabase
    .from("testimonios")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!testimonio) {
    return res.status(404).json({ msg: "No existe" });
  }

  if (rol !== 1 && testimonio.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { data, error } = await supabase
    .from("testimonios")
    .update({
      estado,
      fecha_publicacion: estado === "publicado" ? new Date() : null
    })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
};

// ========== ENDPOINTS PÚBLICOS (HU-20) ==========

export const getTestimoniosPublicos = async (req, res) => {
  try {
    const { paisSlug } = req.params;

    // Obtener país por slug
    const { data: pais } = await supabase
      .from("paises")
      .select("id")
      .eq("slug", paisSlug)
      .single();

    if (!pais) {
      return res.status(404).json({ msg: "País no encontrado" });
    }

    const { data, error } = await supabase
      .from("testimonios")
      .select("*")
      .eq("pais_id", pais.id)
      .eq("estado", "publicado")
      .order("created_at", { ascending: false });

    if (error) return res.status(500).json(error);

    res.json(data);
  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};