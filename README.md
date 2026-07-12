# Event Registration System

An event management system with an **Employee Portal** for creating and managing events, and a **Public Portal** for attendee registration.

---

## Tech Stack

| Layer    | Technologies                                                               |
| -------- | -------------------------------------------------------------------------- |
| Backend  | Node.js, Express.js, TypeScript, Sequelize ORM, MySQL, Winston, Jest, tsoa |
| Frontend | React, TypeScript, React Router, styled-components, Recharts, Axios        |

---

## Prerequisites

- Node.js >= 18
- npm >= 9
- MySQL 8.0+ or MariaDB 10.5+

---

## Database Setup

### 1. Start MySQL

```bash
# macOS with Homebrew
brew services start mysql

# Ubuntu/Debian
sudo systemctl start mysql

# Docker (alternative)
docker run -d --name mysql-event-reg \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=event_registration \
  -p 3306:3306 mysql:8.0
```

### 2. Create the Database

```sql
mysql -u root -p

CREATE DATABASE event_registration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'event_user'@'localhost' IDENTIFIED BY 'event_password';
GRANT ALL PRIVILEGES ON event_registration.* TO 'event_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Tables and seed data are created automatically on first startup.

### 3. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp backend/.env.example backend/.env
```

Then edit `backend/.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_registration
DB_USER=root
DB_PASSWORD=

# OneMap API (required for postal code → address lookup)
# Register at: https://www.onemap.gov.sg/apidocs/register
ONEMAP_EMAIL=your_email@example.com
ONEMAP_PASSWORD=your_onemap_password

# Server
PORT=8000
NODE_ENV=development
```

---

## Running the System

### Install Dependencies

```bash
npm install
```

### Start Both Services

```bash
npm run dev
```

The backend starts first; the frontend waits until `GET /api/healthz` returns 200 before booting.

| Service         | URL                         |
| --------------- | --------------------------- |
| Backend API     | http://localhost:8000       |
| Public Portal   | http://localhost:8001/      |
| Employee Portal | http://localhost:8001/admin |

### Run Separately

```bash
npm run dev:backend    # backend only  (port 8000)
npm run dev:frontend   # frontend only (port 8001)
```

---

## Running Tests

Tests use an **in-memory SQLite database** — no MySQL required.

```bash
npm run test            # run all tests
npm run test:coverage   # with coverage report
npm run test:watch      # watch mode
```

Coverage target: **75%+** across statements, branches, functions and lines.

---

## Type Checking

```bash
npm run typecheck            # both services
npm run typecheck:backend
npm run typecheck:frontend
```

---

## Building for Production

```bash
npm run build:backend    # compile TypeScript → dist/
npm run build:frontend   # Vite production build

npm run start:backend    # serve compiled backend
npm run serve:frontend   # preview production frontend
```

---

## API Endpoints

### Admin — Events

| Method | Endpoint                        | Description                            |
| ------ | ------------------------------- | -------------------------------------- |
| GET    | `/api/admin/events`             | List events (paginated, searchable)    |
| POST   | `/api/admin/events`             | Create a new event                     |
| PUT    | `/api/admin/events/:uuid`       | Update event (only if 0 registrations) |
| POST   | `/api/admin/events/:uuid/close` | Close event (sets deadline to now)     |
| DELETE | `/api/admin/events/:uuid`       | Delete event (only if 0 registrations) |
| POST   | `/api/admin/events/:uuid/trend` | Registration trend data for an event   |

#### `GET /api/admin/events` query parameters

| Param    | Type    | Description                                      |
| -------- | ------- | ------------------------------------------------ |
| `page`   | number  | Page number (default: 1)                         |
| `search` | string  | Search by name, address or handler (min 2 chars) |
| `open`   | boolean | Filter to open events only                       |

### Admin — Handlers

| Method | Endpoint              | Description                |
| ------ | --------------------- | -------------------------- |
| GET    | `/api/admin/handlers` | List all admins/handlers   |
| POST   | `/api/admin/handlers` | Create a new admin/handler |

### Public

| Method | Endpoint               | Description                                            |
| ------ | ---------------------- | ------------------------------------------------------ |
| GET    | `/api/public/events`   | List open events (deadline future, capacity available) |
| POST   | `/api/public/register` | Register an attendee for an event                      |

### HTTP Status Codes

