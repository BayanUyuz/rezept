# Rezepte-API 🍳

Ein modularer, RESTful Express-Server in TypeScript zur Verwaltung von Kochrezepten und Zutaten mit PostgreSQL-Datenbank und Swagger-Dokumentation.

---

## 🏛️ Projektstruktur

Die Struktur folgt der professionellen Feature-Architektur:

```text
rezepte-api/
├── db/
│   └── schema.sql            # Datenbankschema (n:m Beziehung, Indizes & Seed-Daten)
├── bruno/                    # Vorgefertigte Bruno API-Collection (16 geordnete Requests)
├── api/
│   └── index.ts              # Vercel Serverless Entrypoint (export default app)
├── src/
│   ├── recipes/              # Rezepte-Feature-Modul
│   │   ├── recipes.router.ts     # Routen & OpenAPI / Swagger Dokumentation
│   │   ├── recipes.controller.ts # Request-Handling & Response-Logik
│   │   ├── recipes.service.ts    # Validierung & Business-Logik
│   │   ├── recipes.repo.ts       # Parametrisierte SQL-Queries
│   │   └── recipes.errors.ts     # Domain-Fehlerklassen & Modul-Error-Handler
│   ├── middlewares/
│   │   ├── checkApiKey.ts        # Authentifizierung (x-api-key & apiKey Query)
│   │   └── logger.ts             # Request-Logging mit Zeitmessung (ms)
│   ├── utils/
│   │   ├── pool.postgres.ts      # Singleton PostgreSQL Connection Pool
│   │   └── sendSuccess.ts        # Einheitlicher Response-Helper
│   ├── app.ts                # Express App, Swagger (/docs), Morgan & Fehler-Middleware
│   └── server.ts             # Serverstart auf PORT 3000 mit Graceful Shutdown
├── docker-compose.yaml       # PostgreSQL 15 Container & persistentes Volume
├── .env.example              # Vorlage für Umgebungsvariablen
├── tsconfig.json             # TypeScript-Konfiguration
└── vercel.json               # Vercel-Konfiguration
```

---

## 🚀 Installation & Start

1. **Abhängigkeiten installieren:**
   ```bash
   npm install
   ```

2. **Umgebungsvariablen anlegen:**
   Erstelle eine `.env`-Datei (oder kopiere `.env.example`):
   ```bash
   cp .env.example .env
   ```

3. **Datenbank via Docker starten:**
   ```bash
   docker compose up -d
   ```

4. **Schema & Beispieldaten einspielen:**
   ```bash
   docker compose exec -T db psql -U admin -d syntax_db < db/schema.sql
   ```

5. **Entwicklungsserver starten:**
   ```bash
   npm run dev
   ```

6. **Interaktive Swagger-Dokumentation öffnen:**  
   Im Browser unter: [http://localhost:3000/docs](http://localhost:3000/docs)

---

## 📬 Bruno Collection

Im Ordner `bruno/` liegt eine vollständige, durchnummerierte Collection für Bruno:
1. Bruno öffnen.
2. Auf **Open Collection** klicken und den Ordner `bruno/` auswählen.
3. Alle 16 Endpunkte (GET, POST, PUT, DELETE, Fehlerfälle 400/401/404/500) direkt per Klick ausführen.

---

## 📋 Endpunkte im Überblick

| Methode | Pfad | Beschreibung | Authentifizierung |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Begrüßungstext | Nein |
| `GET` | `/health` | Health-Check (`{ "status": "ok" }`) | Nein |
| `GET` | `/status` | Server-Status | Nein |
| `GET` | `/date` | DB-Smoke-Test (`SELECT NOW()`) | Nein |
| `GET` | `/recipes` | Alle Rezepte (Filterbar: `?maxMinuten=20`) | Nein |
| `GET` | `/recipes/search` | Rezepte nach Titel suchen (`?query=...`) | Nein |
| `GET` | `/recipes/:id` | Einzelnes Rezept inkl. Zutaten (JOIN) | Nein |
| `POST` | `/recipes` | Neues Rezept anlegen | Nein |
| `PUT` | `/recipes/:id` | Rezept aktualisieren | Ja (`x-api-key: geheim123`) |
| `DELETE` | `/recipes/:id` | Rezept löschen (CASCADE) | Ja (`x-api-key: geheim123`) |
| `POST` | `/recipes/:id/zutaten` | Zutat zu Rezept hinzufügen | Ja (`x-api-key: geheim123`) |
| `GET` | `/crash` | Test-Route für 500-Fehlerbehandlung | Nein |
