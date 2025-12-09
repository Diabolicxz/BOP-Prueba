// src/services/gestion.service.js
const { Op } = require('sequelize');
const Gestion = require('../models/gestion.model');

class GestionService {

    /**
     * Crea un nuevo registro de gestión.
     * @param {object} data - Datos de la gestión (ya validados).
     */
    async createGestion(data) {
        const nuevaGestion = await Gestion.create(data);
        return nuevaGestion;
    }

    /**
     * Obtiene una gestión por su ID.
     * @param {number} id - ID de la gestión.
     */
    async getGestionById(id) {
        const gestion = await Gestion.findByPk(id);
        if (!gestion) {
            const error = new Error(`Gestión con ID ${id} no encontrada.`);
            error.status = 404;
            throw error;
        }
        return gestion;
    }

    /**
     * Lista gestiones con paginación y filtros.
     * @param {object} query - Parámetros de consulta (page, limit, q, tipificacion, asesorId, desde, hasta).
     */
    async listGestiones(query) {
        const { page = 1, limit = 10, q, tipificacion, asesorId, desde, hasta } = query;
        const offset = (page - 1) * limit;

        // 1. Construcción de filtros (WHERE clause)
        const where = {};

        // Filtro 'q' (nombre o documento del cliente)
        if (q) {
            where[Op.or] = [
                { clienteNombre: { [Op.like]: `%${q}%` } },
                { clienteDocumento: { [Op.like]: `%${q}%` } },
            ];
        }
        
        // Filtros específicos (tipificación y asesorId)
        if (tipificacion) {
            where.tipificacion = tipificacion;
        }

        if (asesorId) {
            where.asesorId = asesorId;
        }

        // Filtro por rango de fechas (createdAt)
        if (desde || hasta) {
            where.created_at = {};
            if (desde) {
                // Mayor o igual al inicio del día 'desde'
                where.created_at[Op.gte] = new Date(desde); 
            }
            if (hasta) {
                // Menor o igual al final del día 'hasta'
                const dateHasta = new Date(hasta);
                dateHasta.setHours(23, 59, 59, 999); // Incluir todo el día 'hasta'
                where.created_at[Op.lte] = dateHasta;
            }
        }
        
        // 2. Ejecutar consulta con paginación
        const { count, rows } = await Gestion.findAndCountAll({
            where,
            limit: limit,
            offset: offset,
            order: [['created_at', 'DESC']], // Ordenar por fecha de creación descendente
        });

        // 3. Preparar metadatos de paginación
        const totalPages = Math.ceil(count / limit);

        return {
            gestiones: rows,
            meta: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count,
                totalPages: totalPages,
            }
        };
    }

    /**
     * Actualiza totalmente una gestión (PUT).
     * @param {number} id - ID de la gestión.
     * @param {object} data - Datos completos de la gestión.
     */
    async updateGestion(id, data) {
        const gestion = await this.getGestionById(id);
        // El método update devuelve un array con el número de filas afectadas [1] o [0]
        const [updatedRows] = await Gestion.update(data, {
            where: { id }
        });

        if (updatedRows === 0) {
            // Este caso es poco probable si getGestionById fue exitoso, pero lo manejamos.
            const error = new Error(`No se pudo actualizar la gestión con ID ${id}.`);
            error.status = 500;
            throw error;
        }
        
        // Retornamos la gestión actualizada
        return await this.getGestionById(id);
    }
    
    /**
     * Actualiza parcialmente una gestión (PATCH).
     * @param {number} id - ID de la gestión.
     * @param {object} data - Campos a actualizar.
     */
    async partialUpdateGestion(id, data) {
        // Reutilizamos el método de actualización, ya que Sequelize lo maneja igual internamente
        // solo que 'data' solo contiene los campos que se desean modificar.
        return this.updateGestion(id, data);
    }

    /**
     * Realiza el borrado lógico (DELETE).
     * Cambia el estado a 'cerrada'
     * @param {number} id - ID de la gestión.
     */
    async softDeleteGestion(id) {
        const gestion = await this.getGestionById(id);

        if (gestion.estado === 'cerrada') {
            const error = new Error(`La gestión con ID ${id} ya está cerrada.`);
            error.status = 409; // Conflicto
            throw error;
        }

        const [updatedRows] = await Gestion.update(
            { estado: 'cerrada' },
            { where: { id } }
        );

        if (updatedRows === 0) {
            const error = new Error(`No se pudo cerrar la gestión con ID ${id}.`);
            error.status = 500;
            throw error;
        }

        return { message: `Gestión con ID ${id} cerrada lógicamente (estado: cerrada).` };
    }
}

module.exports = new GestionService();