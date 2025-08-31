# 🚀 Web Scraping Service

Un servicio completo de Web Scraping profesional construido con las mejores tecnologías modernas. Permite crear, programar y monitorear jobs de scraping con una interfaz intuitiva y alertas en tiempo real.

## ✨ Características

### 🎯 Funcionalidades Principales
- **Jobs de Scraping Personalizables**: Crea jobs con selectores CSS personalizados
- **Programación Automática**: Usa expresiones cron para ejecutar jobs automáticamente
- **Monitoreo en Tiempo Real**: WebSockets para actualizaciones instantáneas
- **Alertas y Notificaciones**: Email y webhooks cuando los jobs se completan
- **Interfaz Moderna**: Dashboard intuitivo con React y Tailwind CSS
- **API RESTful**: Backend robusto con Node.js y Express

### 🔧 Tecnologías Utilizadas

#### Backend
- **Node.js + Express + TypeScript**: API robusta y tipada
- **MongoDB + Mongoose**: Base de datos NoSQL escalable
- **Puppeteer**: Web scraping potente y confiable
- **Bull Queue + Redis**: Sistema de colas para jobs
- **Socket.IO**: Comunicación en tiempo real
- **JWT**: Autenticación segura
- **Nodemailer**: Envío de emails
- **Joi**: Validación de datos

#### Frontend
- **React + TypeScript**: Interfaz moderna y tipada
- **Tailwind CSS**: Diseño responsive y profesional
- **React Router**: Navegación SPA
- **React Hook Form**: Formularios optimizados
- **Socket.IO Client**: Conexión en tiempo real
- **Axios**: Cliente HTTP
- **React Hot Toast**: Notificaciones elegantes
- **Recharts**: Gráficos y estadísticas

#### DevOps & Herramientas
- **Vite**: Build tool rápido
- **ESLint + TypeScript**: Linting y tipado
- **Concurrently**: Desarrollo simultáneo
- **Helmet**: Seguridad HTTP
- **Rate Limiting**: Protección contra abuso

## 🚀 Instalación Rápida

### Prerrequisitos
- Node.js 18+
- MongoDB (ver `install-mongodb.md` para instrucciones)
- Git

### Opcional (para funciones avanzadas)
- Redis (para colas avanzadas, si no está disponible usa colas en memoria)
- Configuración de email (para notificaciones, si no está configurado solo muestra en consola)

