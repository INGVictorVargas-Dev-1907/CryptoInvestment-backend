import { env } from './env';
const swaggerJSDoc = require('swagger-jsdoc');

/**
 * Determina la URL base del servidor para Swagger según el entorno.
 * - En producción: usa FRONTEND_URL sin slash final
 * - En desarrollo: usa localhost con el puerto configurado
 */
const serverUrl =
    env.NODE_ENV === 'production'
        ? env.FRONTEND_URL.replace(/\/$/, '')
        : `http://localhost:${env.PORT}`;

/**
 * Configuración de Swagger/OpenAPI 3.0.
 * Define metadatos, seguridad, servidores, rutas y schemas reutilizables.
 */
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
        title: 'Crypto Portfolio API',
        version: '1.0.0',
        description: 'Documentación de la API para gestión de portafolios de criptomonedas',
        },
        servers: [
        {
            url: serverUrl,
            description: env.NODE_ENV === 'production' ? 'Servidor en producción' : 'Servidor local',
        },
        ],
        components: {
        /**
         * Swagger incluye el esquema bearerAuth, lo que permite:
         * Proteger rutas con JWT
         * Usar el botón “Authorize” en Swagger UI para probar endpoints autenticados
         */
        securitySchemes: {
            bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            },
        },
        schemas: {
            LoginResponse: {
            type: 'object',
            properties: {
                token: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                },
                user: {
                $ref: '#/components/schemas/User',
                },
            },
            },
            User: {
            type: 'object',
            properties: {
                id: { type: 'string', example: 'user_123' },
                email: { type: 'string', example: 'user@example.com' },
                name: { type: 'string', example: 'Satoshi Nakamoto' },
            },
            },
            Crypto: {
            type: 'object',
            properties: {
                id: { type: 'string', example: 'bitcoin' },
                name: { type: 'string', example: 'Bitcoin' },
                symbol: { type: 'string', example: 'BTC' },
                price: { type: 'number', example: 29123.45 },
                change24h: { type: 'number', example: -1.23 },
            },
            },
            PortfolioItem: {
            type: 'object',
            properties: {
                crypto: { $ref: '#/components/schemas/Crypto' },
                amount: { type: 'number', example: 0.5 },
                value: { type: 'number', example: 14561.72 },
            },
            },
            PortfolioResponse: {
            type: 'object',
            properties: {
                items: {
                type: 'array',
                items: { $ref: '#/components/schemas/PortfolioItem' },
                },
                totalValue: { type: 'number', example: 28900.00 },
            },
            },
        },
        },
        security: [
        {
            bearerAuth: [],
        },
        ],
    },

    /**
     * Rutas donde Swagger buscará anotaciones JSDoc con @openapi.
     * Deben contener comentarios válidos para generar la documentación.
     */
    apis: [
        'src/interfaces/http/routes/*.ts',
        'src/interfaces/http/controllers/*.ts',
    ],
};

/**
 * Especificación Swagger generada a partir de las opciones.
 * Se exporta para ser usada por swagger-ui-express.
 */
export const swaggerSpec = swaggerJSDoc(options);
