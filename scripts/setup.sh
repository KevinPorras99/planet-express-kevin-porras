#!/bin/bash

# =============================================================
# Planet Express — Script de Instalación
# Compatible con Linux Mint 22 / Ubuntu 22.04+
# =============================================================

set -e  # Detener si hay algún error

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # Sin color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo -e "${CYAN}"
echo "  ____  _                  _   _____                                    "
echo " |  _ \| | __ _ _ __   ___| |_| ____|_  ___ __  _ __ ___  ___ ___     "
echo " | |_) | |/ _\` | '_ \ / _ \ __|  _| \ \/ / '_ \| '__/ _ \/ __/ __|  "
echo " |  __/| | (_| | | | |  __/ |_| |___ >  <| |_) | | |  __/\__ \__ \  "
echo " |_|   |_|\__,_|_| |_|\___|\__|_____/_/\_\ .__/|_|  \___||___/___/  "
echo "                                           |_|                         "
echo -e "${NC}"
echo -e "${GREEN} Planet Express Shipping Tracker — Setup Script${NC}"
echo -e "${CYAN}=============================================================${NC}"
echo ""

# -------------------------------------------------------
# 1. Verificar sistema operativo
# -------------------------------------------------------
echo -e "${YELLOW}[1/5] Verificando sistema operativo...${NC}"

if [ -f /etc/os-release ]; then
    . /etc/os-release
    echo -e "  Sistema: ${GREEN}$PRETTY_NAME${NC}"
else
    echo -e "  ${RED}No se pudo detectar el sistema operativo.${NC}"
fi

# -------------------------------------------------------
# 2. Instalar dependencias del sistema
# -------------------------------------------------------
echo ""
echo -e "${YELLOW}[2/5] Instalando dependencias del sistema...${NC}"

sudo apt update -qq

# Python 3.11
if ! command -v python3.11 &> /dev/null; then
    echo -e "  Instalando Python 3.11..."
    sudo apt install -y python3.11 python3.11-venv python3.11-dev python3-pip
else
    echo -e "  ${GREEN}✓ Python 3.11 ya está instalado: $(python3.11 --version)${NC}"
fi

# Node.js 18
if ! command -v node &> /dev/null || [ "$(node -v | cut -d'.' -f1 | tr -d 'v')" -lt 18 ]; then
    echo -e "  Instalando Node.js 18..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - > /dev/null 2>&1
    sudo apt install -y nodejs
else
    echo -e "  ${GREEN}✓ Node.js ya está instalado: $(node --version)${NC}"
fi

# Git
if ! command -v git &> /dev/null; then
    echo -e "  Instalando Git..."
    sudo apt install -y git
else
    echo -e "  ${GREEN}✓ Git ya está instalado: $(git --version)${NC}"
fi

# -------------------------------------------------------
# 3. Configurar Backend
# -------------------------------------------------------
echo ""
echo -e "${YELLOW}[3/5] Configurando Backend (FastAPI)...${NC}"

cd "$ROOT_DIR/backend"

# Crear entorno virtual
if [ ! -d "venv" ]; then
    echo -e "  Creando entorno virtual de Python..."
    python3.11 -m venv venv
else
    echo -e "  ${GREEN}✓ Entorno virtual ya existe${NC}"
fi

# Activar entorno e instalar dependencias
echo -e "  Instalando dependencias de Python..."
source venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements.txt -q
echo -e "  ${GREEN}✓ Dependencias del backend instaladas${NC}"

# Crear .env si no existe
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "  ${YELLOW}⚠ Archivo .env creado desde .env.example${NC}"
    echo -e "  ${YELLOW}  Por favor edita backend/.env con tus credenciales${NC}"
else
    echo -e "  ${GREEN}✓ Archivo .env ya existe${NC}"
fi

deactivate

# -------------------------------------------------------
# 4. Configurar Frontend
# -------------------------------------------------------
echo ""
echo -e "${YELLOW}[4/5] Configurando Frontend (React + Vite)...${NC}"

cd "$ROOT_DIR/frontend"

echo -e "  Instalando dependencias de Node.js..."
npm install --silent --legacy-peer-deps
echo -e "  ${GREEN}✓ Dependencias del frontend instaladas${NC}"

# Crear .env si no existe
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "  ${YELLOW}⚠ Archivo .env creado desde .env.example${NC}"
    echo -e "  ${YELLOW}  Por favor edita frontend/.env con tu Clerk Publishable Key${NC}"
else
    echo -e "  ${GREEN}✓ Archivo .env ya existe${NC}"
fi

# -------------------------------------------------------
# 5. Dar permisos al script de inicio
# -------------------------------------------------------
echo ""
echo -e "${YELLOW}[5/5] Configurando scripts...${NC}"
chmod +x "$SCRIPT_DIR/start.sh"
echo -e "  ${GREEN}✓ Script start.sh listo${NC}"

# -------------------------------------------------------
# Resumen
# -------------------------------------------------------
echo ""
echo -e "${CYAN}=============================================================${NC}"
echo -e "${GREEN} Instalación completada exitosamente${NC}"
echo -e "${CYAN}=============================================================${NC}"
echo ""
echo -e "Próximos pasos:"
echo -e "  ${YELLOW}1.${NC} Edita ${CYAN}backend/.env${NC} con tus credenciales de Supabase y Clerk"
echo -e "  ${YELLOW}2.${NC} Edita ${CYAN}frontend/.env${NC} con tu Clerk Publishable Key"
echo -e "  ${YELLOW}3.${NC} Ejecuta ${CYAN}./scripts/start.sh${NC} para iniciar la aplicación"
echo ""
echo -e "  Backend API docs: ${CYAN}http://localhost:8000/api/docs${NC}"
echo -e "  Frontend:         ${CYAN}http://localhost:5173${NC}"
echo ""
