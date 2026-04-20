.PHONY: help up up-d down restart logs logs-backend ps build pull backend-shell backend-test backend-prestart clean

help:
	@echo "Comandos disponibles:"
	@echo "  make up              # Levanta el stack en modo desarrollo (watch)"
	@echo "  make up-d            # Levanta el stack en segundo plano"
	@echo "  make down            # Baja el stack y limpia contenedores huérfanos"
	@echo "  make restart         # Reinicia el stack completo"
	@echo "  make logs            # Muestra logs de todos los servicios"
	@echo "  make logs-backend    # Muestra logs del backend"
	@echo "  make ps              # Lista estado de servicios"
	@echo "  make build           # Construye imágenes"
	@echo "  make pull            # Descarga imágenes"
	@echo "  make backend-shell   # Abre shell dentro del contenedor backend"
	@echo "  make backend-test    # Ejecuta tests del backend"
	@echo "  make backend-prestart# Ejecuta prestart del backend"
	@echo "  make clean           # Baja stack y elimina volúmenes"

up:
	docker compose watch

up-d:
	docker compose up -d --build

down:
	docker compose down --remove-orphans

restart: down up-d

logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

ps:
	docker compose ps

build:
	docker compose build

pull:
	docker compose pull

backend-shell:
	docker compose exec backend bash

backend-test:
	docker compose exec backend bash scripts/tests-start.sh

backend-prestart:
	docker compose exec backend bash scripts/prestart.sh

clean:
	docker compose down -v --remove-orphans
