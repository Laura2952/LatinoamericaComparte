import { supabase } from "../config/supabase.js";

// CREAR (HU-14)
export const crearNoticia = async (req, res) => {
  try {
    const { rol, pais, id } = req.user;

    const {
      titulo,
      resumen,
      contenido,
      pais_id,
      imagen_principal_url,
      estado
    } = req.body;

    if (!titulo || !resumen || !contenido || !pais_id) {
      return res.status(400).json({ msg: "Faltan datos obligatorios" });
    }

    // validar país
    if (rol !== 1 && pais_id !== pais) {
      return res.status(403).json({ msg: "No autorizado para este país" });
    }

    // generar slug automático
    const slug = titulo
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");

    const { data, error } = await supabase
      .from("noticias")
      .insert([
        {
          titulo,
          slug,
          resumen,
          contenido,
          pais_id,
          imagen_principal_url,
          estado: estado || "borrador",
          autor_id: id,
          fecha_publicacion: estado === "publicado" ? new Date() : null
        }
      ])
      .select();

    if (error) return res.status(500).json(error);

    res.json(data);

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};



// LISTAR (HU-17)
export const getNoticias = async (req, res) => {
  try {
    const { rol, pais } = req.user;
    const { estado, pais_id } = req.query;

    let query = supabase.from("noticias").select("*");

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



// DETALLE
export const getNoticiaById = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("noticias")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return res.status(500).json(error);
  if (!data) return res.status(404).json({ msg: "No existe" });

  res.json(data);
};



// EDITAR (HU-15)
export const actualizarNoticia = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol, pais } = req.user;

    const { data: noticia } = await supabase
      .from("noticias")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!noticia) {
      return res.status(404).json({ msg: "No existe" });
    }

    // validar país
    if (rol !== 1 && noticia.pais_id !== pais) {
      return res.status(403).json({ msg: "No autorizado" });
    }

    const { data, error } = await supabase
      .from("noticias")
      .update(req.body)
      .eq("id", id)
      .select();

    if (error) return res.status(500).json(error);

    res.json(data);

  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};



// ELIMINAR (HU-16)
export const eliminarNoticia = async (req, res) => {
  const { id } = req.params;
  const { rol, pais } = req.user;

  const { data: noticia } = await supabase
    .from("noticias")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!noticia) {
    return res.status(404).json({ msg: "No existe" });
  }

  if (rol !== 1 && noticia.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { error } = await supabase
    .from("noticias")
    .delete()
    .eq("id", id);

  if (error) return res.status(500).json(error);

  res.json({ msg: "Eliminado" });
};



// PUBLICAR / DESPUBLICAR (HU-18)
export const cambiarEstadoNoticia = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  const { rol, pais } = req.user;

  const estadosValidos = ["borrador", "publicado", "despublicado"];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ msg: "Estado inválido" });
  }

  const { data: noticia } = await supabase
    .from("noticias")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!noticia) {
    return res.status(404).json({ msg: "No existe" });
  }

  if (rol !== 1 && noticia.pais_id !== pais) {
    return res.status(403).json({ msg: "No autorizado" });
  }

  const { data, error } = await supabase
    .from("noticias")
    .update({
      estado,
      fecha_publicacion: estado === "publicado" ? new Date() : null
    })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
};

// ========== ENDPOINTS PÚBLICOS (HU-21) ==========

// Listar noticias públicas por país
export const getNoticiasPublicas = async (req, res) => {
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
      .from("noticias")
      .select("*")
      .eq("pais_id", pais.id)
      .eq("estado", "publicado")
      .order("fecha_publicacion", { ascending: false });

    if (error) return res.status(500).json(error);

    res.json(data);
  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};

// Obtener detalle de noticia pública por slug
export const getNoticiaPublicaBySlug = async (req, res) => {
  try {
    const { paisSlug, slug } = req.params;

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
      .from("noticias")
      .select("*")
      .eq("pais_id", pais.id)
      .eq("slug", slug)
      .eq("estado", "publicado")
      .single();

    if (error) return res.status(404).json({ msg: "Noticia no encontrada" });

    res.json(data);
  } catch {
    res.status(500).json({ msg: "Error servidor" });
  }
};