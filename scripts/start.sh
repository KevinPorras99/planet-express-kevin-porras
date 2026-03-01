#!/bin/bash

# =============================================================
# Planet Express — Script de Inicio
# Compatible con Linux Mint 22 / Ubuntu 22.04+
# =============================================================

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo -e "${CYAN}=============================================================${NC}"
echo -e "${GREEN} Planet Express — Iniciando aplicación${NC}"
echo -e "${CYAN}=============================================================${NC}"
echo ""

# -------------------------------------------------------
# Verificar .env del backend
# -------------------------------------------------------
if [ ! -f "$ROOT_DIR/backend/.env" ]; then
    echo -e "${RED} Error: No se encontró backend/.env${NC}"
    echo -e "   Ejecuta primero: ${CYAN}./scripts/setup.sh${NC}"
    exit 1
fi

# Verificar que DATABASE_URL no sea el placeholder
if grep -q "TU_PASSWORD\|TU_REF\|\[PASSWORD\]" "$ROOT_DIR/backend/.env"; then
    echo -e "${RED} Error: backend/.env contiene valores de placeholder sin reemplazar${NC}"
    echo -e "   Por favor edita ${CYAN}backend/.env${NC} con tus credenciales reales"
    exit 1
fi

# Verificar .env del frontend
if [ ! -f "$ROOT_DIR/frontend/.env" ]; then
    echo -e "${RED} Error: No se encontró frontend/.env${NC}"
    echo -e "   Ejecuta primero: ${CYAN}./scripts/setup.sh${NC}"
    exit 1
fi

# -------------------------------------------------------
# Verificar entorno virtual del backend
# -------------------------------------------------------
if [ ! -d "$ROOT_DIR/backend/venv" ]; then
    echo -e "${RED} Error: Entorno virtual no encontrado${NC}"
    echo -e "   Ejecuta primero: ${CYAN}./scripts/setup.sh${NC}"
    exit 1
fi

# -------------------------------------------------------
# Verificar node_modules del frontend
# -------------------------------------------------------
if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
    echo -e "${RED} Error: node_modules no encontrado${NC}"
    echo -e "   Ejecuta primero: ${CYAN}./scripts/setup.sh${NC}"
    exit 1
fi

# -------------------------------------------------------
# Función para limpiar procesos al salir
# -------------------------------------------------------
cleanup() {
    echo ""
    echo -e "${YELLOW}  Deteniendo servicios...${NC}"

    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo -e "  ${GREEN}✓ Backend detenido${NC}"
    fi

    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo -e "  ${GREEN}✓ Frontend detenido${NC}"
    fi

    echo -e "${GREEN} Planet Express apagado. ¡Hasta pronto!${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# -------------------------------------------------------
# Iniciar Backend
# -------------------------------------------------------
echo -e "${YELLOW}  Iniciando Backend (FastAPI)...${NC}"

cd "$ROOT_DIR/backend"
source venv/bin/activate

python -m uvicorn app.main:app --reload --port 8000 --host 0.0.0.0 > /tmp/planet-express-kevin-porras-backend.log 2>&1 &
BACKEND_PID=$!

# Esperar a que el backend esté listo
echo -ne "  Esperando que el backend inicie"
for i in {1..15}; do
    sleep 1
    echo -ne "."
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo ""
        echo -e "  ${GREEN}✓ Backend corriendo en http://localhost:8000${NC}"
        echo -e "  ${GREEN}  API Docs: http://localhost:8000/api/docs${NC}"
        break
    fi
    if [ $i -eq 15 ]; then
        echo ""
        echo -e "  ${RED} El backend tardó demasiado en iniciar${NC}"
        echo -e "  Revisa los logs: ${CYAN}cat /tmp/planet-express-kevin-porras-backend.log${NC}"
        cleanup
    fi
done

deactivate

# -------------------------------------------------------
# Iniciar Frontend
# -------------------------------------------------------
echo ""
echo -e "${YELLOW}▶  Iniciando Frontend (React + Vite)...${NC}"

cd "$ROOT_DIR/frontend"

npm run dev > /tmp/planet-express-kevin-porras-frontend.log 2>&1 &
FRONTEND_PID=$!

# Esperar a que el frontend esté listo
echo -ne "  Esperando que el frontend inicie"
for i in {1..20}; do
    sleep 1
    echo -ne "."
    if curl -s http://localhost:5173 > /dev/null 2>&1; then
        echo ""
        echo -e "  ${GREEN} Frontend corriendo en http://localhost:5173${NC}"
        break
    fi
    if [ $i -eq 20 ]; then
        echo ""
        echo -e "  ${RED} El frontend tardó demasiado en iniciar${NC}"
        echo -e "  Revisa los logs: ${CYAN}cat /tmp/planet-express-kevin-porras-frontend.log${NC}"
        cleanup
    fi
done

# -------------------------------------------------------
# Resumen
# -------------------------------------------------------
echo ""
echo -e "${CYAN}=============================================================${NC}"
echo -e "${GREEN} Planet Express está corriendo${NC}"
echo -e "${CYAN}=============================================================${NC}"
echo ""
echo -e "   Frontend:   ${CYAN}http://localhost:5173${NC}"
echo -e "   Backend:    ${CYAN}http://localhost:8000${NC}"
echo -e "   API Docs:   ${CYAN}http://localhost:8000/api/docs${NC}"
echo ""
echo -e "  Logs del backend:  ${CYAN}/tmp/planet-express-kevin-porras-backend.log${NC}"
echo -e "  Logs del frontend: ${CYAN}/tmp/planet-express-kevin-porras-frontend.log${NC}"
echo ""
echo -e "  Presiona ${YELLOW}Ctrl+C${NC} para detener todos los servicios"
echo ""

# Mantener el script corriendo
wait $BACKEND_PID $FRONTEND_PID
