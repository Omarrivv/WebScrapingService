# 📦 Instalación de MongoDB

MongoDB es la única dependencia requerida para que funcione el proyecto.

## Windows

### Opción 1: MongoDB Community Server (Recomendado)
1. Ve a https://www.mongodb.com/try/download/community
2. Descarga MongoDB Community Server para Windows
3. Ejecuta el instalador y sigue las instrucciones
4. Durante la instalación, marca "Install MongoDB as a Service"
5. MongoDB se iniciará automáticamente

### Opción 2: MongoDB con Chocolatey
```bash
# Si tienes Chocolatey instalado
choco install mongodb
```

### Verificar instalación
```bash
# Abrir Command Prompt y ejecutar:
mongo --version
```

## macOS

### Con Homebrew (Recomendado)
```bash
# Instalar MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Iniciar MongoDB
brew services start mongodb-community
```

### Verificar instalación
```bash
mongo --version
```

## Linux (Ubuntu/Debian)

```bash
# Actualizar paquetes
sudo apt update

# Instalar MongoDB
sudo apt install -y mongodb

# Iniciar MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Verificar estado
sudo systemctl status mongodb
```

## Verificar que MongoDB funciona

1. Abre una terminal/command prompt
2. Ejecuta: `mongo` o `mongosh` (dependiendo de la versión)
3. Deberías ver algo como:
```
MongoDB shell version v6.0.0
connecting to: mongodb://127.0.0.1:27017
```

## Configuración por defecto

El proyecto está configurado para conectarse a:
- **Host**: localhost (127.0.0.1)
- **Puerto**: 27017 (puerto por defecto)
- **Base de datos**: webscraping

No necesitas crear la base de datos manualmente, se creará automáticamente.

## Solución de problemas

### MongoDB no inicia en Windows
```bash
# Ejecutar como administrador
net start MongoDB
```

### MongoDB no inicia en macOS/Linux
```bash
# macOS
brew services restart mongodb-community

# Linux
sudo systemctl restart mongodb
```

### Error de conexión
- Verifica que MongoDB esté corriendo
- Verifica que el puerto 27017 esté libre
- Revisa la configuración en `server/.env`

¡Una vez que MongoDB esté corriendo, ya puedes usar el proyecto completo! 🚀