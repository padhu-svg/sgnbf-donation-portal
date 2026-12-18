import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Enum, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class PaymentStatus(str, enum.Enum):
    INITIATED = "INITIATED"
    PENDING = "PENDING"
    UNDER_REVIEW = "UNDER_REVIEW"
    SUCCESSFUL = "SUCCESSFUL"
    FAILED = "FAILED"
    REJECTED = "REJECTED"
    REFUNDED = "REFUNDED"


class AdminUser(Base):
    __tablename__ = "admin_users"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(32), default="ADMIN")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Donor(Base):
    __tablename__ = "donors"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    full_name: Mapped[str] = mapped_column(String(40))
    guardian_name: Mapped[str | None] = mapped_column(String(40), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    pin_code: Mapped[str | None] = mapped_column(String(6), nullable=True)
    city: Mapped[str | None] = mapped_column(String(80), nullable=True)
    state: Mapped[str | None] = mapped_column(String(80), nullable=True)
    mobile: Mapped[str] = mapped_column(String(15), index=True)
    birth_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    pan: Mapped[str | None] = mapped_column(String(10), nullable=True)
    remarks: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    donations: Mapped[list["Donation"]] = relationship(back_populates="donor")


class DonationFund(Base):
    __tablename__ = "donation_funds"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name_en: Mapped[str] = mapped_column(String(160))
    name_kn: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    target_amount: Mapped[Numeric | None] = mapped_column(Numeric(14, 2), nullable=True)


class DonationCategory(Base):
    __tablename__ = "donation_categories"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name_en: Mapped[str] = mapped_column(String(80))
    name_kn: Mapped[str] = mapped_column(String(80))
    minimum_amount: Mapped[Numeric] = mapped_column(Numeric(14, 2))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Donation(Base):
    __tablename__ = "donations"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    public_id: Mapped[str] = mapped_column(String(24), unique=True, index=True)
    donor_id: Mapped[str] = mapped_column(ForeignKey("donors.id"), index=True)
    fund_id: Mapped[str] = mapped_column(ForeignKey("donation_funds.id"), index=True)
    category_id: Mapped[str | None] = mapped_column(ForeignKey("donation_categories.id"), nullable=True)
    amount: Mapped[Numeric] = mapped_column(Numeric(14, 2))
    status: Mapped[PaymentStatus] = mapped_column(Enum(PaymentStatus), default=PaymentStatus.INITIATED)
    declaration_accepted: Mapped[bool] = mapped_column(Boolean, default=False)
    utr: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    bank_account: Mapped[str | None] = mapped_column(String(32), nullable=True)
    payment_screenshot_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    donor: Mapped["Donor"] = relationship(back_populates="donations")
    fund: Mapped["DonationFund"] = relationship("DonationFund")
    category: Mapped["DonationCategory | None"] = relationship("DonationCategory")
    verifications: Mapped[list["PaymentVerification"]] = relationship(back_populates="donation")
    sms_logs: Mapped[list["SMSLog"]] = relationship(back_populates="donation")


class PaymentVerification(Base):
    __tablename__ = "payment_verifications"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    donation_id: Mapped[str] = mapped_column(ForeignKey("donations.id"), index=True)
    action: Mapped[str] = mapped_column(String(32))
    utr: Mapped[str | None] = mapped_column(String(64), nullable=True)
    verified_amount: Mapped[Numeric | None] = mapped_column(Numeric(14, 2), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    admin_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    donation: Mapped["Donation"] = relationship(back_populates="verifications")


class SMSLog(Base):
    __tablename__ = "sms_logs"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    donation_id: Mapped[str] = mapped_column(ForeignKey("donations.id"), index=True)
    status: Mapped[str] = mapped_column(String(32), default="PENDING")
    provider_message_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    message: Mapped[str] = mapped_column(Text)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    donation: Mapped["Donation"] = relationship(back_populates="sms_logs")


class WebsiteContent(Base):
    __tablename__ = "website_content"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    key: Mapped[str] = mapped_column(String(120), unique=True)
    content_en: Mapped[str] = mapped_column(Text)
    content_kn: Mapped[str] = mapped_column(Text)
    data: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    admin_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    action: Mapped[str] = mapped_column(String(120))
    entity_type: Mapped[str | None] = mapped_column(String(80), nullable=True)
    entity_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    details: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
