// src/controllers/gestion.controller.js
const GestionService = require('../services/gestion.service');

// Wrapper para manejar excepciones asíncronas de manera centralizada
const asyncHandler = fn => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

class GestionController {

    // POST /gestiones
    createGestion = asyncHandler(async (req, res) => {
        const data = req.body; // Ya validado por Joi
        const newGestion = await GestionService.createGestion(data);
        
        // HTTP 201 Created
        res.status(201).json({
            status: 'success',
            message: 'Gestión creada exitosamente.',
            data: newGestion
        });
    });

    // GET /gestiones
    listGestiones = asyncHandler(async (req, res) => {
        const query = req.query; // Ya validado por Joi
        
        const { gestiones, meta } = await GestionService.listGestiones(query);
        
        [cite_start]// HTTP 200 OK, incluye paginación con metadatos { page, limit, total, totalPages }
        res.status(200).json({
            status: 'success',
            message: 'Gestiones listadas exitosamente.',
            data: gestiones,
            meta: meta
        });
    });

    // GET /gestiones/:id
    getGestionDetail = asyncHandler(async (req, res) => {
        const id = req.params.id;
        const gestion = await GestionService.getGestionById(id);
        
        // HTTP 200 OK
        res.status(200).json({
            status: 'success',
            message: `Detalle de gestión ID ${id}.`,
            data: gestion
        });
    });

    // PUT /gestiones/:id - Actualización Total
    updateGestion = asyncHandler(async (req, res) => {
        const id = req.params.id;
        const data = req.body; // Ya validado por Joi
        
        const updatedGestion = await GestionService.updateGestion(id, data);
        
        // HTTP 200 OK
        res.status(200).json({
            status: 'success',
            message: `Gestión ID ${id} actualizada totalmente.`,
            data: updatedGestion
        });
    });
    
    // PATCH /gestiones/:id - Actualización Parcial
    partialUpdateGestion = asyncHandler(async (req, res) => {
        const id = req.params.id;
        const data = req.body; // Ya validado por Joi
        
        const updatedGestion = await GestionService.partialUpdateGestion(id, data);
        
        // HTTP 200 OK
        res.status(200).json({
            status: 'success',
            message: `Gestión ID ${id} actualizada parcialmente.`,
            data: updatedGestion
        });
    });

    // DELETE /gestiones/:id - Borrado Lógico (cambia estado a cerrada) [cite: 33]
    softDeleteGestion = asyncHandler(async (req, res) => {
        const id = req.params.id;
        
        const result = await GestionService.softDeleteGestion(id);
        
        // HTTP 200 OK, aunque es un DELETE, devolvemos 200 por ser borrado lógico
        res.status(200).json({
            status: 'success',
            message: result.message,
        });
    });
}

module.exports = new GestionController();