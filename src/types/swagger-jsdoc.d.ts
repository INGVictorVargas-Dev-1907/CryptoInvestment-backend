/**
 * Declaración de tipos para el paquete `swagger-jsdoc`.
 * Permite generar documentación OpenAPI a partir de anotaciones JSDoc en el código fuente.
*/
declare module 'swagger-jsdoc' {

    /**
     * Declaración de tipos para el paquete `swagger-jsdoc`.
     * Permite generar documentación OpenAPI a partir de anotaciones JSDoc en el código fuente.
    */
    interface SwaggerDefinition {

        /**
         * Versión del estándar OpenAPI (ej. "3.0.0")
        */
        openapi: string;

        /**
         * Información general del API (título, versión, descripción)
        */
        info: {
        title: string;
        version: string;
        description?: string;
        };

        /**
         * Lista de servidores donde se puede consumir el API
        */
        servers?: { url: string; description?: string }[];

        /**
         * Componentes reutilizables (schemas, securitySchemes, responses, etc.)
        */
        components?: Record<string, any>;
    }

    /**
     * Opciones para inicializar `swaggerJSDoc`.
     * Incluye la definición Swagger y los archivos fuente con anotaciones.
    */
    interface SwaggerJsDocOptions {
        /**
         * Definición Swagger/OpenAPI completa
        */
        definition: SwaggerDefinition;

        /**
         * Lista de rutas de archivos donde buscar anotaciones JSDoc
         * Ejemplo: ['./src/routes/*.ts']
        */
        apis: string[];
    }

    /**
     * Función principal para generar el objeto Swagger a partir de anotaciones JSDoc.
     * @param options - Opciones de configuración
     * @returns Objeto Swagger listo para usar con Swagger UI
    */
    function swaggerJSDoc(options: SwaggerJsDocOptions): any;
}