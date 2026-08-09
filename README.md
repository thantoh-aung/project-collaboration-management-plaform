# CollabTool — Project Collaboration Management Platform

[![CI](https://github.com/thantoh-aung/project-collaboration-management/actions/workflows/ci.yml/badge.svg)](https://github.com/thantoh-aung/project-collaboration-management/actions/workflows/ci.yml)

A full-stack project collaboration platform built with **Laravel 12**, **React + Inertia.js**, and **Docker**.

> See [`backend/README.md`](backend/README.md) for the full documentation including architecture, Docker setup, database migrations, development workflow, and known issues.

---

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/thantoh-aung/project-collaboration-management.git
cd project-collaboration-management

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

## CI Pipeline

Every push and pull request to `main` automatically triggers the CI pipeline defined in [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

### What the pipeline does

```
push / pull_request to main
         │
         ├── Backend Tests (PHPUnit)      ─┐
         ├── Backend Static Analysis      ─┤─ run in parallel
         ├── Frontend (ESLint + Vite)     ─┘
         │
         └── Docker Build Validation  ← runs after tests + frontend pass
```

### Jobs

| Job | What it checks | Fails when |
|-----|---------------|------------|
| **Backend Tests** | PHPUnit test suite on SQLite `:memory:` | Any test assertion fails or migrations error |
| **Backend Static** | PHPStan level 5 (Larastan) on all `app/` code | Type errors, undefined methods, bad return types |
| **Frontend** | ESLint (zero-warning policy) + Vite production build | Any lint warning/error or build failure |
| **Docker Build** | Backend + Frontend Dockerfiles produce valid images | Broken Dockerfile, missing COPY source, failed `npm run build` inside image |

### When it runs

- On every `git push` to `main`
- On every Pull Request opened or updated against `main`

### Working with Pull Requests

1. Push your feature branch to GitHub
2. Open a Pull Request against `main`
3. CI runs automatically — wait for all checks to go green
4. Fix any failures before requesting a review
5. Merge only when CI passes

### When CI fails

- Click the failing job in the GitHub Actions tab
- Read the error output — PHPStan annotations appear inline in the PR diff
- Fix the issue locally, push a new commit, CI re-runs automatically
- Do not merge a PR with a failing CI — broken code will block future deployments

### What CI does NOT do

- No Docker image pushing
- No deployment to any server
- No AWS / ECR / Kubernetes interaction

Those belong to later phases.

---

## Stack

Laravel 12 · PHP 8.2 · React 19 · Inertia.js · Vite 7 · MySQL 8 · Docker Compose · Nginx · GitHub Actions CI
