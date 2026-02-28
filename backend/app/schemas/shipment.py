from pydantic import BaseModel, field_validator, model_validator
from typing import Optional
from decimal import Decimal
from datetime import datetime
from ..models.shipment import PackageType, ShipmentStatus


class ShipmentCreate(BaseModel):
    origin_galaxy: str
    origin_planet: str
    dest_galaxy: str
    dest_planet: str
    package_type: PackageType
    weight_kg: Decimal
    is_urgent: bool = False

    @field_validator("origin_galaxy", "origin_planet", "dest_galaxy", "dest_planet")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        if len(v) > 100:
            raise ValueError("Field cannot exceed 100 characters")
        return v.strip()

    @field_validator("weight_kg")
    @classmethod
    def weight_positive(cls, v: Decimal) -> Decimal:
        if v <= 0:
            raise ValueError("Weight must be greater than 0")
        if v > 9999.99:
            raise ValueError("Weight cannot exceed 9999.99 kg")
        return v

    @model_validator(mode="after")
    def dest_planet_different(self) -> "ShipmentCreate":
        if (
            self.origin_planet
            and self.dest_planet
            and self.origin_planet.lower() == self.dest_planet.lower()
            and self.origin_galaxy
            and self.dest_galaxy
            and self.origin_galaxy.lower() == self.dest_galaxy.lower()
        ):
            raise ValueError("Destination planet cannot be the same as origin planet")
        return self


class ShipmentProcess(BaseModel):
    assigned_route: str
    shipping_price: Decimal

    @field_validator("assigned_route")
    @classmethod
    def route_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Route cannot be empty")
        return v.strip()

    @field_validator("shipping_price")
    @classmethod
    def price_positive(cls, v: Decimal) -> Decimal:
        if v <= 0:
            raise ValueError("Price must be greater than 0")
        return v


class ShipmentStatusUpdate(BaseModel):
    status: ShipmentStatus


class ShipmentCancel(BaseModel):
    cancel_reason: Optional[str] = None


class ShipmentResponse(BaseModel):
    id: str
    customer_id: str
    origin_galaxy: str
    origin_planet: str
    dest_galaxy: str
    dest_planet: str
    package_type: PackageType
    weight_kg: Decimal
    is_urgent: bool
    status: ShipmentStatus
    assigned_route: Optional[str] = None
    shipping_price: Optional[Decimal] = None
    agent_id: Optional[str] = None
    cancel_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    customer_name: Optional[str] = None
    agent_name: Optional[str] = None

    class Config:
        from_attributes = True
