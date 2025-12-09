// src/routes/index.js
const express = require('express');
const router = express.Router();
const gestionRoutes = require('./gestion.routes.js');

const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// Definición de las rutas
router.use(`${API_PREFIX}/gestiones`, gestionRoutes);

// Ruta de healthcheck, requerida en el paso 6)
router.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'ok', 
        message: 'API está funcionando correctamente.',
        uptime: process.uptime() 
    });
});

module.exports = router;