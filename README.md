# 💸 Mini Expense Manager

A full-stack expense tracking application with automatic categorization, anomaly detection, and a visual dashboard.

## Tech Stack

| Layer      | Technology                     |
|------------|--------------------------------|
| Frontend   | React 18 + TypeScript (Vite)   |
| Backend    | Java 17 + Spring Boot 3.2      |
| Database   | PostgreSQL 16                  |
| Deployment | Docker + Docker Compose        |

---

## 🚀 Quick Start (Docker)

**Prerequisites:** [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)

```bash
# Clone and start everything
git clone <repo-url>
cd Expense-Tracker

# Build and run all services
docker-compose up --build

# Access the app
# Frontend: http://localhost
# Backend API: http://localhost:8080/api
```

To stop:
```bash
docker-compose down          # stop containers
docker-compose down -v       # stop + remove data volume
```

---

## 🏗️ Local Development (without Docker)

### Backend
```bash
cd backend

# Ensure PostgreSQL is running locally with:
#   Database: expense_tracker
#   User: postgres / Password: postgres

mvn spring-boot:run
# Backend runs on http://localhost:8080
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173 (proxies /api to :8080)
```

---

## 📋 Features

- **Add Expense** — Enter date, amount, vendor, description; category is auto-assigned
- **CSV Upload** — Bulk import via CSV (format: `Date,Amount,VendorName,Description`)
- **Rule-Based Categorization** — Vendor-to-category mappings stored in DB, applied automatically
- **Anomaly Detection** — Expenses >3× the category average are flagged
- **Dashboard** — Monthly totals per category, top 5 vendors, anomaly list

### Sample CSV Format
```csv
Date,Amount,VendorName,Description
2026-02-01,250,Swiggy,Dinner order
2026-02-03,45,Uber,Office commute
2026-02-05,15000,Amazon,Laptop stand
```

---

## 🗄️ API Endpoints

| Method | Endpoint                   | Description              |
|--------|----------------------------|--------------------------|
| POST   | `/api/expenses`            | Add single expense       |
| POST   | `/api/expenses/upload-csv` | Upload CSV file          |
| GET    | `/api/expenses`            | List all expenses        |
| GET    | `/api/expenses/anomalies`  | List anomalies           |
| GET    | `/api/dashboard?month=&year=` | Dashboard summary     |
| GET    | `/api/vendor-mappings`     | List vendor→category map |
| POST   | `/api/vendor-mappings`     | Add a mapping            |
| DELETE | `/api/vendor-mappings/{id}`| Remove a mapping         |

---

## 🧠 Design Notes

### Rule-Based Categorization
Vendor-to-category mappings are stored in a `vendor_category_mappings` database table rather than being hardcoded. A `DataSeeder` component pre-populates common mappings on first startup (e.g., Swiggy→Food, Uber→Transport, Amazon→Shopping). When an expense is added, the service performs a case-insensitive lookup against this table. If no mapping exists, the category defaults to "Uncategorized". New mappings can be added via the API at runtime.

### Anomaly Detection
When an expense is created, the system queries the average amount for that category across all existing expenses. If the new expense's amount exceeds 3× this average, it is flagged as an anomaly (`anomaly = true`). The first expense in a category is never flagged (no baseline to compare against). Anomalies are displayed distinctly in the UI with warning badges and highlighted rows.

### Data Model
Two main entities are used: `Expense` (date, amount, vendor, description, category, anomaly flag) and `VendorCategoryMapping` (vendor name → category). The category is denormalized onto the expense record for query simplicity — dashboard aggregations (SUM by category, TOP vendors) are performed via JPQL queries directly, avoiding costly joins.

### Trade-offs
- **Denormalized category**: Stored directly on each expense for simpler/faster dashboard queries, at the cost of needing migration logic if a vendor's category changes retroactively.
- **In-process anomaly check**: Anomaly detection runs synchronously at insert time. For high-volume production use, this could be moved to an async job.
- **CSV error handling**: Malformed rows in CSV uploads are silently skipped; a production system would return detailed per-row error reports.

---

## 📁 Project Structure

```
Expense-Tracker/
├── backend/                       # Spring Boot
│   ├── src/main/java/com/expensetracker/
│   │   ├── model/                 # JPA Entities
│   │   ├── repository/            # Spring Data repos
│   │   ├── service/               # Business logic
│   │   ├── controller/            # REST endpoints
│   │   ├── dto/                   # Request/Response DTOs
│   │   └── config/                # CORS, seeder, error handling
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                      # React + TypeScript
│   ├── src/
│   │   ├── components/            # UI components
│   │   ├── services/              # API client
│   │   └── types/                 # TypeScript interfaces
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 🚀 Future Improvements for Production

### Performance & Scalability
- **Cached category averages** — Pre-compute and cache `AVG(amount)` per category (e.g., in Redis) instead of querying on every insert, reducing DB load at scale
- **Async anomaly detection** — Move anomaly checks to a background job queue (e.g., Spring `@Async` or a message broker like RabbitMQ) so inserts are not blocked by the computation
- **Database indexing** — Add composite indexes on `(category)`, `(date, category)`, and `(vendor_name)` columns for faster aggregation queries
- **Pagination** — Add server-side pagination to the expense list and dashboard queries to handle large datasets efficiently
- **Connection pooling** — Configure HikariCP pool sizing and tune PostgreSQL `max_connections` for concurrent load

### Categorization Enhancements
- **Fuzzy/substring matching** — Use `LIKE` or trigram similarity (`pg_trgm`) so `"Swiggy Food"` still matches the `"Swiggy"` rule
- **ML-based categorization** — Train a classifier on historical data to auto-categorize vendors with no predefined mapping
- **Bulk mapping management** — Admin UI to import/export vendor mappings via CSV

### Reliability & Data Integrity
- **CSV upload error reporting** — Return detailed per-row errors (line number, reason) instead of silently skipping malformed rows
- **Transactional CSV processing** — Wrap bulk inserts in a database transaction with rollback on failure
- **Idempotent uploads** — Detect and prevent duplicate CSV uploads using file hashing
- **Flyway/Liquibase migrations** — Replace `ddl-auto=update` with versioned schema migrations for safe production deploys

### Security
- **Authentication & Authorization** — Add JWT-based auth (Spring Security) with user-scoped data
- **Input sanitization** — Validate and sanitize all CSV content to prevent injection attacks
- **Rate limiting** — Protect API endpoints against abuse
- **HTTPS** — TLS termination at Nginx or load balancer level

### Observability
- **Structured logging** — Add request tracing with correlation IDs (e.g., Spring Sleuth / Micrometer)
- **Health checks** — Spring Boot Actuator endpoints for monitoring
- **Metrics dashboard** — Export Prometheus metrics for expense volume, anomaly rate, and API latency
- **Alerting** — Trigger alerts when anomaly detection rate spikes

---

## 🔮 Assumptions

1. Amounts are in INR (₹)
2. Vendor matching is exact (case-insensitive) — no fuzzy/partial matching
3. Anomaly detection uses the global category average (not monthly)
4. CSV dates are in `YYYY-MM-DD` format
5. Single-user application (no authentication)
