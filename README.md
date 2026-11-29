# Rezepte-API 🍳

Ein RESTful Express-Server in TypeScript zur Verwaltung von Kochrezepten mit echter PostgreSQL-Datenbank.

## Features

- **Schichtenarchitektur:** Router → Controller → Service → Repository → PostgreSQL
- **Datenbank & n:m-Beziehung:** Rezepte, Zutaten und `rezept_zutaten` (Zwischentabelle mit Mengen und `ON DELETE CASCADE`)
- **CRUD-Operationen:** Rezepte abrufen, filtern, anlegen, aktualisieren und löschen
- **Detail-Ansicht mit JOIN:** `GET /recipes/:id` lädt Rezept inklusive Zutaten per JOIN
- **Sicherheit:** Parametrisierte SQL-Queries gegen SQL-Injection (`$1, $2, ...`)
- **Connection Pool:** Singleton PostgreSQL Connection Pool via `pg` und `dotenv`
- **Docker Compose:** Lokale Datenbankumgebung mit persistentem Volume (`pgdata`)
- **Authentifizierung:** Geschützte Aktionen (Löschen, Aktualisieren, Zutaten hinzufügen) über `x-api-key`-Header
- **Fehlerbehandlung:** Eigene Domain-Errors (`RecipeNotFoundError`, `ValidationError`) und globale Error-Middleware
- **Logging:** Middleware mit HTTP-Methode, Pfad, Statuscode und Dauer

---

## Installation & Start

1. Abhängigkeiten installieren:
```bash
npm install
```

2. Umgebungsvariablen anlegen:
Kopiere `.env.example` nach `.env`:
```bash
cp .env.example .env
```

3. PostgreSQL-Container via Docker Compose starten:
```bash
docker compose up -d
```

4. Datenbankschema einspielen:
```bash
docker compose exec -T db psql -U admin -d syntax_db < schema.sql
```

5. Entwicklungsserver starten:
```bash
npm run dev
```

6. TypeScript Typencheck ausführen:
```bash
npm run typecheck
```

---

## Bruno Collection

Die vorgefertigten API-Requests befinden sich im Ordner `bruno/`.
In Bruno einfach auf **Open Collection** klicken und den Ordner `bruno/` des Projekts öffnen.

---

## Endpunkte

| Methode | Pfad | Beschreibung | Auth nötig? |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Begrüßungstext | Nein |
| `GET` | `/health` | Server-Status (`{ "status": "ok" }`) | Nein |
| `GET` | `/recipes` | Alle Rezepte (Filterbar mit `?maxMinuten=20`) | Nein |
| `GET` | `/recipes/:id` | Einzelnes Rezept nach ID inkl. Zutaten | Nein |
| `POST` | `/recipes` | Neues Rezept anlegen (JSON Body) | Nein |
| `PUT` | `/recipes/:id` | Rezept aktualisieren | Ja (`x-api-key: geheim123`) |
| `DELETE` | `/recipes/:id` | Rezept löschen | Ja (`x-api-key: geheim123`) |
| `POST` | `/recipes/:id/zutaten` | Zutat zu Rezept hinzufügen | Ja (`x-api-key: geheim123`) |
| `GET` | `/crash` | Test-Route für Fehlerbehandlung | Nein |

---

## Beispiel-Requests

### Rezept anlegen (POST `/recipes`)
```json
{
  "titel": "Pancakes",
  "minuten": 15,
  "portionen": 3,
  "vegetarisch": true
}
```

### Zutat hinzufügen (POST `/recipes/1/zutaten`)
Header: `x-api-key: geheim123`
```json
{
  "zutatId": 1,
  "menge": "250 g"
}
```

### Rezept löschen (DELETE `/recipes/1`)
Header: `x-api-key: geheim123`
