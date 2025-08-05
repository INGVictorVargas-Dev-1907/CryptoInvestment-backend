import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

/**
 * Configuración de conexión a la base de datos MySQL.
 * Usa variables de entorno con valores por defecto seguros.
 */
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'crypto_investment',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

/**
 * Pool de conexiones reutilizables para mejorar el rendimiento.
 */
export const pool = mysql.createPool(dbConfig);

/**
 * Inicializa la base de datos:
 * - Verifica la conexión
 * - Crea las tablas si no existen
 */
export const initializeDatabase = async () => {
  try {
    // Verificar conexión
    await pool.getConnection();
    console.log('✅ Conexión a la base de datos establecida');
    
    // Crear tablas si no existen
    await createTables();
    console.log('✅ Tablas de base de datos inicializadas');
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:', error);
    process.exit(1);
  }
};

/**
 * Crea las tablas necesarias para la aplicación si no existen.
 * Incluye usuarios, portafolio, historial de precios y configuración.
 */
const createTables = async () => {
  const connection = await pool.getConnection();
  
  try {
    // Tabla de usuarios
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Tabla de portfolio
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS portfolio (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL COMMENT 'ID del usuario propietario',
        symbol VARCHAR(10) NOT NULL,
        amount DECIMAL(20, 8) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_symbol (user_id, symbol)
      )
    `);

    // Tabla de historial de precios
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS price_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        symbol VARCHAR(10) NOT NULL,
        price DECIMAL(20, 8) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_symbol_timestamp (symbol, timestamp)
      )
    `);

    // Tabla de configuración de sistema
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS system_config (
        id INT AUTO_INCREMENT PRIMARY KEY,
        config_key VARCHAR(50) UNIQUE NOT NULL,
        config_value TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

  } finally {
    connection.release();
  }
};