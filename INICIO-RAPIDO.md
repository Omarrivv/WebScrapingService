# 🚀 Inicio Rápido - Web Scraping Service

## ⚡ Solo necesitas MongoDB para empezar

### 1. Instalar MongoDB (solo si no lo tienes)

**Windows:**
- Descarga desde: https://www.mongodb.com/try/download/community
- Instala y marca "Install as Service"

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt update
sudo apt install mongodb
sudo systemctl start mongodb
```

### 2. Configurar el proyecto

```bash
# Instalar dependencias
npm run install:all

# Tu archivo .env ya está configurado con valores por defecto
# Solo necesitas MongoDB corriendo
```

### 3. Iniciar la aplicación

```bash
npm run dev
```

### 4. ¡Listo! 🎉

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 📝 Primer Job de Prueba

1. Ve a http://localhost:3000
2. Regístrate con cualquier email
3. Crea un nuevo job:
   - **Nombre**: "Prueba Wikipedia"
   - **URL**: "https://es.wikipedia.org/wiki/Inteligencia_artificial"
   - **Selectores**:
     - `titulo`: `h1.firstHeading`
     - `resumen`: `p`
4. ¡Ejecuta y ve los resultados!

## 🔧 Funciones que YA funcionan sin configuración adicional

✅ **Web Scraping completo** con Puppeteer
✅ **Dashboard en tiempo real** con WebSockets  
✅ **Sistema de colas** en memoria (sin Redis)
✅ **Notificaciones** en consola (sin email)
✅ **Programación automática** con cron
✅ **Autenticación JWT** completa
✅ **Base de datos** MongoDB
✅ **Interfaz moderna** React + Tailwind

## 📧 Configuración opcional de Email

Si quieres recibir emails cuando se completen los jobs:

1. Edita `server/.env`:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_password_de_app_gmail
```

2. Para Gmail:
   - Habilita autenticación de 2 factores
   - Genera una "contraseña de aplicación"
   - Usa esa contraseña en `EMAIL_PASS`

## 🚀 Configuración opcional de Redis

Si quieres colas avanzadas con Redis:

1. Instala Redis:
```bash
# Windows: Descargar desde redis.io
# macOS: brew install redis
# Linux: sudo apt install redis-server
```

2. Agrega a `server/.env`:
```env
REDIS_URL=redis://localhost:6379
```

## ❓ ¿Problemas?

### MongoDB no conecta
```bash
# Verificar que esté corriendo
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongodb
```

### Puerto ocupado
- Frontend (3000): Cierra otras apps en ese puerto
- Backend (5000): Cierra otras apps en ese puerto

### Error de dependencias
```bash
# Limpiar e instalar de nuevo
rm -rf node_modules server/node_modules client/node_modules
npm run install:all
```

## 🎯 ¡Eso es todo!

El proyecto está diseñado para funcionar **inmediatamente** con la configuración mínima. Las funciones avanzadas (Redis, Email) son completamente opcionales.

**¡Disfruta scrapeando! 🕷️**