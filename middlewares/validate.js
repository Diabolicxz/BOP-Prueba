// src/middlewares/validate.js
const validate = (schema, source = 'body') => (req, res, next) => {
    // source puede ser 'body' para POST/PUT/PATCH, o 'query' para GET (filtros/paginación)

    const { error, value } = schema.validate(req[source], {
        abortEarly: false, // Devuelve todos los errores de validación, no solo el primero
        stripUnknown: true, // Remueve campos desconocidos (no definidos en el schema)
    });

    if (error) {
        // Mapea los errores de Joi a un formato más legible
        const errors = error.details.map(detail => ({
            field: detail.context.key,
            message: detail.message.replace(/['"]/g, '')
        }));
        
        // Creamos un objeto de Error con un estado HTTP 400 (Bad Request)
        const validationError = new Error('Error de validación de datos.');
        validationError.status = 400;
        validationError.details = errors;
        
        return next(validationError);
    }
    
    // Si la validación es exitosa, reemplazamos el objeto original con el objeto validado por Joi
    // Esto es útil para usar los defaults de Joi y eliminar campos desconocidos
    req[source] = value;
    next();
};

module.exports = validate;