| Code | Meaning                                                                      |
| ---- | ---------------------------------------------------------------------------- |
| 200  | Success                                                                      |
| 400  | Client error (event not found, registration closed, has registrations, etc.) |
| 421  | Validation error (invalid or missing input fields)                           |
| 500  | Unexpected server error                                                      |

---

## Registration Validation

The following rules are enforced when registering for an event:

| Rule                              | Description                                                        |
| --------------------------------- | ------------------------------------------------------------------ |
| Valid email format                | Must be a properly formatted email address                         |
| Email unique per event            | Case-insensitive; duplicate registrations are rejected             |
| Event exists                      | The provided `eventUuid` must match a known event                  |
| Event still open                  | The event's date/time must not have passed                         |
| Registration deadline not reached | The registration deadline must be in the future                    |
| Capacity not reached              | Registration count must be below the event capacity                |
| Transaction                       | Registration numbers are assigned atomically (sequential, no gaps) |

---

## Employee Portal Features

- **Live search** — filters by event name, address or handler as you type (triggers after 2+ characters)
- **Open events filter** — checkbox to show only events still accepting registrations
- **Pagination** — 10 events per page
- **Create Event** — form with OneMap postal code validation, capacity, deadline and handler assignment
- **Edit Event** — pre-populated form; only available for events with 0 registrations; skips OneMap round-trip if postal code is unchanged; no-op if nothing changed
- **Close Event** — immediately closes registration by setting the deadline to the past
- **Delete Event** — permanently removes an event; only available for events with 0 registrations
- **Create Admin** — add a new handler/employee with name and email
- **Registration Trend** — line chart showing cumulative and daily new registrations over time
- **Actions menu (⋯)** — per-row kebab menu with: Trend, Edit, Close, Delete

---

## OneMap API Setup

Postal codes are validated and resolved to full addresses using the [OneMap API](https://www.onemap.gov.sg).

1. Register at https://www.onemap.gov.sg/apidocs/register
2. Set `ONEMAP_EMAIL` and `ONEMAP_PASSWORD` in `backend/.env`

---

## Seeding Initial Data

Five handlers are seeded automatically on first startup:

- Alice Johnson
- Bob Smith
- Carol Davis
- David Wilson
- Emma Brown

Additional admins can be created through the **Employee Portal → Create Admin** button, or directly via SQL:

```sql
INSERT INTO employees (uuid, name, email, createdAt, updatedAt)
VALUES (UUID(), 'New Employee', 'employee@company.com', NOW(), NOW());
```

---

## Project Structure

```
Event-Gateway/
├── package.json                   # root scripts (dev, test, build)
├── backend/
│   ├── jest.config.js
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts                 # Express app setup
│       ├── index.ts               # server entry point
│       ├── controllers/
│       │   ├── AdminController.ts # tsoa-decorated admin controllers
│       │   └── PublicController.ts
│       ├── middlewares/
│       │   └── errorHandler.ts    # AppError, ValidationError, ClientError
│       ├── migrations/            # Sequelize schema migrations
│       ├── models/                # Sequelize models (Employee, Event, Registration)
│       ├── repositories/          # Database query functions
│       ├── routes/
│       │   └── index.ts           # Express route registration shim
│       ├── seeders/               # Initial employee seed data
│       ├── services/
│       │   ├── adminEventService.ts   # Event CRUD + trend business logic
│       │   ├── registrationService.ts # Public listing + registration logic
│       │   ├── eventService.ts        # Shared event helpers
│       │   └── onemapService.ts       # OneMap postal code validation
│       ├── tests/                 # Jest test suites (SQLite in-memory)
│       ├── types/                 # Shared TypeScript interfaces
│       ├── utils/                 # isValidEmail helper
│       └── validations/           # Input validation functions
└── frontend/
    └── src/
        ├── components/
        │   ├── ActionMenu.tsx         # ⋯ kebab dropdown (portal-based)
        │   ├── ConfirmModal.tsx       # Reusable confirm/info overlay
        │   ├── CreateEventModal.tsx
        │   ├── CreateHandlerModal.tsx
        │   ├── EditEventModal.tsx
        │   └── TrendModal.tsx
        ├── hooks/
        │   └── useApi.ts              # React Query hooks
        ├── pages/
        │   ├── Admin.tsx              # Employee portal
        │   └── Public.tsx             # Public registration portal
        ├── routes/
        │   └── AppRoutes.tsx
        └── services/
            └── api.ts                 # Axios API client
```
