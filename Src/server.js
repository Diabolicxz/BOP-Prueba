// server.js
require('dotenv').config();
const app = require('./src/app');
const { connectDB } = require('./src/config/database');

const PORT = process.env.PORT || 3306;

// Función principal para iniciar la aplicación
async function startServer() {
    // 1. Conectar y sincronizar la base de datos
    await connectDB();
    
    // 2. Iniciar el servidor Express
    app.listen(PORT, () => {
        console.log(`Servidor Express iniciado en puerto ${PORT}`);
        console.log(`Healthcheck: http://localhost:${PORT}/health`);
    });
}

startServer();