// src/models/gestion.model.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const GESTION_TIPIFICACIONES = [
    'Contacto Efectivo',
    'No Contacto',
    'Promesa de Pago',
    'Pago Realizado',
    'Refinanciación',
    'Información',
    'Escalamiento',
    'Otros',
];

const GESTION_ESTADOS = [
    'abierta',
    'cerrada',
]; 

const Gestion = sequelize.define('Gestion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    clienteDocumento: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: false, // Indexado para búsquedas rápidas, no necesariamente único 
    },
    clienteNombre: {
        type: DataTypes.STRING,
        allowNull: false, // Requerido 
    },
    asesorId: {
        type: DataTypes.STRING,
        allowNull: false, // Requerido 
    },
    tipificacion: {
        type: DataTypes.ENUM(...GESTION_TIPIFICACIONES),
        allowNull: false 
    },
    subtipificacion: {
        type: DataTypes.STRING,
        allowNull: true
    },
    canalOficial: {
        type: DataTypes.BOOLEAN,
        defaultValue: true, // Por defecto true
        allowNull: false,
    },
    valorCompromiso: {
        type: DataTypes.DECIMAL(10, 2), // 10 dígitos en total, 2 decimales
        allowNull: true, // Opcional 
        // Se añade una validación de Sequelize además de Joi
        validate: {
            min: 0, // >= 0 
        }
    },
    fechaCompromiso: {
        type: DataTypes.DATEONLY, // Solo fecha sin hora
        allowNull: true, // Opcional 
    },
    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true, // Opcional 
        validate: {
            len: [0, 1000], // Máximo 1000 caracteres 
        }
    },
    recordingUrl: {
        type: DataTypes.STRING(512),
        allowNull: true, // Opcional 
    },
    estado: {
        type: DataTypes.ENUM(...GESTION_ESTADOS),
        defaultValue: 'abierta', // Por defecto abierta 
        allowNull: false,
    },
    // createdAt y updatedAt son añadidos automáticamente por timestamps: true 
}, {
    tableName: 'gestiones',
});

module.exports = Gestion;