// src/tests/gestion.e2e.test.js
const request = require('supertest');
const app = require('../Src/app');
const { sequelize } = require('../config/database');
const Gestion = require('../models/gestionmodel');

// Definimos una gestión de prueba válida
const MOCK_GESTION_DATA = {
    clienteDocumento: '10203040',
    clienteNombre: 'Juan Perez',
    asesorId: 'ASR100',
    tipificacion: 'Promesa de Pago', // Una tipificación válida
    observaciones: 'Prueba E2E de creación exitosa.',
    valorCompromiso: 50.75,
    fechaCompromiso: '2025-01-30',
};

// Referencia a la gestión que crearemos para usar su ID en otras pruebas
let createdGestionId;

// --- Configuración de Pruebas ---
beforeAll(async () => {
    // Asegura la conexión y sincronización de la DB antes de las pruebas
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // Usar force: true para asegurar una tabla limpia
});

afterEach(async () => {
    // Limpiar la tabla después de cada prueba para asegurar independencia
    await Gestion.destroy({ where: {} });
});

afterAll(async () => {
    // Cerrar la conexión de la DB
    await sequelize.close();
});

// --- Bloque de Tests CRUD ---

describe('Gestiones E2E Tests', () => {
    
    // Test 1: POST /gestiones - Crear gestión
    it('Debe crear una nueva gestión (POST)', async () => {
        const response = await request(app)
            .post('/api/v1/gestiones')
            .send(MOCK_GESTION_DATA)
            .expect(201); // Espera código 201 Created

        expect(response.body.status).toBe('success');
        expect(response.body.data).toHaveProperty('id');
        expect(response.body.data.clienteDocumento).toBe(MOCK_GESTION_DATA.clienteDocumento);
        expect(response.body.data.estado).toBe('abierta'); // Estado por defecto
        
        createdGestionId = response.body.data.id;
    });
    
    // Test 2: GET /gestiones/:id - Detalle
    it('Debe obtener el detalle de una gestión por ID (GET :id)', async () => {
        // Primero aseguramos la existencia de un registro
        await Gestion.create(MOCK_GESTION_DATA);
        const gestion = await Gestion.findOne({ where: { clienteDocumento: '10203040' } });
        
        const response = await request(app)
            .get(`/api/v1/gestiones/${gestion.id}`)
            .expect(200); // Espera código 200 OK

        expect(response.body.status).toBe('success');
        expect(response.body.data.id).toBe(gestion.id);
        expect(response.body.data.asesorId).toBe(MOCK_GESTION_DATA.asesorId);
    });

    // Test 3: GET /gestiones - Listar con paginación
    it('Debe listar gestiones con paginación por defecto (GET)', async () => {
        // Crear 3 registros para asegurar el listado
        await Gestion.bulkCreate([
            MOCK_GESTION_DATA, 
            { ...MOCK_GESTION_DATA, clienteDocumento: '111', clienteNombre: 'Andrea' },
            { ...MOCK_GESTION_DATA, clienteDocumento: '222', clienteNombre: 'Beto' }
        ]);

        const response = await request(app)
            .get('/api/v1/gestiones')
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.length).toBe(3);
        expect(response.body.meta.total).toBe(3);
        expect(response.body.meta.totalPages).toBe(1);
    });

    // Test 4: GET /gestiones - Filtrar por nombre/documento (q)
    it('Debe filtrar gestiones por el parámetro q (nombre/doc) (GET)', async () => {
        await Gestion.bulkCreate([
            MOCK_GESTION_DATA, // Juan Perez, doc 10203040
            { ...MOCK_GESTION_DATA, clienteNombre: 'Laura Rojas' }, // Laura
        ]);

        const response = await request(app)
            .get('/api/v1/gestiones?q=Juan')
            .expect(200);

        expect(response.body.data.length).toBe(1);
        expect(response.body.data[0].clienteNombre).toBe('Juan Perez');
        
        const responseDoc = await request(app)
            .get('/api/v1/gestiones?q=1020') // Buscar por parte del documento
            .expect(200);

        expect(responseDoc.body.data.length).toBe(1);
    });

    // Test 5: GET /gestiones - Filtrar por tipificación y asesorId
    it('Debe filtrar gestiones por tipificacion y asesorId (GET)', async () => {
        await Gestion.bulkCreate([
            { ...MOCK_GESTION_DATA, asesorId: 'ASR100', tipificacion: 'Promesa de Pago' },
            { ...MOCK_GESTION_DATA, asesorId: 'ASR200', tipificacion: 'Contacto Efectivo' },
        ]);

        const response = await request(app)
            .get('/api/v1/gestiones?tipificacion=Contacto Efectivo&asesorId=ASR200')
            .expect(200);

        expect(response.body.data.length).toBe(1);
        expect(response.body.data[0].tipificacion).toBe('Contacto Efectivo');
    });

    // Test 6: DELETE /gestiones/:id - Borrado Lógico
    it('Debe realizar borrado lógico (cambiar estado a cerrada) (DELETE :id)', async () => {
        const gestion = await Gestion.create(MOCK_GESTION_DATA);

        const response = await request(app)
            .delete(`/api/v1/gestiones/${gestion.id}`)
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.message).toContain('cerrada lógicamente');

        // Verificar en la DB que el estado fue actualizado
        const closedGestion = await Gestion.findByPk(gestion.id);
        expect(closedGestion.estado).toBe('cerrada');
    });

    // Test 7: POST /gestiones - Validación de error (Joi)
    it('Debe fallar al crear con datos inválidos (400 Bad Request)', async () => {
        const invalidData = { 
            clienteDocumento: '123', 
            asesorId: 'ASR100',
            // Falta clienteNombre (requerido)
            tipificacion: 'Tipificacion Invalida', // Valor inválido
        };
        
        const response = await request(app)
            .post('/api/v1/gestiones')
            .send(invalidData)
            .expect(400); // Espera código 400 Bad Request

        expect(response.body.status).toBe('error');
        expect(response.body.details).toBeInstanceOf(Array);
        // Debe haber errores para 'clienteNombre' y 'tipificacion'
        expect(response.body.details.some(d => d.field === 'clienteNombre')).toBe(true);
        expect(response.body.details.some(d => d.field === 'tipificacion')).toBe(true);
    });
});