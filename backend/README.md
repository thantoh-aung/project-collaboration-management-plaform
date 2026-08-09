# CollabTool — Project Collaboration Management Platform

A full-stack project collaboration platform built with Laravel 12, React, and Docker. Supports workspace management, task tracking, a freelancer marketplace, and real-time notifications.

> **Portfolio project** — demonstrates a production-grade Laravel + React monorepo with Dockerised development, multi-stage container builds, monitoring stack, and CI/CD-ready workflow.

---

## Table of Contents

- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Docker Setup](#docker-setup)
- [Database Setup](#database-setup)
- [Development Workflow](#development-workflow)
- [Common Docker Commands](#common-docker-commands)
- [Observability Stack](#observability-stack)
- [CI/CD Pipeline](#cicd-pipeline)
- [Git Workflow](#git-workflow)
- [Known Issues](#known-issues)

---

## Architecture

```
Browser
   │
   ▼
Nginx (reverse proxy)
   ├──► Frontend  (React + Vite, served as static files in prod)
   └──► Backend   (Laravel 12 via PHP-FPM on port 9000)
              │
              ▼
         MySQL 8.0
```

### Key design decisions

| Decision | Reason |
|----------|--------|
| Monorepo (`backend/` + `frontend/`) | Single clone, single CI pipeline, unified Docker Compose |
| Docker Compose for dev | No local PHP/Node install required |
| Multi-stage Dockerfiles | Build tools never ship to production; smallest possible image |
| `3307:3306` MySQL port mapping | Avoids conflict with any local MySQL on the host |
| Non-root containers | Both backend (www-data) and frontend (nginx user) run without root |
| Named Docker volumes for `vendor/` | Host bind mount doesn't shadow image-installed dependencies |

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Backend framework | Laravel | 12 |
| Backend language | PHP | 8.2 |
| Frontend framework | React + Inertia.js | 19 / 2.x |
| Frontend build | Vite | 7 |
| UI components | shadcn/ui + Tailwind CSS | 4 |
| Database | MySQL | 8.0 |
| Containerisation | Docker + Docker Compose | — |
| Web server | Nginx | alpine |
| Permissions | Spatie Laravel Permission | 6.x |
| Static analysis | PHPStan (Larastan level 5) | — |
| Frontend linting | ESLint | — |

---

## Repository Structure

```
toetoeLab/                          ← Project root (this directory)
├── backend/                        ← Laravel 12 application
│   ├── app/
│   │   ├── Http/Controllers/       ← Request handling
│   │   ├── Models/                 ← Eloquent models
│   │   ├── Services/               ← Business logic
│   │   └── Policies/               ← Authorisation
│   ├── config/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── resources/
│   │   ├── js/                     ← React pages and components (Inertia.js)
│   │   └── views/                  ← Blade templates (app shell only)
│   ├── routes/
│   ├── tests/
│   ├── docker/                     ← PHP-FPM config, php.ini
│   ├── Dockerfile.backend          ← Multi-stage production Dockerfile
│   ├── docker-entrypoint.sh        ← Container startup script
│   ├── .env.example                ← Backend environment template
│   ├── composer.json
│   └── phpstan.neon
│
├── frontend/                       ← Standalone React (Vite) app
│   ├── src/
│   ├── public/
│   ├── Dockerfile.frontend         ← Multi-stage production Dockerfile
│   ├── nginx.conf                  ← Nginx config for serving built assets
│   ├── .env.example
│   └── package.json
│
├── docker/                         ← Shared Docker config
│   ├── nginx.conf                  ← Development Nginx config
│   ├── grafana/                    ← Grafana provisioning
│   └── prometheus/                 ← Prometheus config
│
├── .github/
│   └── workflows/
│       └── ci.yml                  ← GitHub Actions: lint, analyse, test
│
├── .env.example                    ← Root secrets template (docker-compose)
├── .gitignore
├── docker-compose.yml              ← Development stack
├── docker-compose.prod.yml         ← Production overrides
├── docker-compose.monitoring.yml   ← Prometheus + Grafana overlay
└── README.md                       ← This file
```

---

## Prerequisites

| Tool | Minimum version | Notes |
|------|----------------|-------|
| Docker Desktop | 4.x | Windows: requires WSL2 backend |
| Docker Compose | v2 (plugin) | Bundled with Docker Desktop |
| Git | 2.x | |

> **No local PHP, Node, or Composer required** — everything runs inside Docker.

---

## Environment Configuration

### Step 1 — Copy the root template

```bash
cp .env.example .env
```

Fill in the following values (minimum required for dev):

```env
MYSQL_ROOT_PASSWORD=choose_a_strong_password
MYSQL_PASSWORD=choose_an_app_password

DB_PASSWORD=same_as_MYSQL_PASSWORD

APP_KEY=                 # generated in Step 4 below
```

### Step 2 — Copy the backend template

```bash
cp backend/.env.example backend/.env
```

Set `DB_PASSWORD` to the same value as `MYSQL_PASSWORD` above.

### Docker port mapping — important

| Variable | Value | Purpose |
|----------|-------|---------|
| `DB_HOST` | `db` | Docker service name — use inside containers |
| `DB_PORT` | `3306` | MySQL port **inside** the Docker network |
| Host port | `3307` | Only for GUI tools (e.g. MySQL Workbench) on your machine |

> Never set `DB_PORT=3307` in `.env`. The `3307` is only for your host machine's port binding.

---

## Docker Setup

```bash
# 1. Start all services (backend, frontend, database)
docker compose up -d

# 2. Check container health
docker compose ps

# 3. Generate the Laravel application key (first time only)
docker compose exec backend php artisan key:generate

# 4. Run database migrations + seeders
docker compose exec backend php artisan migrate --seed
```

Services after startup:

| Service | URL | Notes |
|---------|-----|-------|
| Backend (Laravel) | http://localhost:8000 | PHP artisan serve (dev) |
| Frontend (Vite) | http://localhost:5173 | Hot-module reload |
| MySQL | localhost:3307 | For GUI tools only |

---

## Database Setup

```bash
# Run all migrations
docker compose exec backend php artisan migrate

# Run migrations + seed demo data
docker compose exec backend php artisan migrate --seed

# Rollback and re-run (development only — destroys data)
docker compose exec backend php artisan migrate:fresh --seed

# Check migration status
docker compose exec backend php artisan migrate:status
```

---

## Development Workflow

### Day-to-day

```bash
# Start the stack
docker compose up -d

# Tail all logs
docker compose logs -f

# Tail a specific service
docker compose logs -f backend

# Open a shell inside the backend
docker compose exec backend sh

# Run an Artisan command
docker compose exec backend php artisan <command>

# Stop the stack (preserves data volumes)
docker compose down

# Stop and delete all data volumes (full reset)
docker compose down -v
```

### Running tests locally

```bash
# PHPUnit (SQLite in-memory — no MySQL needed)
docker compose exec backend php artisan test

# PHPStan static analysis
docker compose exec backend ./vendor/bin/phpstan analyse

# ESLint (frontend)
docker compose exec frontend npm run lint
```

---

## Common Docker Commands

```bash
# Rebuild images after Dockerfile change
docker compose build --no-cache

# Rebuild a single service
docker compose build backend

# Pull latest base images
docker compose pull

# Remove stopped containers
docker compose rm -f

# View resource usage
docker stats

# Inspect a container's environment
docker compose exec backend env
```

---

## Observability Stack

Start the monitoring overlay on top of the running dev or prod stack:

```bash
docker compose -f docker-compose.monitoring.yml up -d
```

| Service | URL | Purpose |
|---------|-----|---------|
| Prometheus | http://localhost:9090 | Metrics scraping and storage |
| Grafana | http://localhost:3000 | Dashboards (admin / set in `.env`) |
| cAdvisor | http://localhost:8080 | Container CPU / memory / network |
| nginx-exporter | http://localhost:9113 | Nginx HTTP metrics |

Grafana auto-provisions the **CollabTool — Observability** dashboard on first start.

> **Security**: Change `GF_SECURITY_ADMIN_PASSWORD` in `.env` before exposing Grafana. Never leave it as the default.

---

## CI/CD Pipeline

Every push and pull request to `main` triggers three parallel GitHub Actions jobs:

```
push / pull_request → main
         │
         ├── PHPStan (level 5)   — static analysis on all app/ code
         ├── PHPUnit             — full test suite (SQLite in-memory)
         └── ESLint              — React frontend linting
```

No CI secrets are required beyond `APP_KEY` for PHPUnit. See `.github/workflows/ci.yml` for details.

### Secrets required in GitHub Actions

| Secret name | Used by |
|-------------|---------|
| `APP_KEY` | PHPUnit job |

> Future phases will add build + Docker image push jobs. All additional secrets are documented in `.env.example`.

---

## Git Workflow

### Branch strategy

```
main  (stable, protected)
  └── feature/<name>   ← all development work
         └── Pull Request → main
```

### Naming conventions

```bash
feature/docker-improvements
feature/ci-pipeline
fix/login-redirect
docs/update-readme
chore/cleanup-temp-files
```

### Commit message style (Conventional Commits)

```
feat:     new user-facing feature
fix:      bug fix
docs:     documentation only
chore:    build/tooling/maintenance
refactor: code change without feature or fix
ci:       changes to CI/CD workflow
test:     adding or updating tests
```

### Daily workflow

```bash
# 1. Start a new feature
git checkout main
git pull origin main
git checkout -b feature/your-feature-name

# 2. Make changes, commit often
git add .
git commit -m "feat: add task deadline reminder notification"

# 3. Push and open a Pull Request
git push -u origin feature/your-feature-name
# → Open PR on GitHub → merge to main
```

---

## Known Issues

### Phase 1 — Docker / WSL2 (Windows)

| Issue | Detail | Workaround |
|-------|--------|------------|
| MySQL container intermittently unreachable from host | Windows WSL2 networking can drop the bridge interface on sleep/wake. | `docker compose restart db` |
| `DB_HOST=127.0.0.1` fails inside containers | The host loopback address does not resolve container-to-container. | Always use `DB_HOST=db` (Docker service name) |
| Hot-reload slow on Windows | Vite file watching uses polling on Windows bind mounts. | Normal behaviour; add `usePolling: true` to `vite.config.js` if needed |
| `vendor/` disappears on rebuild | Named volume `backend_vendor` pins image deps over the bind mount. | If blank, run `docker compose exec backend composer install` |

### Tracked files to clean up

The following files were committed during early development and should be removed from the repository in a future cleanup commit. They are not application code:

| File | Reason |
|------|--------|
| `error_output.txt` | Debug output |
| `migrate_error.txt` | Debug output |
| `migrate_status.txt` | Debug output |
| `routes_list.txt` | Debug output |
| `vite_err.txt` | Debug output |
| `temp_create_db.sql` | Temporary SQL script |
| `upload_freelancer_avatars.php` | One-off migration script |
| `fix_counts.php` | One-off migration script |
| `routes/marketplace_copy.php` | Duplicate route file |

To remove them:

```bash
git rm toetoeLab/error_output.txt toetoeLab/migrate_error.txt \
       toetoeLab/migrate_status.txt toetoeLab/routes_list.txt \
       toetoeLab/vite_err.txt toetoeLab/temp_create_db.sql \
       toetoeLab/upload_freelancer_avatars.php toetoeLab/fix_counts.php \
       toetoeLab/routes/marketplace_copy.php
git commit -m "chore: remove stale debug and one-off migration files"
```

### Commit history

The repository includes ~100 unrelated daily DevOps learning commits on `origin/master` (Ansible, Terraform, AWS, Jenkins). The CollabTool application commits begin at `37e5869`. The history has not been rewritten to avoid disrupting any existing references. The two histories are visually separate in `git log --oneline`.

---

## License

MIT
