import { supabase } from "../config/supabase.js";

export const getPaises = async (req, res) => {
  const { data, error } = await supabase
    .from("paises")
    .select("*")
    .eq("estado", true);

  if (error) return res.status(500).json(error);

  res.json(data);
};

// Nueva función para obtener país por slug
export const getPaisBySlug = async (req, res) => {
  const { slug } = req.params;

  const { data, error } = await supabase
    .from("paises")
    .select("*")
    .eq("slug", slug)
    .eq("estado", true)
    .single();

  if (error) return res.status(404).json({ msg: "País no encontrado" });

  res.json(data);
};