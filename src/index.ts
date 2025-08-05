import compression from 'compression';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { createServer } from 'http';
import morgan from 'morgan';
import { Server } from 'socket.io';
import { env } from './config/env';

// Cargar variables de entorno
dotenv.config();

// Inicialización de base de datos y documentación
import swaggerUi from 'swagger-ui-express';
import { initializeDatabase } from './config/database';
import { swaggerSpec } from './config/swagger';

// Repositorios
import { MySQLCryptocurrencyRepository } from './infrastructure/repositories/MySQLCryptocurrencyRepository';
import { MySQLPortfolioRepository } from './infrastructure/repositories/MySQLPortfolioRepository';
import { MySQLUserRepository } from './infrastructure/repositories/MySQLUserRepository';

// Servicios
import { CoinMarketCapService } from './infrastructure/services/CoinMarketCapService';
import { JWTAuthService } from './infrastructure/services/JWTAuthService';

// Casos de uso
import { AuthUseCases } from './application/usecases/AuthUseCases';
import { CryptocurrencyUseCases } from './application/usecases/CryptocurrencyUseCases';
import { PortfolioUseCases } from './application/usecases/PortfolioUseCases';

// Controladores HTTP
import { AuthController } from './interfaces/http/controllers/AuthController';
import { CryptocurrencyController } from './interfaces/http/controllers/CryptocurrencyController';
import { PortfolioController } from './interfaces/http/controllers/PortfolioController';

// Rutas
import { createAuthRoutes } from './interfaces/http/routes/authRoutes';
import { createCryptoRoutes } from './interfaces/http/routes/cryptoRoutes';
import { createPortfolioRoutes } from './interfaces/http/routes/portfolioRoutes';

// Middleware
import { createAuthMiddleware } from './interfaces/http/middleware/authMiddleware';
import { errorMiddleware } from './interfaces/http/middleware/errorMiddleware';

// Variables de entorno
const PORT = env.PORT;
const JWT_SECRET = env.JWT_SECRET;
const JWT_EXPIRES_IN = env.JWT_EXPIRES_IN;
const COINMARKETCAP_API_KEY = env.COINMARKETCAP_API_KEY;
const FRONTEND_URL = env.FRONTEND_URL;

/**
 * Inicializa y arranca el servidor Express con WebSocket, Swagger y rutas protegidas.
 */
async function startServer() {
  try {
    // 🗄️ Conexión a base de datos
    await initializeDatabase();

    // 🚀 Crear instancia de Express y servidor HTTP
    const app = express();
    const server = createServer(app);

    // 🔌 Inicializar WebSocket con CORS
    const io = new Server(server, {
      cors: {
        origin: FRONTEND_URL,
        methods: ['GET', 'POST']
      }
    });

    // 🛡️ Middleware de seguridad y rendimiento
    app.use(helmet());
    app.use(compression());
    app.use(morgan('combined'));

    // 🧯 Limitar requests por IP
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100
    });
    app.use(limiter);

    // 🌐 CORS para frontend
    app.use(cors({
      origin: FRONTEND_URL,
      credentials: true
    }));

    // 📦 Parsers de JSON y URL
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true }));

    // 🧩 Inyección de dependencias
    const userRepository = new MySQLUserRepository();
    const cryptoRepository = new MySQLCryptocurrencyRepository();
    const portfolioRepository = new MySQLPortfolioRepository();

    const authService = new JWTAuthService(userRepository, JWT_SECRET, JWT_EXPIRES_IN);
    const cryptoService = new CoinMarketCapService(COINMARKETCAP_API_KEY, cryptoRepository);
    cryptoService.setSocketIo(io);

    const authUseCases = new AuthUseCases(authService);
    const cryptoUseCases = new CryptocurrencyUseCases(cryptoService);
    const portfolioUseCases = new PortfolioUseCases(portfolioRepository);

    const authController = new AuthController(authUseCases);
    const cryptoController = new CryptocurrencyController(cryptoUseCases);
    const portfolioController = new PortfolioController(portfolioUseCases);

    const authMiddleware = createAuthMiddleware(authService);

    // 🛣️ Rutas HTTP
    app.use('/api/auth', createAuthRoutes(authController));
    app.use('/api/crypto', createCryptoRoutes(cryptoController));
    app.use('/api/portfolio', createPortfolioRoutes(portfolioController, authMiddleware));

    // 📚 Documentación Swagger
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    // 🔍 Endpoint de salud
    app.get('/health', (req, res) => {
      res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });

    // 🧨 Middleware global de errores
    app.use(errorMiddleware);

    // 📡 Conexiones WebSocket
    io.on('connection', (socket) => {
      console.log('Cliente conectado:', socket.id);

      socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
      });
    });

    // 📈 Iniciar actualizaciones de precios en tiempo real
    cryptoUseCases.startPriceUpdates();

    // 🟢 Iniciar servidor
    server.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`📊 Frontend URL: ${FRONTEND_URL}`);
      console.log(`🔑 Using API Key: ${COINMARKETCAP_API_KEY.substring(0, 8)}...`);
      console.log(`📚 Documentación Swagger disponible en: http://localhost:${PORT}/api-docs`);
    });

    // 🛑 Shutdown controlado
    process.on('SIGINT', () => {
      console.log('\n🛑 Cerrando servidor...');
      cryptoUseCases.stopPriceUpdates();
      server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

// 🧬 Punto de entrada
startServer();
