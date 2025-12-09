// src/middlewares/error.handler.js
const errorHandler = (err, req, res, next) => {
    // Logueamos el error para el desarrollador
    console.error('Error Centralizado:', err);

    // Determinamos el estado HTTP. Por defecto, 500 (Internal Server Error)
    const status = err.status || 500;
    
    let message = err.message || 'Error interno del servidor.';
    let details = err.details || undefined;

    // Manejo especial de errores de Sequelize (ej. datos no válidos, duplicados, etc.)
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
        message = 'Error en la base de datos: Campos no válidos o duplicados.';
        details = err.errors ? err.errors.map(e => ({
            field: e.path,
            message: e.message
        })) : undefined;
    } 
    // Otros errores específicos de Sequelize pueden ser manejados aquí

    // Respuesta final consistente
    res.status(status).json({
        status: 'error',
        code: status,
        message: message,
        details: details,
    });
};

module.exports = errorHandler;