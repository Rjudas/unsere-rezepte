# Rezept-PWA Projekt-Briefing für Claude Code

## Projektziel

Entwicklung einer Progressive Web App (PWA) zur Verwaltung und Anzeige von Familienrezepten. Die Anwendung soll auf mobilen Geräten und Desktop nutzbar sein und auf Standard-Webhosting (All-Inkl. oder Strato) laufen.

## Technischer Stack

### Frontend

- **Framework:** React mit Vite
- **UI-Library:** Material-UI oder Tailwind CSS (Empfehlung: Material-UI für schnellere Entwicklung)
- **PWA-Features:** Manifest + Service Worker
- **Build-Tool:** Vite
- **State Management:** React Hooks (Context API bei Bedarf)

### Backend

- **Sprache:** PHP (kompatibel mit Standard-Webhosting)
- **API-Stil:** REST API
- **Framework:** Vanilla PHP oder Slim Framework für Routing
- **Authentifizierung:** API-Key im Header oder .htaccess Basic Auth für Admin-Bereich

### Datenbank

- **System:** MySQL
- **Hosting:** Strato oder All-Inkl. Hosting-Paket

### Deployment

- **Repository:** GitHub
- **Deployment-Optionen:**
  - GitHub Actions mit FTP-Upload
  - Manuell via FileZilla (npm run build + FTP-Upload)

## Datenmodell

### Rezept (recipes)

- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `name` (VARCHAR(255), NOT NULL)
- `category` (ENUM: 'Frühstück', 'Mittag', 'Abendessen')
- `portions` (INT)
- `prep_time` (INT, Minuten)
- `image_path` (VARCHAR(500))
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Nährwerte (direkt in recipes-Tabelle)

- `calories` (INT)
- `protein` (DECIMAL(5,2), Gramm)
- `fat` (DECIMAL(5,2), Gramm)
- `carbs` (DECIMAL(5,2), Gramm)

### Tags (tags)

- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `name` (VARCHAR(100), UNIQUE)

Vordefinierte Tags:

- ToGo
- Vegetarisch
- Vegan
- Glutenfrei
- Schnell (< 30min)
- Meal Prep

### Rezept-Tags Verknüpfung (recipe_tags)

- `recipe_id` (INT, FOREIGN KEY)
- `tag_id` (INT, FOREIGN KEY)
- PRIMARY KEY (recipe_id, tag_id)

### Zutaten (ingredients)

- `id` (INT, PRIMARY KEY, AUTO_INCREMENT)
- `recipe_id` (INT, FOREIGN KEY)
- `amount` (DECIMAL(10,2))
- `unit` (VARCHAR(50), z.B. 'g', 'ml', 'Stück', 'TL', 'EL')
- `ingredient` (VARCHAR(255), z.B. 'Mehl', 'Milch')
- `order` (INT, für Sortierung)

## Funktionale Anforderungen

### Admin-Interface (Rezepte verwalten)

1. **Rezept anlegen**
   - Formular mit allen Feldern
   - Bild-Upload (max. 1 Bild pro Rezept, empf. max 2MB)
   - Dynamisches Hinzufügen von Zutaten
   - Multi-Select für Tags
   - Validierung aller Pflichtfelder

2. **Rezept bearbeiten**
   - Vorausgefülltes Formular
   - Bild austauschen oder entfernen
   - Zutaten hinzufügen/entfernen/neu sortieren

3. **Rezept löschen**
   - Bestätigungs-Dialog
   - Kaskadierendes Löschen (Zutaten, Tag-Verknüpfungen)

### User-Interface (Rezepte anzeigen)

1. **Rezept-Übersicht**
   - Grid-Layout mit Bildern
   - Filter nach Kategorie
   - Filter nach Tags (Multi-Select)
   - Suchfunktion (Name, Zutaten)
   - Responsive Design (Grid passt sich an Bildschirmgröße an)

2. **Rezept-Detailansicht**
   - Großes Bild
   - Alle Rezeptinformationen übersichtlich dargestellt
   - Zutaten-Liste
   - Nährwerte
   - Zurück-Navigation

3. **PWA-Features**
   - Installierbar auf Homescreen
   - App-ähnliches Gefühl (keine Browser-UI)
   - Responsive für Mobile & Desktop

## API-Endpoints

### Öffentliche Endpoints (Read-Only)

- `GET /api/recipes` - Alle Rezepte (mit optionalen Filtern)
- `GET /api/recipes/{id}` - Einzelnes Rezept mit allen Details
- `GET /api/tags` - Alle verfügbaren Tags
- `GET /api/categories` - Alle Kategorien

### Admin-Endpoints (mit Authentifizierung)

- `POST /api/recipes` - Neues Rezept anlegen
- `PUT /api/recipes/{id}` - Rezept aktualisieren
- `DELETE /api/recipes/{id}` - Rezept löschen
- `POST /api/recipes/{id}/image` - Bild hochladen

## Dateistruktur auf dem Server

```
/public_html/rezepte/
├── index.html              # React Build Entry Point
├── manifest.json           # PWA Manifest
├── assets/                 # JS, CSS vom Vite Build
│   ├── index-[hash].js
│   └── index-[hash].css
├── api/                    # PHP Backend
│   ├── index.php          # Router/Entry Point
│   ├── config.php         # DB-Konfiguration
│   ├── recipes.php        # Rezept-Endpoints
│   ├── upload.php         # Image Upload Handler
│   └── .htaccess          # URL Rewriting für Clean URLs
├── uploads/               # Rezept-Bilder
│   └── recipes/
└── .htaccess              # Haupt-Konfiguration
```

