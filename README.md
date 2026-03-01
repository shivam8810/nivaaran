# CivicPulse - AI-Powered Civic Issue Reporting Platform

A full-stack platform connecting citizens with government authorities through AI-powered issue reporting, tracking, and transparency.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CivicPulse Platform                │
├──────────────┬──────────────┬──────────────────────-─┤
│  Frontend    │   Backend    │   AI Microservice       │
│  Next.js 14  │  Express.js  │   FastAPI (Python)      │
│  TypeScript  │  TypeScript  │   scikit-learn, NLP     │
│  Tailwind    │  Prisma ORM  │                         │
│  Leaflet     │  PostgreSQL  │                         │
│  Socket.io   │  Socket.io   │                         │
│  Recharts    │  JWT Auth    │                         │
└──────────────┴──────────────┴─────────────────────────┘
```

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- Python 3.11+

### 1. Environment Setup
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 2. Start with Docker
```bash
docker-compose up -d
```

### 3. Run Migrations & Seed
```bash
cd backend
npm run db:migrate
npm run db:seed
```

### 4. Access the Platform
- Citizen App: http://localhost:3000/citizen
- Authority Dashboard: http://localhost:3000/authority
- Public Portal: http://localhost:3000/public-portal
- API: http://localhost:4000
- AI Service: http://localhost:8000
- MinIO Console: http://localhost:9001

## Test Accounts
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@civic.gov | admin123 |
| Officer | kim@civic.gov | officer123 |
| Citizen | john@example.com | citizen123 |

## API Endpoints

### Auth
- `POST /api/auth/register` — Register citizen
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Issues
- `GET /api/issues` — List issues (public, with filters)
- `POST /api/issues` — Create issue (auth required)
- `GET /api/issues/:id` — Get issue details
- `PATCH /api/issues/:id/status` — Update status (officer/admin)
- `PATCH /api/issues/:id/assign` — Assign issue (officer/admin)
- `GET /api/issues/user/my` — My issues (citizen)

### Comments & Votes
- `POST /api/comments` — Add comment
- `POST /api/votes` — Toggle vote

### Analytics
- `GET /api/analytics/overview` — Platform overview stats
- `GET /api/analytics/hotspots` — Geographic hotspots
- `GET /api/analytics/department-scores` — Department KPIs

### AI Service (Python FastAPI)
- `POST /classify-image` — Image classification
- `POST /analyze-text` — NLP text analysis
- `POST /priority-score` — AI priority scoring
- `POST /duplicate-check` — Duplicate detection
- `GET /hotspots` — Predictive hotspot analysis

## Key Features

### Citizen App
- Report issues with photos in under 30 seconds
- AI auto-categorizes and suggests severity
- Real-time status tracking via WebSockets
- Issue voting and community validation
- Civic score gamification
- Push notifications

### Authority Dashboard
- Priority-sorted issue queue
- One-click status updates with notes
- Officer assignment and routing
- Analytics with weekly trends and charts
- Department performance scorecards
- Resolution proof upload

### Public Transparency Portal
- Live issue map with filtering
- Department efficiency scorecards
- Resolution statistics
- Open data access

### AI Features
- Image classification for automatic categorization
- NLP text analysis for urgency detection
- Multi-factor priority scoring (severity + density + time)
- TF-IDF duplicate detection with geo-proximity
- Predictive hotspot analysis

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| State | Zustand, TanStack Query |
| Maps | Leaflet / React-Leaflet |
| Charts | Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + Role-Based Access Control |
| Storage | MinIO (S3-compatible) |
| Realtime | Socket.io WebSockets |
| AI | Python FastAPI, scikit-learn |
| Deployment | Docker + Docker Compose |

## Security
- JWT authentication with 7-day expiry
- Role-based authorization (CITIZEN/OFFICER/ADMIN)
- Rate limiting: 100 req/15min per IP
- Input validation via express-validator
- Helmet.js security headers
- File type validation for uploads
- SQL injection prevention via Prisma
