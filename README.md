# Event Registration System

An event management system with an employee portal for creating and managing events, and a public portal for event registration.

## Tech Stack

- **Backend**: Node.js, Express.js, TypeScript, Sequelize ORM, MySQL, Winston, Jest, tsoa
- **Frontend**: React, TypeScript, React Router, Radix UI, Recharts, Axios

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

The application automatically creates all tables and seeds initial employee data on first run.

### 3. Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_registration
DB_USER=root
DB_PASSWORD=

# OneMap API (required for postal code validation)
# Register at: https://www.onemap.gov.sg/apidocs/register
ONEMAP_EMAIL=your_email@example.com
ONEMAP_PASSWORD=your_onemap_password

# Server
PORT=8000
NODE_ENV=development
```

---

## Running the System Locally

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Both Backend and Frontend

```bash
npm run dev
```

This starts the backend first and waits for it to be healthy before starting the frontend.

- **Backend API**: http://localhost:8000
- **Public Portal** (event registration): http://localhost:8001/
- **Employee Portal** (manage events): http://localhost:8001/admin

### Running Separately

```bash
# Backend only (port 8000)
npm run dev:backend

# Frontend only (port 8001) — requires backend to be running
npm run dev:frontend
```

---

## Seeding Initial Data

On first startup the application automatically seeds 5 employees (handlers):

- Alice Johnson
- Bob Smith
- Carol Davis
- David Wilson
- Emma Brown

To add more employees directly via MySQL:

```sql
INSERT INTO employees (uuid, name, email, createdAt, updatedAt)
VALUES (UUID(), 'New Employee', 'employee@company.com', NOW(), NOW());
```

---

## Running Tests

The test suite uses an **in-memory SQLite database** — no MySQL required for tests.

```bash
# Run all tests
npm run test

# Run with coverage report
npm run test:coverage

# Run in watch mode
npm run test:watch
```

The project targets **75%+ coverage** across branches, functions, lines, and statements.

---

## Type Checking

```bash
# Check both backend and frontend
npm run typecheck

# Backend only
npm run typecheck:backend

# Frontend only
npm run typecheck:frontend
```

---

## Building for Production

```bash
# Build backend
npm run build:backend

# Build frontend
npm run build:frontend

# Start built backend
npm run start:backend

# Preview built frontend
npm run serve:frontend
```

---

## API Endpoints

### Admin Endpoints

| Method | Endpoint                        | Description                             |
|--------|---------------------------------|-----------------------------------------|
| GET    | `/api/admin/events`             | List all events (paginated, searchable) |
| POST   | `/api/admin/events`             | Create a new event                      |
| POST   | `/api/admin/events/:uuid/trend` | Get registration trend for an event     |
| GET    | `/api/admin/handlers`           | List all handlers (employees)           |

#### `GET /api/admin/events` query params

| Param    | Type    | Description                        |
|----------|---------|------------------------------------|
| `page`   | number  | Page number (default: 1)           |
| `search` | string  | Search by name, address or handler |
| `open`   | boolean | Filter to open events only         |

### Public Endpoints

| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| GET    | `/api/public/events`   | List all open events     |
| POST   | `/api/public/register` | Register for an event    |

### HTTP Status Codes

| Code | Meaning                                                            |
|------|--------------------------------------------------------------------|
| 200  | Success                                                            |
| 400  | Expected client error (e.g. event not found, registration closed)  |
| 421  | Validation error (invalid/missing input)                           |
| 500  | Unexpected server error                                            |

---

## OneMap API Setup

Postal code validation uses the [OneMap API](https://www.onemap.gov.sg).

1. Register at: https://www.onemap.gov.sg/apidocs/register
2. Get your credentials (email + password)
3. Set `ONEMAP_EMAIL` and `ONEMAP_PASSWORD` in `backend/.env`

---

## Project Structure

```
Event-Gateway/
├── backend/
│   └── src/
│       ├── controllers/       # tsoa-decorated controllers (request/response types)
│       ├── middlewares/       # Express error handler
│       ├── migrations/        # Sequelize migrations
│       ├── models/            # Sequelize models
│       ├── repositories/      # Database query functions
│       ├── routes/            # Express route registration
│       ├── seeders/           # Initial data seeders
│       ├── services/          # Business logic (OneMap, event helpers)
│       ├── tests/             # Jest test suites
│       ├── types/             # Shared TypeScript types
│       ├── validations/       # Input validation functions
│       ├── app.ts             # Express app setup
│       └── index.ts           # Server entry point
└── frontend/
    └── src/
        ├── components/        # Reusable UI components
        ├── hooks/             # Custom React hooks
        ├── pages/             # Page components (Admin, Public, ThankYou)
        ├── routes/            # React Router setup
        └── services/          # API client (Axios)
```


## Prerequisites

- Node.js >= 18
- pnpm (`npm install -g pnpm`)
- MySQL 8.0+ or MariaDB 10.5+

---

## Database Setup

### 1. Start MySQL

Make sure MySQL (or MariaDB) is running on your machine.

```bash
# macOS with Homebrew
brew services start mysql
# or
brew services start mariadb

