const express = require("express");
const controller = require("../controllers/prediction.controller");
const router = express.Router();
router.get("/health", controller.getHealth);
router.get("/ready", controller.getReady);
router.get("/features", controller.getFeatures);
// CRUD de predicciones
router.post("/predictions", controller.predict);
router.get("/predictions", controller.obtenerPredicciones);
router.get("/predictions/:id", controller.obtenerPrediccionPorId);
router.put("/predictions/:id", controller.actualizarPrediccion);
router.delete("/predictions/:id", controller.eliminarPrediccion);
module.exports = router;