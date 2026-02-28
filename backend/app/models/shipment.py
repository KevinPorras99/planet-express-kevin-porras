import enum
from sqlalchemy import Column, String, Boolean, DateTime, Enum, Text, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class PackageType(str, enum.Enum):
    fragile = "fragile"
    weapons = "weapons"
    regular = "regular"


class ShipmentStatus(str, enum.Enum):
    pending = "pending"
    ready_for_transport = "ready_for_transport"
    in_transit = "in_transit"
    delivered = "delivered"
    cancelled = "cancelled"


class ShipmentRequest(Base):
    __tablename__ = "shipment_requests"

    id = Column(String, primary_key=True)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    origin_galaxy = Column(String(100), nullable=False)
    origin_planet = Column(String(100), nullable=False)
    dest_galaxy = Column(String(100), nullable=False)
    dest_planet = Column(String(100), nullable=False)
    package_type = Column(Enum(PackageType), nullable=False)
    weight_kg = Column(Numeric(8, 2), nullable=False)
    is_urgent = Column(Boolean, default=False)
    status = Column(Enum(ShipmentStatus), nullable=False, default=ShipmentStatus.pending)
    assigned_route = Column(String(150), nullable=True)
    shipping_price = Column(Numeric(10, 2), nullable=True)
    agent_id = Column(String, ForeignKey("users.id"), nullable=True)
    cancel_reason = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    customer = relationship("User", foreign_keys=[customer_id], back_populates="shipments_as_customer")
    agent = relationship("User", foreign_keys=[agent_id], back_populates="shipments_as_agent")
