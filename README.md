# Rezepte-API Monorepo

Fullstack-Projekt mit Express/TypeScript-Backend, PostgreSQL-Datenbank und React-Frontend in einem Docker-Compose-Stack.

## Struktur

```text
.
├── backend/            # Express + TypeScript API, Dockerfile
├── frontend/           # React + Vite App (Proxy auf /api -> http://api:3000), Dockerfile
├── db-init/            # 01-schema.sql & 02-seed.sql (automatisch beim ersten DB-Start)
├── bruno/              # API-Requests für Bruno
├── docker-compose.yml  # Stack aus db, api und frontend
├── .env.example        # Vorlage für Umgebungsvariablen
└── .gitignore
```

## Start mit Docker Compose

1. `.env`-Datei anlegen (Vorlage kopieren):
```bash
cp .env.example .env
```

2. Kompletten Stack bauen und starten (DB wird automatisch über `db-init/` eingerichtet):
```bash
docker compose down -v
docker compose up --build
```

Danach laufen drei Container:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000 (Swagger-Docs unter http://localhost:3000/docs)
- **PostgreSQL:** Port `5432`

## Lokal ohne Docker entwickeln

Backend:
```bash
cd backend
npm install
npm run dev
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Endpunkte

| Methode | Pfad | Beschreibung | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` / `/status` | Server-Status | Nein |
| `GET` | `/rezepte` (oder `/recipes`) | Alle Rezepte (`?maxMinuten=20`) | Nein |
| `GET` | `/rezepte/:id` | Einzelnes Rezept inkl. Zutaten (JOIN) | Nein |
| `POST` | `/rezepte` | Neues Rezept anlegen | Nein |
| `PUT` | `/rezepte/:id` | Rezept aktualisieren | `x-api-key: geheim123` |
| `DELETE` | `/rezepte/:id` | Rezept löschen (CASCADE) | `x-api-key: geheim123` |
| `POST` | `/rezepte/:id/zutaten` | Zutat verknüpfen | `x-api-key: geheim123` |
