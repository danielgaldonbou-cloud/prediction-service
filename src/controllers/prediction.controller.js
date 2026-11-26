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
// Procesar petición de predicción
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
module.exports = {
getHealth,
getReady,
getFeatures,
predict
};