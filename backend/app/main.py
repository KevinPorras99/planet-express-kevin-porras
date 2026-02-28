from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import auth, users, shipments, dashboard
from .config import settings

# Crear tablas
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Planet Express Shipping Tracker",
    description="Intergalactic shipping management system — Good news everyone!",
    version="1.2.8",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Añadir middleware de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # asegúrate del puerto
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos los métodos
    allow_headers=["*"],  # Permite todos los headers
)

# Incluir routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(shipments.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"message": "Planet Express API running 🚀"}


@app.get("/health")
def health():
    return {"status": "ok"}