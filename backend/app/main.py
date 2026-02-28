from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import auth, users, shipments, dashboard
from .config import settings

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Planet Express Shipping Tracker",
    description="Intergalactic shipping management system — Good news everyone!",
    version="1.2.8",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(shipments.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"message": "Good news everyone — the Planet Express API is running! 🚀"}


@app.get("/health")
def health():
    return {"status": "ok"}
