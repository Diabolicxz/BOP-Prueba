// src/routes/gestion.routes.js
const express = require('express');
const router = express.Router();
const GestionController = require('../controllers/gestioncontroller');
const validate = require('../middlewares/validate');
const { 
    createGestionSchema, 
    listGestionesSchema, 
    updateGestionSchema, 
    partialUpdateGestionSchema 
} = require('../validations/gestion.schema');

// POST /gestiones - crear
router.post(
    '/', 
    validate(createGestionSchema, 'body'), 
    GestionController.createGestion
);

// GET /gestiones - listar (con paginación y filtros)
router.get(
    '/', 
    validate(listGestionesSchema, 'query'), 
    GestionController.listGestiones
);

// GET /gestiones/:id - detalle
router.get('/:id', GestionController.getGestionDetail);

// PUT /gestiones/:id - actualizar total
router.put(
    '/:id', 
    validate(updateGestionSchema, 'body'), 
    GestionController.updateGestion
);

// PATCH /gestiones/:id - actualización parcial
router.patch(
    '/:id', 
    validate(partialUpdateGestionSchema, 'body'), 
    GestionController.partialUpdateGestion
);

// DELETE /gestiones/:id - borrado lógico
router.delete('/:id', GestionController.softDeleteGestion);

module.exports = router;