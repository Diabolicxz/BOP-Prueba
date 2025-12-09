// src/app.js
const express = require('express');
const path = require('path');
const allRoutes = require('../routes/index');
const errorHandler = require('../middlewares/error.handler');
const app = express();

// Middlewares globales
app.use(express.json()); // Habilita el parsing del body en formato JSON

// Carga de Rutas
app.use(allRoutes);

[cite_start]// Manejador de Errores Global (Debe ser el último middleware)
app.use(errorHandler);

module.exports = app;