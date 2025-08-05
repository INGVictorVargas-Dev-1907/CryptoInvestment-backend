// src/config/env.ts
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Esquema de validación para variables de entorno.
 * Usa Zod para asegurar tipos, formatos y valores mínimos.
 */
const envSchema = z.object({
    DB_HOST: z.string(),
    DB_PORT: z.coerce.number(),
    DB_USER: z.string(),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string(),

    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, {
        message: 'JWT_EXPIRES_IN debe estar en formato válido como 24h, 30m, 7d'
    }),

    COINMARKETCAP_API_KEY: z.string(),
    PORT: z.coerce.number().default(3001),
    NODE_ENV: z.enum(['development', 'production', 'test']),
    FRONTEND_URL: z.string().url()
});

/**
 * Validación segura de las variables de entorno.
 * Si falla, se muestra el error formateado y se detiene la ejecución.
 */
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('❌ Error en variables de entorno:', parsed.error.format());
    throw new Error('Variables de entorno inválidas');
}

/**
 * Variables de entorno validadas y tipadas.
 * Se exportan para uso seguro en toda la aplicación.
 */
export const env = parsed.data;