## Sicherheitsanforderungen

1. **API-Schutz:**
   - API-Key für Admin-Endpoints (im Header: `X-API-Key`)
   - Alternativ: .htaccess Basic Auth für /api/admin/\*

2. **Bild-Upload:**
   - Dateityp-Validierung (nur JPG, PNG, WebP)
   - Größenbeschränkung (max 2MB)
   - Dateinamen sanitizen
   - Umbenennen nach Upload (z.B. recipe-{id}-{timestamp}.jpg)

3. **SQL-Injection-Schutz:**
   - Prepared Statements für alle DB-Queries
   - Input-Validierung

4. **XSS-Schutz:**
   - Output-Escaping im Frontend
   - Content-Security-Policy Header

## Deployment-Strategie

### Option A: GitHub Actions (empfohlen)

```yaml
# .github/workflows/deploy.yml
- Build React App (npm run build)
- FTP-Upload zu All-Inkl/Strato
- Umgebungsvariablen für API-Key und DB-Credentials
```

### Option B: Manuell

1. Lokal: `npm run build`
2. Via FileZilla: `dist/` Inhalt nach `/public_html/rezepte/` hochladen
3. API-Dateien separat hochladen

## Entwicklungsphasen

### Phase 1: Setup & Datenbank

- [ ] GitHub Repository erstellen
- [ ] MySQL-Datenbank anlegen
- [ ] Tabellen-Schema erstellen
- [ ] Seed-Daten (Tags, Beispiel-Rezepte)

### Phase 2: Backend-API

- [ ] PHP-API-Struktur aufsetzen
- [ ] CRUD-Endpoints implementieren
- [ ] Bild-Upload-Funktionalität
- [ ] API-Testing

### Phase 3: Frontend-Basis

- [ ] React-Projekt mit Vite aufsetzen
- [ ] Routing einrichten
- [ ] API-Integration (Fetch/Axios)
- [ ] Grundlegendes Layout

### Phase 4: Admin-Interface

- [ ] Rezept-Formular
- [ ] Bild-Upload UI
- [ ] Zutaten-Editor (dynamisch)
- [ ] Tag-Auswahl

### Phase 5: User-Interface

- [ ] Rezept-Grid/Liste
- [ ] Filter & Suche
- [ ] Detailansicht
- [ ] Responsive Design

### Phase 6: PWA-Features

- [ ] Manifest.json konfigurieren
- [ ] Service Worker einrichten
- [ ] Icons generieren
- [ ] Testing auf Mobile

### Phase 7: Deployment

- [ ] .htaccess konfigurieren
- [ ] Build-Prozess testen
- [ ] FTP/GitHub Actions Setup
- [ ] Live-Deployment

## Nicht-funktionale Anforderungen

- **Performance:** Ladezeit < 3 Sekunden
- **Browser-Support:** Moderne Browser (Chrome, Firefox, Safari, Edge - letzte 2 Versionen)
- **Mobile-First:** Primär für Mobile optimiert
- **Bildoptimierung:** Automatische Komprimierung beim Upload
- **Datenmenge:** Ausgelegt für ~100 Rezepte

## Konfigurationsdateien

### .env (für lokale Entwicklung)

```
VITE_API_URL=http://localhost/rezepte/api
VITE_API_KEY=your-secure-api-key
```

### config.php (auf Server)

```php
<?php
define('DB_HOST', 'localhost');
define('DB_NAME', 'your_database');
define('DB_USER', 'your_user');
define('DB_PASS', 'your_password');
define('API_KEY', 'your-secure-api-key');
define('UPLOAD_DIR', __DIR__ . '/../uploads/recipes/');
```

## Besondere Hinweise für Claude Code

1. **Hosting-Beschränkungen beachten:**
   - Kein SSH bei kleinen Paketen (ggf. upgrade zu All-Inkl mit SSH)
   - Nur Standard-PHP verfügbar (keine Node.js auf Server)
   - FTP-Zugang für Deployment

2. **Familie teilt Zugang:**
   - Keine User-Verwaltung nötig
   - Ein API-Key für Admin-Zugriff
   - Public Read-Access für alle

3. **Offline-Funktionalität:**
   - Erstmal NICHT implementieren
   - Kann später als Enhancement hinzugefügt werden

4. **Erweiterbarkeit:**
   - Code so strukturieren, dass später Features wie Einkaufslisten, Meal Planning, Bewertungen hinzugefügt werden können

## Erwartetes Deliverable

Ein vollständiges, funktionstüchtiges Starter-Projekt mit:

- Vollständiger Datenbank-Schema (SQL-Datei)
- Funktionierender PHP-REST-API
- React-Frontend mit allen Basis-Features
- README mit Setup-Anleitung
- Deployment-Dokumentation
- Beispiel-.env-Dateien

---

**Projekt-Priorität:** Simplicity over Features - lieber ein schlankes, stabiles System als überladene Funktionalität.

**Zielgruppe:** Familie (technisch nicht versiert) - daher intuitive, einfache Bedienung wichtig.
