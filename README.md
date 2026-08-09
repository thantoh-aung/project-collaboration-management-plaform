# CollabTool — Project Collaboration Management Platform

A full-stack project collaboration platform built with **Laravel 12**, **React + Inertia.js**, and **Docker**.

> See [`backend/README.md`](backend/README.md) for the full documentation including architecture, Docker setup, database migrations, development workflow, and known issues.

---

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/thantoh-aung/project-collaboration-management.git
cd project-collaboration-management/toetoeLab

# 2. Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env

# 3. Set required values in .env:
#    MYSQL_ROOT_PASSWORD, MYSQL_PASSWORD, DB_PASSWORD

# 4. Start the stack
docker compose up -d

# 5. Generate app key and run migrations
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
```

**Services:**

| Service | URL |
|---------|-----|
| Backend (Laravel) | http://localhost:8000 |
| Frontend (Vite dev) | http://localhost:5173 |
| MySQL (host access) | localhost:**3307** |

---

## Stack

Laravel 12 · PHP 8.2 · React 19 · Inertia.js · Vite 7 · MySQL 8 · Docker Compose · Nginx · GitHub Actions CI
