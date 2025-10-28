# 🎁 GIFTMAGIC

Suite de gestión y recomendación de regalos para recordar fechas importantes y elegir el regalo perfecto.

## 🚀 Features (MVP)

- ✅ Autenticación con email/password (Supabase Auth)
- ✅ CRUD de receptores (amigos, familia, pareja)
- ✅ Gestión de fechas importantes (cumpleaños, aniversarios)
- ✅ Wishlist de regalos por receptor
- ✅ Calendario de eventos y recordatorios
- ✅ Sugerencias de regalos con enlaces afiliados
- ✅ Notificaciones por email (SendGrid)
- ✅ Panel administrativo con export CSV
- ✅ Responsive design (mobile-first)

## 📋 Requisitos

- Node.js 18+
- Cuenta de Supabase (gratis)
- SendGrid API key (para recordatorios por email)

## 🛠️ Configuración

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Copia `.env.example` a `.env` y completa las credenciales:

```bash
cp .env.example .env
```

**Obligatorias:**
- `VITE_SUPABASE_URL`: URL de tu proyecto Supabase
- `VITE_SUPABASE_ANON_KEY`: Anon key de Supabase
- `SENDGRID_API_KEY`: API key de SendGrid

**Opcionales (Tier Pro):**
- `ANTHROPIC_API_KEY`: Para recomendaciones LLM
- `TWILIO_*`: Para SMS
- `GOOGLE_CLIENT_*`: Para sincronización de calendario

### 3. Aplicar migrations de base de datos

```bash
# Si usas Supabase CLI
supabase db push

# O aplica manualmente el archivo:
# supabase/migrations/001_initial_schema.sql
# desde el dashboard de Supabase
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La app estará disponible en `http://localhost:5173`

## 📦 Estructura del Proyecto

```
giftmagic/
├── src/
│   ├── components/      # Componentes React
│   ├── pages/          # Páginas principales
│   ├── lib/            # Utilities y configuración
│   ├── hooks/          # Custom React hooks
│   └── types/          # TypeScript types
├── supabase/
│   └── migrations/     # Database migrations
├── public/
│   └── mock-data/      # Datos mock para desarrollo
├── docs/
│   └── openapi.yaml    # Documentación API
└── tests/
    └── e2e/            # Tests end-to-end
```

## 🗄️ Schema de Base de Datos

### Tablas principales:

- **user_profiles**: Perfiles de usuario con tier de plan
- **receivers**: Receptores de regalos (familia, amigos)
- **saved_items**: Items guardados en wishlists
- **events**: Eventos y recordatorios
- **affiliate_products**: Cache de productos afiliados
- **llm_cache**: Cache de recomendaciones LLM (Pro)

### Seguridad:

Todas las tablas tienen Row Level Security (RLS) habilitado. Los usuarios solo pueden acceder a sus propios datos.

## 🎯 Tiers y Límites

| Feature | Free | Pro | Business |
|---------|------|-----|----------|
| Receptores | 3 | Ilimitado | Ilimitado |
| Recordatorios | 10 | Ilimitado | Ilimitado |
| Recomendaciones LLM | ❌ | 50/mes | 200/mes |
| SMS | ❌ | ✅ | ✅ |
| Google Calendar | ❌ | ✅ | ✅ |
| Multi-team | ❌ | ❌ | ✅ |

## 🧪 Testing

```bash
# Tests unitarios
npm test

# Tests E2E
npm run test:e2e

# Type checking
npm run typecheck
```

## 📝 Build para Producción

```bash
npm run build
```

Los archivos optimizados estarán en `/dist`

## 🔐 Seguridad

- Todas las passwords son hasheadas con bcrypt
- Row Level Security (RLS) en todas las tablas
- JWT tokens para autenticación
- Validación de inputs en cliente y servidor
- HTTPS obligatorio en producción

## 📊 Métricas de Éxito (90 días)

- [ ] 500 usuarios registrados
- [ ] 20% retención semanal
- [ ] CTR a enlaces afiliados > 3%
- [ ] 0.5% conversión en compras

## 🤝 Contribuir

1. Fork el proyecto
2. Crea tu feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la branch (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - ver archivo LICENSE para detalles

## 🆘 Soporte

Para soporte, abre un issue en GitHub o contacta a support@giftmagic.app

---

**Desarrollado con ❤️ usando React + TypeScript + Supabase + Tailwind CSS**