### 1. Clonar el repositorio
\`\`\`bash
git clone <tu-repo>
cd webscraping-service
\`\`\`

### 2. Instalar dependencias
\`\`\`bash
npm run install:all
\`\`\`

### 3. Configurar variables de entorno
\`\`\`bash
# Copiar archivo de ejemplo
cp server/.env.example server/.env

# Editar con tus configuraciones
nano server/.env
\`\`\`

### 4. Iniciar servicios
\`\`\`bash
# Iniciar MongoDB (si no está corriendo)
mongod

# Iniciar MongoDB (si no está corriendo como servicio)
# Windows: net start MongoDB
# macOS: brew services start mongodb-community  
# Linux: sudo systemctl start mongodb

# Iniciar la aplicación completa
npm run dev
\`\`\`

### 5. Acceder a la aplicación
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 📋 Configuración Detallada

### Variables de Entorno (server/.env)
\`\`\`env
# Configuración básica (requerida)
PORT=5000
MONGODB_URI=mongodb://localhost:27017/webscraping
JWT_SECRET=tu_jwt_secret_super_seguro_aqui
FRONTEND_URL=http://localhost:3000

# Configuración opcional para emails
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_USER=tu_email@gmail.com
# EMAIL_PASS=tu_password_de_aplicacion

# Configuración opcional para Redis (colas avanzadas)
# REDIS_URL=redis://localhost:6379
\`\`\`

### Configuración de Email (Gmail)
1. Habilita la autenticación de 2 factores
2. Genera una contraseña de aplicación
3. Usa esa contraseña en `EMAIL_PASS`

## 🎮 Uso

### 1. Registro y Login
- Crea una cuenta nueva o inicia sesión
- El sistema usa JWT para autenticación segura

### 2. Crear un Job de Scraping
1. Ve a "Jobs" → "Nuevo Job"
2. Configura:
   - **Nombre**: Identificador del job
   - **URL**: Sitio web a scrapear
   - **Selectores CSS**: Elementos a extraer
   - **Programación**: Opcional, usa cron (ej: `0 */6 * * *` para cada 6 horas)
   - **Configuración avanzada**: Delays, screenshots, user agents
   - **Notificaciones**: Email y webhooks

### 3. Probar Selectores
- Usa el botón "👁️" para probar selectores antes de guardar
- Ve una vista previa de los elementos encontrados

### 4. Monitorear Jobs
- Dashboard con estadísticas en tiempo real
- Estado de jobs actualizado automáticamente
- Historial completo de ejecuciones

### 5. Ver Resultados
- Accede a resultados detallados de cada ejecución
- Exporta datos en formato JSON
- Screenshots opcionales de las páginas

## 🔧 API Endpoints

### Autenticación
\`\`\`
POST /api/auth/register    # Registro
POST /api/auth/login       # Login
GET  /api/auth/me          # Perfil actual
PUT  /api/auth/profile     # Actualizar perfil
\`\`\`

### Jobs de Scraping
\`\`\`
GET    /api/scraping/jobs           # Listar jobs
POST   /api/scraping/jobs           # Crear job
GET    /api/scraping/jobs/:id       # Obtener job
PUT    /api/scraping/jobs/:id       # Actualizar job
DELETE /api/scraping/jobs/:id       # Eliminar job
POST   /api/scraping/jobs/:id/run   # Ejecutar job
POST   /api/scraping/jobs/:id/toggle # Activar/desactivar
POST   /api/scraping/test-selector  # Probar selector
GET    /api/scraping/stats          # Estadísticas
\`\`\`

## 🎯 Ejemplos de Uso

### Ejemplo 1: Scraping de Noticias
\`\`\`json
{
  "name": "Noticias Tecnología",
  "url": "https://techcrunch.com",
  "selectors": {
    "titulo": "h2.post-block__title",
    "resumen": ".post-block__content",
    "autor": ".river-byline__authors",
    "fecha": "time"
  },
  "schedule": "0 */2 * * *",
  "notifications": {
    "email": true
  }
}
\`\`\`

### Ejemplo 2: Monitoreo de Precios
\`\`\`json
{
  "name": "Precio iPhone",
  "url": "https://apple.com/iphone",
  "selectors": {
    "precio": ".price",
    "disponibilidad": ".availability",
    "modelo": ".product-title"
  },
  "schedule": "0 9,17 * * *",
  "settings": {
    "screenshot": true,
    "delay": 2000
  }
}
\`\`\`

## 🔒 Seguridad

- **Autenticación JWT**: Tokens seguros con expiración
- **Rate Limiting**: Protección contra ataques de fuerza bruta
- **Helmet**: Headers de seguridad HTTP
- **Validación de datos**: Joi para validar todas las entradas
- **CORS configurado**: Solo orígenes permitidos
- **Sanitización**: Prevención de inyecciones

## 📊 Monitoreo y Logs

### Logs del Sistema
- Todos los eventos importantes se registran
- Errores detallados para debugging
- Métricas de performance de jobs

### WebSocket Events
\`\`\`javascript
// Eventos disponibles
'job-{id}-status'     // Cambio de estado
'job-{id}-completed'  // Job completado
'job-{id}-failed'     // Job falló
'job-{id}-progress'   // Progreso (si aplica)
\`\`\`

## 🚀 Despliegue en Producción

### Docker (Recomendado)
\`\`\`bash
# Crear imagen
docker build -t webscraping-service .

# Ejecutar con docker-compose
docker-compose up -d
\`\`\`

### Variables de Producción
\`\`\`env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://tu-mongo-host:27017/webscraping
REDIS_URL=redis://tu-redis-host:6379
JWT_SECRET=super_secret_key_production
\`\`\`

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (\`git checkout -b feature/AmazingFeature\`)
3. Commit tus cambios (\`git commit -m 'Add some AmazingFeature'\`)
4. Push a la rama (\`git push origin feature/AmazingFeature\`)
5. Abre un Pull Request

## 📝 Roadmap

- [ ] **Dashboard Analytics**: Gráficos avanzados y métricas
- [ ] **Exportación de datos**: CSV, Excel, PDF
- [ ] **Plantillas de jobs**: Jobs predefinidos para sitios populares
- [ ] **Proxy support**: Rotación de IPs y proxies
- [ ] **Captcha solving**: Integración con servicios de captcha
- [ ] **API webhooks**: Notificaciones HTTP personalizadas
- [ ] **Multi-tenancy**: Soporte para múltiples organizaciones
- [ ] **Mobile app**: Aplicación móvil para monitoreo

## 🐛 Solución de Problemas

### Error: "Cannot connect to MongoDB"
\`\`\`bash
# Verificar que MongoDB esté corriendo
sudo systemctl status mongod

# Iniciar MongoDB
sudo systemctl start mongod
\`\`\`

### Error: "Redis connection failed"
\`\`\`bash
# Verificar Redis
redis-cli ping

# Iniciar Redis
sudo systemctl start redis
\`\`\`

### Error: "Puppeteer dependencies"
\`\`\`bash
# Ubuntu/Debian
sudo apt-get install -y gconf-service libasound2 libatk1.0-0 libc6 libcairo2 libcups2 libdbus-1-3 libexpat1 libfontconfig1 libgcc1 libgconf-2-4 libgdk-pixbuf2.0-0 libglib2.0-0 libgtk-3-0 libnspr4 libpango-1.0-0 libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils wget
\`\`\`

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo \`LICENSE\` para más detalles.

## 👨‍💻 Autor

Desarrollado con ❤️ para la comunidad de desarrolladores.

---

**¿Necesitas ayuda?** Abre un issue en GitHub o contacta al equipo de desarrollo.

**¡Contribuciones bienvenidas!** Este es un proyecto open source y valoramos tu participación.