import { obtenerContactos } from "../controllers/contactoController.js";

router.get("/", obtenerContactos);
router.put("/:id", actualizarEstado);