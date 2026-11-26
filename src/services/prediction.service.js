const ort = require("onnxruntime-node");
const path = require("path");
const fs = require("fs");
const Prediction = require("../models/prediction.model");
// Rutas de los archivos del modelo
const modelPath = path.join(
__dirname, "../../modelo/modelo.onnx"
);
const normPath = path.join(
__dirname, "../../modelo/normalizacion.json"
);
// Cargar parámetros de normalización
const norm = JSON.parse(
fs.readFileSync(normPath, "utf8")
);
const MODEL_VERSION = "v1.0";
let session;
let ready = false;
// Inicializar el modelo
async function initModel() {
session = await ort.InferenceSession.create(modelPath);
ready = true;
console.log("Modelo ONNX cargado correctamente");
}
// Saber si el modelo está listo
function isReady() {
return ready;
}
// Versión del modelo
function getModelVersion() {
return MODEL_VERSION;
}
// Obtener nombres de las características
function getFeatures() {
return norm.features;
}
// Realizar predicción y guardarla en MongoDB (Create)
async function predict(features, meta = {}) {
// Comprobar que el modelo está listo
if (!ready) {
const error = new Error("Model is not ready");
error.status = 503;
throw error;
}
// Validar entrada
if (
!Array.isArray(features) ||
features.length !== norm.mean.length ||
!features.every(v =>
typeof v === "number" && Number.isFinite(v)
)
) {
const error = new Error(
`Se esperan ${norm.mean.length} valores numéricos`
);
error.status = 400;
throw error;
}
const inicio = Date.now();
// Normalizar las entradas
const datos = features.map((valor, i) =>
(valor - norm.mean[i]) / norm.scale[i]
);
// Construir tensor de entrada
const tensor = new ort.Tensor(
"float32",
Float32Array.from(datos),
[1, datos.length]
);
// Ejecutar inferencia
const resultado = await session.run({
[session.inputNames[0]]: tensor
});
const prediccion = Number(
resultado[session.outputNames[0]].data[0]
);
const latencyMs = Date.now() - inicio;
// Guardar en MongoDB
const guardada = await new Prediction({
features,
prediction: prediccion,
dataId: meta.dataId,
source: meta.source,
correlationId: meta.correlationId,
latencyMs
}).save();
// Devolver la predicción y sus metadatos
return {
predictionId: guardada._id,
prediction: guardada.prediction,
timestamp: guardada.timestamp,
latencyMs
};
}
// Obtener todas las predicciones (Read)
async function obtenerPredicciones() {
return await Prediction.find();
}
// Obtener una predicción por id (Read)
async function obtenerPrediccionPorId(id) {
return await Prediction.findById(id);
}
// Actualizar una predicción (Update)
async function actualizarPrediccion(id, datos) {
return await Prediction.findByIdAndUpdate(id, datos, { new: true });
}
// Eliminar una predicción (Delete)
async function eliminarPrediccion(id) {
return await Prediction.findByIdAndDelete(id);
}
module.exports = {
initModel,
isReady,
getModelVersion,
getFeatures,
predict,
obtenerPredicciones,
obtenerPrediccionPorId,
actualizarPrediccion,
eliminarPrediccion
};