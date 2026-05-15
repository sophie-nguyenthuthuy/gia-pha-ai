.PHONY: help up down logs ps install dev build test lint typecheck \
        migrate seed reset api ai web worker clean fmt

help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*##/ {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

up: ## Start infra (postgres, redis, minio, meili)
	docker compose up -d
down: ## Stop infra
	docker compose down
logs:
	docker compose logs -f --tail=100
ps:
	docker compose ps

install: ## Install all deps (pnpm + python ai)
	pnpm install
	cd apps/ai && uv sync || pip install -e ".[dev]"

dev: ## Run api+web+worker (pnpm) and ai (uvicorn) in parallel
	pnpm dev & \
	cd apps/ai && uv run uvicorn app.main:app --reload --port 8001

build:
	pnpm build
test:
	pnpm test
	cd apps/ai && uv run pytest
lint:
	pnpm lint
	cd apps/ai && uv run ruff check .
typecheck:
	pnpm typecheck
	cd apps/ai && uv run mypy app
fmt:
	pnpm format
	cd apps/ai && uv run ruff format .

migrate: ## Run prisma migrate dev
	pnpm db:migrate
seed:
	pnpm db:seed
reset: ## Drop + recreate DB (destructive!)
	pnpm --filter @giapha/db prisma migrate reset --force

clean:
	rm -rf node_modules apps/*/node_modules packages/*/node_modules \
	       apps/*/dist apps/*/.next apps/*/.turbo .turbo \
	       apps/ai/.venv apps/ai/.pytest_cache apps/ai/.mypy_cache apps/ai/.ruff_cache