# Ubuntu/Debian
sudo systemctl start mysql

# Docker (alternative)
docker run -d --name mysql-event-reg \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=event_registration \
  -p 3306:3306 mysql:8.0
```

### 2. Create the Database

Connect to MySQL and create the database:

```sql
mysql -u root -p

CREATE DATABASE event_registration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'event_user'@'localhost' IDENTIFIED BY 'event_password';
GRANT ALL PRIVILEGES ON event_registration.* TO 'event_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

The application will automatically create all tables and seed initial employee data on first run.

### 3. Configure Environment Variables

Copy the example environment file and fill in your values:

```bash
cp artifacts/api-server/.env.example artifacts/api-server/.env
```

Edit `artifacts/api-server/.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_registration
DB_USER=root
DB_PASSWORD=

# OneMap API (required for postal code validation)
# Register at: https://www.onemap.gov.sg/apidocs/register
ONEMAP_EMAIL=your_email@example.com
ONEMAP_PASSWORD=your_onemap_password

# Server
PORT=8000
NODE_ENV=development
```

---

## Seeding Initial Data

The application automatically seeds 5 employees (handlers) on first startup:

- Alice Johnson
- Bob Smith
- Carol Davis
- David Wilson
- Emma Brown

If you need to add more employees, you can do so directly via MySQL:

```sql
INSERT INTO employees (uuid, name, email, createdAt, updatedAt)
VALUES (UUID(), 'New Employee', 'employee@company.com', NOW(), NOW());
```

---

## Running the System Locally

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Start the Backend API (port 8000)

```bash
pnpm --filter @workspace/api-server run dev
```

The API server starts at **http://localhost:8000**

### 3. Start the Frontend (port 8001)

In a new terminal:

```bash
PORT=8001 BASE_PATH=/ pnpm --filter @workspace/frontend run dev
```

The frontend starts at **http://localhost:8001**

- **Public Portal** (event registration): http://localhost:8001/
- **Employee Portal** (manage events): http://localhost:8001/admin

---

## Running Unit Tests

### Prerequisites

The test suite uses an **in-memory SQLite database** for isolation, so no MySQL server is required for tests.

Wait — actually the tests use Sequelize connected to the configured MySQL database. Make sure your `.env` is configured and MySQL is running before running tests.

### Run All Tests with Coverage

```bash
cd artifacts/api-server
npm run test
```

### Run Tests in Watch Mode

```bash
cd artifacts/api-server
npm run test:watch
```

### Coverage Report

The project targets 75%+ coverage across branches, functions, lines, and statements. Coverage is reported after each `pnpm run test` run.

---

## API Endpoints

### Admin Endpoints

| Method | Endpoint                        | Description                             |
| ------ | ------------------------------- | --------------------------------------- |
| GET    | `/api/admin/events`             | List all events (paginated, searchable) |
| POST   | `/api/admin/events`             | Create a new event                      |
| POST   | `/api/admin/events/:uuid/trend` | Get registration trend for an event     |
| GET    | `/api/admin/handlers`           | List all handlers (employees)           |

### Public Endpoints

| Method | Endpoint               | Description           |
| ------ | ---------------------- | --------------------- |
| GET    | `/api/public/events`   | List all open events  |
| POST   | `/api/public/register` | Register for an event |

### HTTP Status Codes

| Code | Meaning                                                            |
| ---- | ------------------------------------------------------------------ |
| 200  | Success                                                            |
| 400  | Expected client error (e.g., event not found, registration closed) |
| 421  | Validation error (invalid/missing input)                           |
| 500  | Unexpected server error                                            |

---

## OneMap API Setup

Postal code validation uses the [OneMap API](https://www.onemap.gov.sg).

1. Register at: https://www.onemap.gov.sg/apidocs/register
2. Get your credentials (email + password)
3. Set `ONEMAP_EMAIL` and `ONEMAP_PASSWORD` in your `.env` file

---

## Database Question: Supporting Registrant Particulars

To support collection of registrant particulars (name, phone number, NRIC, etc.), extend the `registrations` table by adding a `registrantParticulars` table or additional columns:

```sql
-- Option A: Additional columns on registrations table
ALTER TABLE registrations
  ADD COLUMN firstName VARCHAR(255),
  ADD COLUMN lastName VARCHAR(255),
  ADD COLUMN phoneNumber VARCHAR(20),
  ADD COLUMN nric VARCHAR(9);

-- Option B: Separate particulars table (more flexible)
CREATE TABLE registrant_particulars (
  uuid VARCHAR(36) PRIMARY KEY,
  registrationUuid VARCHAR(36) NOT NULL UNIQUE,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  phoneNumber VARCHAR(20),
  nric VARCHAR(9),
  dateOfBirth DATE,
  dietaryRequirements VARCHAR(500),
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (registrationUuid) REFERENCES registrations(uuid) ON DELETE CASCADE
);
```

Option B is recommended as it allows flexible extension without altering the core registrations table, and keeps concerns separated.

The registration form on the public portal would be extended to collect these fields, and the POST `/api/public/register` endpoint would accept and store them alongside the registration record.
