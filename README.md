# Unsere Familienrezepte PWA

Eine Progressive Web App (PWA) zur Verwaltung und Anzeige von Familienrezepten.

## Features

- 📱 **Mobile First:** Optimiert für Smartphones und Tablets.
- ⚡ **Schnell:** React + Vite Frontend.
- 🥘 **Rezept-Verwaltung:** Anlegen, Bearbeiten, Löschen von Rezepten.
- 📷 **Bilder:** Upload von Rezeptfotos.
- 🔍 **Suche & Filter:** Finden von Rezepten nach Kategorien und Tags.
- 📦 **PWA:** Installierbar auf dem Homescreen.

## Tech Stack

- **Frontend:** React, Vite, MUI, React Router
- **Backend:** PHP (Vanilla), PDO, MySQL

## Installation & Setup

### 1. Datenbank

1. Erstelle eine MySQL Datenbank (z.B. `unsere_rezepte`).
2. Importiere `database/schema.sql`.
3. (Optional) Importiere `database/seed.sql` für Testdaten.

### 2. Backend (API)

1. Kopiere den Inhalt von `backend/` auf deinen Webserver (z.B. in `/api` oder `/rezepte/api`).
2. Passe `backend/api/config.php` an deine Datenbank-Zugangsdaten an.
3. Stelle sicher, dass der Ordner `backend/uploads/recipes/` existiert und beschreibbar ist (chmod 777 oder www-data User).

### 3. Frontend

1. Installiere Abhängigkeiten:
   ```bash
   cd frontend
   npm install
   ```
2. Lokale Entwicklung:
   ```bash
   npm run dev
   ```
   (Passe ggf. `VITE_API_URL` in `.env` oder `src/api/client.js` an).

## Deployment

### Build erstellen

```bash
cd frontend
npm run build
```

### Upload

1. Lade den Inhalt von `frontend/dist/` in das Web-Verzeichnis (z.B. `/public_html/rezepte/`).
2. Lade den Ordner `backend/api/` nach `/public_html/rezepte/api/` hoch.
3. Erstelle den Ordner `/public_html/rezepte/uploads/recipes/`.

Struktur auf dem Server:

```
/rezepte/
├── index.html
├── assets/
├── .htaccess (Frontend Routing)
├── api/
│   ├── index.php
│   ├── config.php
│   └── ...
└── uploads/
    └── recipes/
```

## Lizenz

Privat / MIT
