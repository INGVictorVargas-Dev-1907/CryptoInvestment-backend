-- Modelo de Base de Datos para CryptoInvestment
-- Autor: Sistema CryptoInvestment
-- Fecha: 2025

-- Configuración de la base de datos
CREATE DATABASE IF NOT EXISTS crypto_investment;
USE crypto_investment;

-- ========================================
-- TABLA: users
-- Descripción: Almacena información de usuarios registrados
-- ========================================
CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT 'Nombre completo del usuario',
    email VARCHAR(100) UNIQUE NOT NULL COMMENT 'Email único del usuario',
    password VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada con bcrypt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización',
    
    -- Índices
    INDEX idx_email (email),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla de usuarios del sistema';

-- ========================================
-- TABLA: portfolio
-- Descripción: Almacena las criptomonedas seleccionadas por cada usuario
-- ========================================
CREATE TABLE IF NOT EXISTS portfolio (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL COMMENT 'ID del usuario propietario',
    symbol VARCHAR(10) NOT NULL COMMENT 'Símbolo de la criptomoneda (ej: BTC, ETH)',
    amount DECIMAL(20, 8) DEFAULT 1 COMMENT 'Cantidad de la criptomoneda',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de adición al portfolio',
    
    -- Relaciones
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Restricciones
    UNIQUE KEY unique_user_symbol (user_id, symbol) COMMENT 'Un usuario no puede tener el mismo símbolo duplicado',
    
    -- Índices
    INDEX idx_user_id (user_id),
    INDEX idx_symbol (symbol),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Portfolios personalizados de usuarios';

-- ========================================
-- TABLA: price_history
-- Descripción: Historial de precios de criptomonedas para gráficos temporales
-- ========================================
CREATE TABLE IF NOT EXISTS price_history (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(10) NOT NULL COMMENT 'Símbolo de la criptomoneda',
    price DECIMAL(20, 8) NOT NULL COMMENT 'Precio en USD',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Momento del registro del precio',
    
    -- Índices optimizados para consultas temporales
    INDEX idx_symbol_timestamp (symbol, timestamp) COMMENT 'Índice compuesto para consultas de historial',
    INDEX idx_timestamp (timestamp) COMMENT 'Índice para consultas por fecha'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Historial de precios para gráficos temporales';

-- ========================================
-- TABLA: system_config
-- Descripción: Configuraciones del sistema (cache, API keys, etc.)
-- ========================================
CREATE TABLE IF NOT EXISTS system_config (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(50) UNIQUE NOT NULL COMMENT 'Clave de configuración',
    config_value TEXT COMMENT 'Valor de configuración',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización',
    
    -- Índices
    INDEX idx_config_key (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configuraciones del sistema';

-- ========================================
-- VISTAS ÚTILES
-- ========================================

-- Vista: user_portfolio_summary
-- Descripción: Resumen del portfolio de cada usuario
CREATE VIEW user_portfolio_summary AS
SELECT 
    u.id AS user_id,
    u.name AS user_name,
    u.email,
    COUNT(p.id) AS total_cryptos,
    SUM(p.amount) AS total_amount,
    MIN(p.created_at) AS first_addition
FROM users u
LEFT JOIN portfolio p ON u.id = p.user_id
GROUP BY u.id, u.name, u.email;

-- Vista: latest_prices
-- Descripción: Últimos precios registrados por símbolo
CREATE VIEW latest_prices AS
SELECT 
    ph.symbol,
    ph.price AS latest_price,
    ph.timestamp AS last_update,
    COUNT(*) AS total_records
FROM price_history ph
INNER JOIN (
    SELECT symbol, MAX(timestamp) AS max_timestamp
    FROM price_history
    GROUP BY symbol
) latest ON ph.symbol = latest.symbol AND ph.timestamp = latest.max_timestamp
GROUP BY ph.symbol, ph.price, ph.timestamp;

-- ========================================
-- PROCEDIMIENTOS ALMACENADOS
-- ========================================

-- Procedimiento: CleanOldPriceHistory
-- Descripción: Limpia registros de precios antiguos (más de 30 días)
DELIMITER //
CREATE PROCEDURE CleanOldPriceHistory()
BEGIN
    DECLARE rows_deleted INT DEFAULT 0;
    
    DELETE FROM price_history 
    WHERE timestamp < DATE_SUB(NOW(), INTERVAL 30 DAY);
    
    SET rows_deleted = ROW_COUNT();
    
    SELECT CONCAT('Eliminados ', rows_deleted, ' registros antiguos') AS result;
END //
DELIMITER ;

-- ========================================
-- TRIGGERS
-- ========================================

-- Trigger: before_user_insert
-- Descripción: Validaciones antes de insertar usuario
DELIMITER //
CREATE TRIGGER before_user_insert
BEFORE INSERT ON users
FOR EACH ROW
BEGIN
    -- Validar formato de email
    IF NEW.email NOT REGEXP '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Formato de email inválido';
    END IF;
    
    -- Validar longitud del nombre
    IF CHAR_LENGTH(TRIM(NEW.name)) < 2 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El nombre debe tener al menos 2 caracteres';
    END IF;
END //
DELIMITER ;

-- ========================================
-- DATOS INICIALES
-- ========================================

-- Configuraciones iniciales del sistema
INSERT IGNORE INTO system_config (config_key, config_value) VALUES
('app_version', '1.0.0'),
('maintenance_mode', 'false'),
('max_portfolio_items', '50'),
('price_update_interval', '30'),
('api_rate_limit', '100');

-- ========================================
-- ÍNDICES ADICIONALES PARA PERFORMANCE
-- ========================================

-- Índice para búsquedas de historial por rangos de tiempo
CREATE INDEX idx_price_history_symbol_time_range 
ON price_history (symbol, timestamp DESC, price);

-- Índice para consultas de portfolio con joins
CREATE INDEX idx_portfolio_user_symbol_created 
ON portfolio (user_id, symbol, created_at);

-- ========================================
-- COMENTARIOS FINALES
-- ========================================

/*
ESTRUCTURA DE LA BASE DE DATOS - CRYPTOINVESTMENT

Este modelo de base de datos está diseñado para soportar:

1. USUARIOS:
   - Registro y autenticación segura
   - Información básica del perfil

2. PORTFOLIO PERSONALIZADO:
   - Seguimiento de criptomonedas seleccionadas
   - Cantidades personalizadas
   - Restricción de duplicados por usuario

3. HISTORIAL DE PRECIOS:
   - Almacenamiento eficiente de datos temporales
   - Optimizado para consultas de rangos de tiempo
   - Soporte para gráficos históricos

4. CONFIGURACIÓN DEL SISTEMA:
   - Parámetros configurables
   - Mantenimiento y monitoreo

CARACTERÍSTICAS DE RENDIMIENTO:
- Índices optimizados para consultas frecuentes
- Vistas para consultas complejas comunes
- Triggers para validación de datos
- Procedimientos para mantenimiento

ESCALABILIDAD:
- Particionamiento horizontal posible en price_history
- Índices compuestos para consultas complejas
- Estructura normalizada para evitar redundancia

SEGURIDAD:
- Claves foráneas con integridad referencial
- Validaciones a nivel de base de datos
- Campos sensibles protegidos (passwords hasheados)
*/
