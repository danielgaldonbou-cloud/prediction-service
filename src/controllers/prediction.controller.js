const predictionService = require("../services/prediction.service");
// Comprobar que el servicio está en funcionamiento
function getHealth(req, res) {
res.json({
status: "ok",
service: "prediction-service"
});
}
// Comprobar que el modelo está listo para predecir
function getReady(req, res) {
const modelVersion = predictionService.getModelVersion();
if (predictionService.isReady()) {
return res.json({
ready: true,
modelVersion
});
}
res.status(503).json({
ready: false,
modelVersion,
message: "Model is not ready"
});
}
// Consultar características
function getFeatures(req, res) {
res.json({
features: predictionService.getFeatures()
});
}
// Procesar petición de predicción (Create)
async function predict(req, res) {
try {
const { features, meta } = req.body || {};
const resultado =
await predictionService.predict(features, meta);
res.status(201).json(resultado);
} catch (error) {
console.error(error);
res.status(error.status || 500).json({
error: error.status === 400 || error.status === 503
? error.message
: "Error al ejecutar la predicción"
});
}
}
// Obtener todas las predicciones (Read)
async function obtenerPredicciones(req, res) {
try {
const predicciones = await predictionService.obtenerPredicciones();
res.status(200).json({ predicciones });
} catch (error) {
res.status(500).json({ error: `Error al obtener las predicciones: ${error.message}` });
}
}
// Obtener una predicción por id (Read)
async function obtenerPrediccionPorId(req, res) {
try {
const prediccion =
await predictionService.obtenerPrediccionPorId(req.params.id);
if (!prediccion) {
return res.status(404).json({ error: "La predicción no existe" });
}
res.status(200).json({ prediccion });
} catch (error) {
res.status(500).json({ error: `Error al obtener la predicción: ${error.message}` });
}
}
// Actualizar una predicción (Update)
async function actualizarPrediccion(req, res) {
try {
const prediccion =
await predictionService.actualizarPrediccion(req.params.id, req.body);
if (!prediccion) {
return res.status(404).json({ error: "La predicción no existe" });
}
res.status(200).json({ prediccion });
} catch (error) {
res.status(500).json({ error: `Error al actualizar la predicción: ${error.message}` });
}
}
// Eliminar una predicción (Delete)
async function eliminarPrediccion(req, res) {
try {
const prediccion =
await predictionService.eliminarPrediccion(req.params.id);
if (!prediccion) {
return res.status(404).json({ error: "La predicción no existe" });
}
res.status(200).json({ prediccion });
} catch (error) {
res.status(500).json({ error: `Error al eliminar la predicción: ${error.message}` });
}
}
module.exports = {
getHealth,
getReady,
getFeatures,
predict,
obtenerPredicciones,
obtenerPrediccionPorId,
actualizarPrediccion,
eliminarPrediccion
};