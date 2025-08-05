# 🚀 Crypto Portfolio API

API backend para gestionar portafolios de criptomonedas, con autenticación JWT, integración con CoinMarketCap y arquitectura hexagonal y limpia. Diseñada para ser escalable, portable y fácilmente mantenible.

---

## 📦 Tecnologías principales

- **Node.js + TypeScript**
- **Express**
- **MySQL**
- **JWT para autenticación**
- **Zod para validación de entorno**
- **Swagger para documentación automática**
- **Arquitectura limpia (Clean Architecture)**

---

## ⚙️ Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/crypto-portfolio-api.git
cd crypto-portfolio-api/backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales

# Ejecutar en desarrollo
npm run dev
```

---

## 🧭 Estructura del proyecto
```bash
project/
└── backend/
    ├── src/
    │   ├── application/
    │   │   └── usecases/
    │   │       ├── AuthUseCases.ts
    │   │       ├── CryptocurrencyUseCases.ts
    │   │       └── PortfolioUseCases.ts
    │   ├── config/
    │   │   ├── database.ts
    │   │   └── env.ts
    │   ├── domain/
    │   │   ├── entities/
    │   │   ├── repositories/
    │   │   └── services/
    │   ├── infraestructure/
    │   │   ├── repositories/
    │   │   └── services/
    │   ├── interface/
    │   │   └── http/
    │   │       ├── controllers/
    │   │       ├── middleware/
    │   │       └── routes/
    │   └── index.ts
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    └── tsconfig.json
```

---

### 2. Configurar Base de Datos
```sql
-- Crear base de datos
CREATE DATABASE crypto_investment;

-- Importar modelo
mysql -u root -p crypto_investment < database-model.sql
```

---

La aplicación estará disponible en:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión

### Criptomonedas
- `GET /api/crypto/latest` - Obtener criptomonedas más populares
- `GET /api/crypto/search?q=bitcoin` - Buscar criptomonedas
- `GET /api/crypto/history/:symbol?period=24h` - Historial de precios

### Portfolio
- `GET /api/portfolio` - Obtener portfolio del usuario
- `POST /api/portfolio` - Agregar criptomoneda al portfolio
- `DELETE /api/portfolio/:id` - Eliminar del portfolio


## 📚 Documentación API
La documentación Swagger se genera automáticamente y está disponible en:
```bash
GET /api/docs
```
Incluye todos los endpoints, parámetros, respuestas y seguridad JWT.

---


## 🔐 Variables de entorno
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=crypto_investment

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# CoinMarketCap API
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key_here

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```
Validadas automáticamente con Zod en config/env.ts.

---

## 🧭 Principios clave

| Principio               | Descripción                                                                 |
|-------------------------|------------------------------------------------------------------------------|
| ✅ Arquitectura limpia  | Separación clara entre capas: dominio, infraestructura, aplicación, interfaz |
| 🔐 Seguridad            | JWT, validación de entorno con Zod                                           |
| 📚 Documentación        | Swagger alineado con rutas reales                                            |
| ♿ Accesibilidad y UX    | Fallbacks visuales y feedback profesional                                    |
| 🔄 Escalabilidad        | Modularización de rutas, controladores y servicios                           |

---

## 🗺️ Diagrama de arquitectura
```bash
[ Request ]
     ↓
[ Routes ]
     ↓
[ Controllers ]
     ↓
[ UseCases ]
     ↓
[ Domain Services / Repositories ]
     ↓
[ Infrastructure (MySQL / JWT / APIs externas) ]
```

---

## 🧪 Scripts útiles
```bash
- `npm run dev` - Servidor de desarrollo con nodemon
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar versión compilada
```

---

## 🔒 Seguridad

- **JWT Tokens** para autenticación stateless
- **Bcrypt** para hashing de contraseñas (12 rounds)
- **Helmet** para headers de seguridad HTTP
- **Rate Limiting** para prevenir ataques
- **CORS** configurado para frontend específico
- **Validación de entrada** en todos los endpoints

---

## 📈 Rendimiento

- **Índices de base de datos** optimizados
- **Conexiones pooling** para MySQL
- **Compresión HTTP** habilitada
- **Lazy loading** de componentes React
- **Memoización** de cálculos pesados
- **WebSockets** para actualizaciones eficientes

---

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

---

## 👥 Autores

- **Victor Alfonso Vargas Diaz Desarrollador Principal** - Implementación completa

## 🙏 Agradecimientos

- CoinMarketCap por la API de datos
- Comunidad React y Node.js
- Contribuidores de librerías open source utilizadas

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.





