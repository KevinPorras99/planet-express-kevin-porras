import enum
from sqlalchemy import Column, String, Boolean, DateTime, Enum, Text, Numeric, ForeignKey, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base


class UserRole(str, enum.Enum):
    admin = "admin"
    agent = "agent"
    customer = "customer"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)  # Clerk user ID
    email = Column(String(255), unique=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.customer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    shipments_as_customer = relationship(
        "ShipmentRequest", foreign_keys="ShipmentRequest.customer_id", back_populates="customer"
    )
    shipments_as_agent = relationship(
        "ShipmentRequest", foreign_keys="ShipmentRequest.agent_id", back_populates="agent"
    )
