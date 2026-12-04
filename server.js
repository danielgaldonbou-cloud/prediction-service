require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");
const predictionService = require(
"./src/services/prediction.service"
);
const PORT = process.env.PORT || 3002;
async function iniciar() {
// Conectar a MongoDB
await mongoose.connect(process.env.MONGO_URI);
console.log("Conexión a la base de datos establecida");
// Arrancar servidor HTTP
app.listen(PORT, () => {
console.log(`Servidor en http://localhost:${PORT}`);
});
// Cargar el modelo (si falla, /ready devuelve 503)
try {
await predictionService.initModel();
} catch (error) {
console.error("Error al cargar el modelo:", error);
}
}
iniciar().catch(error => {
console.error("Error al iniciar el servidor:", error);
process.exit(1);
});
