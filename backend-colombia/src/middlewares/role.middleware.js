export const authorize = (rolesPermitidos) => {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ msg: "No autorizado" });
    }
    next();
  };
};

// Nuevo middleware para filtrar por país
export const filterByCountry = () => {
  return (req, res, next) => {
    req.countryFilter = req.user.rol === 1 ? null : req.user.pais;
    next();
  };
};