from decimal import Decimal
from datetime import date
from pydantic import BaseModel, Field, field_validator
import re


class DonorCreate(BaseModel):
    full_name: str = Field(max_length=40)
    guardian_name: str | None = Field(default=None, max_length=40)
    address: str | None = None
    pin_code: str | None = None
    city: str | None = None
    state: str | None = None
    mobile: str
    birth_year: int | None = Field(default=None, ge=1900)
    pan: str | None = None
    remarks: str | None = None

    @field_validator("full_name")
    @classmethod
    def name_required(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Full name is required")
        return value.strip()

    @field_validator("mobile")
    @classmethod
    def validate_mobile(cls, value: str) -> str:
        digits = re.sub(r"\D", "", value)
        if not re.fullmatch(r"[6-9]\d{9}", digits):
            raise ValueError("Enter a valid 10-digit Indian mobile number")
        return digits

    @field_validator("pin_code")
    @classmethod
    def validate_pin(cls, value: str | None) -> str | None:
        if value and not re.fullmatch(r"\d{6}", value):
            raise ValueError("PIN code must contain exactly 6 digits")
        return value

    @field_validator("birth_year")
    @classmethod
    def validate_birth_year(cls, value: int | None) -> int | None:
        if value is not None and value > date.today().year:
            raise ValueError("Birth year cannot be in the future")
        return value


class DonationCreate(BaseModel):
    donor: DonorCreate
    fund_id: str
    category_id: str | None = None
    amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    declaration_accepted: bool

    @field_validator("declaration_accepted")
    @classmethod
    def require_declaration(cls, value: bool) -> bool:
        if not value:
            raise ValueError("The donation declaration must be accepted")
        return value


class PaymentSubmit(BaseModel):
    utr: str | None = None
    bank_account: str


class VerificationAction(BaseModel):
    action: str
    utr: str | None = None
    verified_amount: Decimal | None = None
    notes: str | None = None
