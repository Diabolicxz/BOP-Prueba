const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT,
        logging: false, 
        define: {
            timestamps: true, // Habilita createdAt y updatedAt [cite: 26]
            underscored: true, 
        }
    }
);

// Función para probar la conexión
async function connectDB() {
    try {
        await sequelize.authenticate();
        console.log('Conexión a la base de datos MySQL establecida correctamente.');
        // Sincroniza los modelos con la base de datos (crea las tablas si no existen)
        await sequelize.sync({ alter: true }); // Usamos alter: true para evitar perder datos en desarrollo
        console.log('🔄 Modelos sincronizados con la base de datos.');
    } catch (error) {
        console.error('Error al conectar o sincronizar la base de datos:', error.message);
        // Opcional: Terminar la aplicación si la conexión a la DB falla
        process.exit(1);
    }
}

module.exports = {
    sequelize,
    connectDB
};