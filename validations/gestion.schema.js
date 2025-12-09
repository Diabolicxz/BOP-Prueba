// src/validations/gestion.schema.js
const Joi = require('joi');

const GESTION_TIPIFICACIONES = [
    'Contacto Efectivo', 'No Contacto', 'Promesa de Pago',
    'Pago Realizado', 'Refinanciación', 'Información',
    'Escalamiento', 'Otros',
];

const GESTION_ESTADOS = ['abierta', 'cerrada'];

// Esquema Base para POST (Crear)

const createGestionSchema = Joi.object({
    clienteDocumento: Joi.string().required().messages({
        'any.required': 'El documento del cliente es requerido.',
    }),
    clienteNombre: Joi.string().required().messages({
        'any.required': 'El nombre del cliente es requerido.',
    }),
    asesorId: Joi.string().required().messages({
        'any.required': 'El ID del asesor es requerido.',
    }),
    tipificacion: Joi.string().valid(...GESTION_TIPIFICACIONES).required().messages({
        'any.only': 'Tipificación inválida. Valores permitidos: Contacto Efectivo, No Contacto, Promesa de Pago, Pago Realizado, Refinanciación, Información, Escalamiento, Otros.', // [cite: 18]
    }),
    subtipificacion: Joi.string().allow(null, ''),
    canalOficial: Joi.boolean().default(true),
    valorCompromiso: Joi.number().precision(2).min(0).allow(null),
    fechaCompromiso: Joi.date().iso().allow(null),
    observaciones: Joi.string().max(1000).allow(null, ''),
    recordingUrl: Joi.string().uri().allow(null, ''),
    estado: Joi.string().valid(...GESTION_ESTADOS).default('abierta'),
});

// Esquema para PUT (Actualización Total)
// Requiere todos los campos como si fuera un POST, excepto que 'id' no se incluye

const updateGestionSchema = createGestionSchema.keys({
    // Aquí puedes añadir validaciones específicas para PUT si fuera necesario
    // Por ejemplo, que el estado no pueda cambiarse de 'cerrada' a 'abierta'
}).min(1); // Debe tener al menos un campo para actualizar

// Esquema para PATCH (Actualización Parcial)
// Todos los campos son opcionales

const partialUpdateGestionSchema = Joi.object({
    clienteDocumento: Joi.string(),
    clienteNombre: Joi.string(),
    asesorId: Joi.string(),
    tipificacion: Joi.string().valid(...GESTION_TIPIFICACIONES),
    subtipificacion: Joi.string().allow(null, ''),
    canalOficial: Joi.boolean(),
    valorCompromiso: Joi.number().precision(2).min(0).allow(null),
    fechaCompromiso: Joi.date().iso().allow(null),
    observaciones: Joi.string().max(1000).allow(null, ''),
    recordingUrl: Joi.string().uri().allow(null, ''),
    estado: Joi.string().valid(...GESTION_ESTADOS),
}).min(1); // Debe tener al menos un campo para actualizar

// Esquema de filtros/Query para GET /gestiones

const listGestionesSchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    q: Joi.string().allow(null, ''),
    tipificacion: Joi.string().valid(...GESTION_TIPIFICACIONES).allow(null, ''),
    asesorId: Joi.string().allow(null, ''), 
    desde: Joi.date().iso().allow(null, ''),
    hasta: Joi.date().iso().allow(null, ''),
});

module.exports = {
    createGestionSchema,
    updateGestionSchema,
    partialUpdateGestionSchema,
    listGestionesSchema
};