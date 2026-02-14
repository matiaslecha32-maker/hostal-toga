# 🍽️ HOSTAL TOGA - Bot de Reservas y Pedidos

Bot de atención al cliente para gestionar reservas y pedidos para recoger.

## 🚀 Desplegar en Vercel

### Paso 1: Crear base de datos PostgreSQL

1. Ve a [Neon](https://neon.tech) (gratis) o [Vercel Postgres](https://vercel.com/storage/postgres)
2. Crea una nueva base de datos
3. Copia la `DATABASE_URL` y `DIRECT_DATABASE_URL`

### Paso 2: Subir a GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/hostal-toga.git
git push -u origin main
```

### Paso 3: Desplegar en Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Click en "Add New Project"
3. Importa tu repositorio de GitHub
4. Añade las variables de entorno:
   - `DATABASE_URL` - URL de tu base de datos Postgres
   - `DIRECT_DATABASE_URL` - URL directa de Postgres
5. Click en "Deploy"

## 📱 Configuración

- **WhatsApp Cliente:** +34 626 063 608
- **WhatsApp Dueño:** +34 680 903 766
- **Email:** hostaltoga@outlook.es

## 🔧 Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | URL de conexión PostgreSQL |
| `DIRECT_DATABASE_URL` | URL directa para migraciones |
| `SMTP_HOST` | Servidor SMTP (opcional) |
| `SMTP_USER` | Usuario SMTP (opcional) |
| `SMTP_PASS` | Contraseña SMTP (opcional) |

## 📋 Funcionalidades

- ✅ Chat con IA para atender consultas
- ✅ Sistema de reservas
- ✅ Pedidos para recoger
- ✅ Notificaciones por WhatsApp
- ✅ Notificaciones por Email
- ✅ Menú completo con alérgenos

## 🛠️ Desarrollo Local

```bash
# Instalar dependencias
npm install

# Configurar base de datos
npx prisma migrate dev

# Iniciar servidor
npm run dev
```

## 📞 Contacto

Desarrollado para **HOSTAL TOGA** - Toga, Castellón, España
