# 🚀 GIFTMAGIC - Guía de Deployment

## Pre-requisitos

- [ ] Node.js 18+ instalado
- [ ] Cuenta de Supabase (gratuita)
- [ ] Cuenta de SendGrid (gratuita para 100 emails/día)
- [ ] Dominio (opcional, para producción)

---

## 🔧 Setup Local (5 minutos)

### 1. Clonar e instalar

```bash
# Clonar proyecto
git clone <tu-repo-url>
cd giftmagic

# Instalar dependencias
npm install
```

### 2. Configurar Supabase

#### A. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Click "New Project"
3. Nombre: `giftmagic`
4. Región: elige la más cercana
5. Genera password (guárdala)

#### B. Obtener credenciales

En el dashboard de Supabase:
- Ve a **Settings** → **API**
- Copia:
  - `Project URL` → será tu `VITE_SUPABASE_URL`
  - `anon public` key → será tu `VITE_SUPABASE_ANON_KEY`

#### C. Aplicar migration

Opción 1 - Dashboard web:
1. Ve a **SQL Editor** en Supabase
2. Copia el contenido de `supabase/migrations/001_initial_schema.sql`
3. Pega y ejecuta "Run"

Opción 2 - CLI (si tienes Supabase CLI):
```bash
supabase link --project-ref tu-project-ref
supabase db push
```

### 3. Configurar SendGrid

1. Ve a [sendgrid.com](https://sendgrid.com)
2. Crea cuenta (100 emails/día gratis)
3. Ve a **Settings** → **API Keys**
4. Click "Create API Key"
5. Permisos: "Full Access"
6. Copia la key (solo se muestra una vez)

### 4. Configurar variables de entorno

```bash
# Copiar template
cp .env.example .env

# Editar .env con tus credenciales
nano .env  # o usa tu editor favorito
```

Rellena al menos estas obligatorias:
```env
VITE_SUPABASE_URL=https://tuproyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...tu-key-aqui
SENDGRID_API_KEY=SG.xxx...tu-key-aqui
```

### 5. Ejecutar localmente

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

---

## ☁️ Deployment a Producción

### Opción 1: Vercel (Recomendado)

#### Preparación
```bash
# Instalar Vercel CLI
npm install -g vercel

# Login
vercel login
```

#### Deploy
```bash
# Deploy a producción
vercel --prod
```

#### Configurar variables de entorno en Vercel
1. Ve a tu proyecto en [vercel.com](https://vercel.com)
2. **Settings** → **Environment Variables**
3. Añade cada variable de `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SENDGRID_API_KEY`
   - (y las opcionales que uses)

#### Re-deploy tras configurar
```bash
vercel --prod
```

---

### Opción 2: Netlify

#### Preparación
```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login
```

#### Deploy
```bash
# Inicializar
netlify init

# Build y deploy
netlify deploy --prod
```

#### Variables de entorno
1. Dashboard de Netlify
2. **Site settings** → **Environment variables**
3. Añade las mismas que en Vercel

---

### Opción 3: Cloudflare Pages

```bash
# Build local
npm run build

# Deploy carpeta dist/ manualmente
# o conecta tu repo de GitHub
```

---

## 🔐 Seguridad en Producción

### 1. Actualizar URL en Supabase

En el dashboard de Supabase:
- **Authentication** → **URL Configuration**
- Añade tu dominio de producción a:
  - Site URL: `https://tugiftmagic.com`
  - Redirect URLs: `https://tugiftmagic.com/**`

### 2. Configurar CORS (si usas API custom)

Si despliegas serverless functions:
```javascript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://tugiftmagic.com',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};
```

### 3. Rotar secrets

- Genera nuevas keys para producción
- No uses las mismas de desarrollo
- Usa secrets de Vercel/Netlify (no las expongas en código)

---

## 📧 Configurar Email Reminders (Cron Job)

### Opción A: Vercel Cron

Crear `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/send-reminders",
      "schedule": "0 9 * * *"
    }
  ]
}
```

### Opción B: Supabase Edge Functions + pg_cron

```sql
-- Programar en Supabase SQL Editor
SELECT cron.schedule(
  'send-daily-reminders',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://tugiftmagic.com/api/cron/send-reminders',
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  $$
);
```

### Opción C: GitHub Actions

Crear `.github/workflows/cron-reminders.yml`:
```yaml
name: Send Reminders
on:
  schedule:
    - cron: '0 9 * * *'

jobs:
  send:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger reminder endpoint
        run: |
          curl -X POST https://tugiftmagic.com/api/cron/send-reminders \
            -H "X-Cron-Secret: ${{ secrets.CRON_SECRET }}"
```

---

## 🧪 Verificar Deployment

### Checklist Post-Deploy

- [ ] App carga correctamente
- [ ] Puedes crear cuenta (signup)
- [ ] Puedes hacer login
- [ ] Puedes crear un receptor
- [ ] Las tablas se crean en Supabase
- [ ] RLS funciona (no ves datos de otros usuarios)
- [ ] Mock suggestions cargan
- [ ] No hay errores en consola del navegador

### Tests rápidos

```bash
# Verificar build
npm run build

# Type checking
npm run typecheck

# Lint
npm run lint
```

---

## 🐛 Troubleshooting

### Error: "Invalid API key" (Supabase)

- Verifica que copiaste la **anon** key (no la service_role)
- Chequea que no hay espacios extra
- Intenta regenerar la key

### Error: SendGrid no envía emails

- Verifica que verificaste tu email en SendGrid
- Chequea límites (100/día en plan free)
- Revisa logs en SendGrid dashboard

### Error: RLS policies bloquean acceso

- Verifica que el usuario está autenticado
- Chequea que `auth.uid()` retorna un valor
- Revisa policies en Supabase **Database** → **Policies**

### Build falla

```bash
# Limpiar cache
rm -rf node_modules dist
npm install
npm run build
```

---

## 📊 Monitoreo

### Supabase Dashboard

- **Database** → Table Editor (ver datos)
- **Authentication** → Users (usuarios registrados)
- **Storage** → (si usas archivos)
- **Logs** → (errores y queries)

### Vercel/Netlify Analytics

- Deploy logs
- Function logs (serverless)
- Performance metrics

---

## 🔄 CI/CD Automático

### GitHub + Vercel

1. Conecta tu repo a Vercel
2. Auto-deploy en cada push a `main`
3. Preview deploys en PRs

### GitHub + Netlify

1. Conecta repo en Netlify dashboard
2. Auto-deploy configurado

---

## 🚀 Próximos Pasos

Después de deploy exitoso:

1. [ ] Configurar dominio custom
2. [ ] Setup analytics (PostHog/Mixpanel)
3. [ ] Configurar Sentry para error tracking
4. [ ] Implementar backups automáticos
5. [ ] Setup staging environment
6. [ ] Configurar CDN para assets

---

## 📝 Recursos

- [Supabase Docs](https://supabase.com/docs)
- [SendGrid Docs](https://docs.sendgrid.com)
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com)

---

**¿Necesitas ayuda?** Revisa `README.md` o abre un issue en GitHub.
