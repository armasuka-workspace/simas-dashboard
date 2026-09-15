# SIMAS Dashboard

Sistem Informasi Akademik Sekolah - Frontend Application (Nuxt 3)

## 🎯 Overview

SIMAS is a comprehensive school academic management system featuring:
- **Dual Authentication** - Guru (Teacher) and Admin Sekolah (School Admin) roles
- **Split-screen Login** - Modern design with visual branding
- **Responsive Design** - Works on desktop and mobile
- **Role-based Access** - Protected routes with middleware

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Nuxt 3** | Vue 3 framework with SSR |
| **TypeScript** | Type-safe development |
| **CSS Variables** | Design system tokens |
| **Docker** | Containerization |

## 📁 Project Structure

```
simas-dashboard/
├── app/
│   ├── assets/
│   │   ├── css/
│   │   │   └── variables.css     # Design tokens & base styles
│   │   ├── icons/               # SVG icons (dev only)
│   │   └── images/              # Static images (dev only)
│   │
│   ├── components/
│   │   ├── auth/
│   │   │   └── RoleSwitcher.vue # Guru/Admin role tabs
│   │   └── ui/
│   │       ├── Badge.vue        # Status badge
│   │       ├── Button.vue       # Button with variants
│   │       ├── Checkbox.vue     # Custom checkbox
│   │       ├── TextInput.vue    # Text/email input
│   │       └── PasswordInput.vue # Password with toggle
│   │
│   ├── composables/
│   │   └── useAuth.ts          # Auth state & API integration
│   │
│   ├── middleware/
│   │   └── auth.ts             # Route protection
│   │
│   └── pages/
│       ├── auth/
│       │   └── login.vue       # Fullscreen login page
│       ├── dashboard.vue        # Protected dashboard
│       └── index.vue           # Redirect to login/dashboard
│
├── public/
│   ├── icons/                  # Production SVG icons
│   └── images/                 # Production images
│
├── .env.example                # Environment template
├── Dockerfile                  # Production build
├── docker-compose.yml          # Full stack deployment
└── nuxt.config.ts             # Nuxt configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm 10+ or Docker

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f frontend

# Stop services
docker-compose down
```

## 🔌 API Integration

The frontend integrates with Go backend at `${API_BASE_URL}`:

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login/guru` | Teacher login |
| POST | `/api/v1/auth/login/admin` | Admin login |
| GET | `/api/v1/auth/me` | Get current user |

### Login Request/Response

**Teacher (Guru):**
```json
POST /api/v1/auth/login/guru
{
  "nuptk": "121319391301039105",
  "password": "secret",
  "remember_me": true
}
```

**Admin Sekolah:**
```json
POST /api/v1/auth/login/admin
{
  "email": "admin@sekolah.sch.id",
  "password": "secret",
  "remember_me": true
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@sekolah.sch.id",
    "role": "guru"
  }
}
```

## 🎨 Design System

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Primary | `#049787` | Buttons, links, accents |
| Heading | `#08201d` | Headings, dark text |
| Text | `#4f625f` | Body text |
| Background | `#f3f7f8` | Page background |
| Error | `#d64545` | Error states |

### Typography

- **Font:** Plus Jakarta Sans
- **Weights:** 400, 500, 600, 700, 800

### Spacing Scale

`4px` base unit: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run dev:host` | Dev server with network access |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run clean` | Remove build artifacts |

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| frontend | 3000 | Nuxt 3 application |
| backend | 8080 | Go API server |
| db | 5432 | PostgreSQL database |
| cache | 6379 | Redis cache |

## 📝 Environment Variables

```bash
# API
NUXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
NUXT_PUBLIC_APP_URL=http://localhost:3000

# Ports
FRONTEND_PORT=3000
BACKEND_PORT=8080
POSTGRES_PORT=5432
REDIS_PORT=6379

# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=simas

# Security
JWT_SECRET=your-secure-secret
```

## 🔒 Security

- Non-root user in Docker containers
- Health checks for all services
- CORS configuration
- JWT token authentication

## 📄 License

MIT - SIMAS Project
