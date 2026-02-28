from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from ..database import get_db
from ..models.user import User
from ..models.shipment import ShipmentRequest, ShipmentStatus
from ..dependencies.auth import require_agent_or_admin
from pydantic import BaseModel

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


class DashboardStats(BaseModel):
    processed: int
    in_transit: int
    delivered: int
    cancelled: int
    pending: int
    total: int


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_agent_or_admin),
):
    def count_by_status(s: ShipmentStatus) -> int:
        return db.query(func.count(ShipmentRequest.id)).filter(ShipmentRequest.status == s).scalar() or 0

    return DashboardStats(
        processed=count_by_status(ShipmentStatus.ready_for_transport),
        in_transit=count_by_status(ShipmentStatus.in_transit),
        delivered=count_by_status(ShipmentStatus.delivered),
        cancelled=count_by_status(ShipmentStatus.cancelled),
        pending=count_by_status(ShipmentStatus.pending),
        total=db.query(func.count(ShipmentRequest.id)).scalar() or 0,
    )
