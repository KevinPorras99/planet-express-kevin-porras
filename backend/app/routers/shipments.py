import uuid
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models.user import User, UserRole
from ..models.shipment import ShipmentRequest, ShipmentStatus
from ..schemas.shipment import (
    ShipmentCreate,
    ShipmentProcess,
    ShipmentStatusUpdate,
    ShipmentCancel,
    ShipmentResponse,
)
from ..dependencies.auth import get_current_user, require_admin, require_agent_or_admin

router = APIRouter(prefix="/api/shipments", tags=["shipments"])


def shipment_to_response(s: ShipmentRequest) -> ShipmentResponse:
    return ShipmentResponse(
        id=s.id,
        customer_id=s.customer_id,
        origin_galaxy=s.origin_galaxy,
        origin_planet=s.origin_planet,
        dest_galaxy=s.dest_galaxy,
        dest_planet=s.dest_planet,
        package_type=s.package_type,
        weight_kg=s.weight_kg,
        is_urgent=s.is_urgent,
        status=s.status,
        assigned_route=s.assigned_route,
        shipping_price=s.shipping_price,
        agent_id=s.agent_id,
        cancel_reason=s.cancel_reason,
        created_at=s.created_at,
        updated_at=s.updated_at,
        customer_name=s.customer.full_name if s.customer else None,
        agent_name=s.agent.full_name if s.agent else None,
    )


@router.post("", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED)
async def create_shipment(
    shipment_data: ShipmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role not in [UserRole.customer, UserRole.admin]:
        raise HTTPException(status_code=403, detail="Only customers can create shipments")

    shipment = ShipmentRequest(
        id=str(uuid.uuid4()),
        customer_id=current_user.id,
        origin_galaxy=shipment_data.origin_galaxy,
        origin_planet=shipment_data.origin_planet,
        dest_galaxy=shipment_data.dest_galaxy,
        dest_planet=shipment_data.dest_planet,
        package_type=shipment_data.package_type,
        weight_kg=shipment_data.weight_kg,
        is_urgent=shipment_data.is_urgent,
        status=ShipmentStatus.pending,
    )
    db.add(shipment)
    db.commit()
    db.refresh(shipment)
    return shipment_to_response(shipment)


@router.get("", response_model=List[ShipmentResponse])
async def list_all_shipments(
    status_filter: Optional[ShipmentStatus] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_agent_or_admin),
):
    query = db.query(ShipmentRequest)
    if status_filter:
        query = query.filter(ShipmentRequest.status == status_filter)
    shipments = query.order_by(ShipmentRequest.created_at.desc()).all()
    return [shipment_to_response(s) for s in shipments]


@router.get("/my", response_model=List[ShipmentResponse])
async def list_my_shipments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipments = (
        db.query(ShipmentRequest)
        .filter(ShipmentRequest.customer_id == current_user.id)
        .order_by(ShipmentRequest.created_at.desc())
        .all()
    )
    return [shipment_to_response(s) for s in shipments]


@router.get("/{shipment_id}", response_model=ShipmentResponse)
async def get_shipment(
    shipment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    # Customers can only see their own
    if current_user.role == UserRole.customer and shipment.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return shipment_to_response(shipment)


@router.patch("/{shipment_id}/process", response_model=ShipmentResponse)
async def process_shipment(
    shipment_id: str,
    process_data: ShipmentProcess,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_agent_or_admin),
):
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    if shipment.status != ShipmentStatus.pending:
        raise HTTPException(status_code=400, detail="Only pending shipments can be processed")

    shipment.assigned_route = process_data.assigned_route
    shipment.shipping_price = process_data.shipping_price
    shipment.status = ShipmentStatus.ready_for_transport
    shipment.agent_id = current_user.id
    db.commit()
    db.refresh(shipment)
    return shipment_to_response(shipment)


@router.patch("/{shipment_id}/status", response_model=ShipmentResponse)
async def update_shipment_status(
    shipment_id: str,
    status_data: ShipmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    shipment.status = status_data.status
    db.commit()
    db.refresh(shipment)
    return shipment_to_response(shipment)


@router.patch("/{shipment_id}/cancel", response_model=ShipmentResponse)
async def cancel_shipment(
    shipment_id: str,
    cancel_data: ShipmentCancel,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shipment = db.query(ShipmentRequest).filter(ShipmentRequest.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    # Customer can only cancel their own pending shipments
    if current_user.role == UserRole.customer:
        if shipment.customer_id != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        if shipment.status != ShipmentStatus.pending:
            raise HTTPException(
                status_code=400,
                detail="Customers can only cancel pending shipments",
            )
    elif current_user.role not in [UserRole.admin, UserRole.agent]:
        raise HTTPException(status_code=403, detail="Access denied")

    shipment.status = ShipmentStatus.cancelled
    shipment.cancel_reason = cancel_data.cancel_reason
    db.commit()
    db.refresh(shipment)
    return shipment_to_response(shipment)
