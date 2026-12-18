import csv
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal
from io import StringIO
import re
import secrets

from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload
import httpx
from fastapi.responses import StreamingResponse

from app.config import settings
from app.database import Base, SessionLocal, engine, get_db
from app.models import (
    AdminAuditLog,
    AdminUser,
    Donation,
    DonationCategory,
    DonationFund,
    Donor,
    PaymentStatus,
    PaymentVerification,
    SMSLog,
)
from app.schemas import DonationCreate, PaymentSubmit, VerificationAction

if settings.environment != "production":
    Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SGNBF Donation API",
    version="1.0.0",
    docs_url=None if settings.environment == "production" else "/docs",
    redoc_url=None if settings.environment == "production" else "/redoc",
    openapi_url=None if settings.environment == "production" else "/openapi.json",
)
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/admin/login")


def create_token(subject: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(hours=8)
    return jwt.encode(
        {"sub": subject, "exp": expire},
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


def seed() -> None:
    db = SessionLocal()
    try:
        if db.scalar(select(AdminUser).limit(1)) is None:
            db.add(AdminUser(
                email=settings.admin_email,
                password_hash=pwd_context.hash(settings.admin_password),
            ))
        if db.scalar(select(DonationFund).limit(1)) is None:
            db.add(DonationFund(
                slug="corpus",
                name_en="Sri Guru Narasimha Billion Foundation Trust – Corpus Fund",
                name_kn="ಶ್ರೀ ಗುರು ನರಸಿಂಹ ಬಿಲಿಯನ್ ಫೌಂಡೇಶನ್ ಟ್ರಸ್ಟ್ – ಮೂಲನಿಧಿ",
                is_active=True,
            ))
        if db.scalar(select(DonationCategory).limit(1)) is None:
            db.add_all([
                DonationCategory(name_en="Regular", name_kn="ನಿಯಮಿತ", minimum_amount=365),
                DonationCategory(name_en="Supporter", name_kn="ಪೋಷಕ", minimum_amount=5000),
                DonationCategory(name_en="Honourable", name_kn="ಮಾನ್ಯ", minimum_amount=10000),
                DonationCategory(name_en="Donor", name_kn="ದಾನಿ", minimum_amount=100000),
                DonationCategory(name_en="Million Donor", name_kn="ಮಿಲಿಯನ್ ದಾನಿ", minimum_amount=1000000),
                DonationCategory(name_en="Centurion Donor", name_kn="ಶತಕೋಟಿ ದಾನಿ", minimum_amount=10000000),
            ])
        db.commit()
    finally:
        db.close()


seed()


def current_admin(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> AdminUser:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        admin_id = payload.get("sub")
        if not admin_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session") from exc
    admin = db.get(AdminUser, admin_id)
    if not admin or not admin.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Inactive or missing administrator")
    if admin.role not in {"ADMIN", "SUPER_ADMIN"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Administrator role required")
    return admin


def public_id() -> str:
    return "SGN" + "".join(str(secrets.randbelow(10)) for _ in range(9))


def utc_timestamp(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def send_donation_sms(donation: Donation) -> tuple[str, str | None]:
    if not settings.sms_enabled:
        return "DISABLED", None
    if not settings.msg91_auth_key or not settings.msg91_template_id:
        return "FAILED", None

    mobile = re.sub(r"\D", "", donation.donor.mobile)
    if not re.fullmatch(r"[6-9]\d{9}", mobile):
        return "FAILED", None

    amount = f"{Decimal(donation.amount):,.2f}"
    payload = {
        "template_id": settings.msg91_template_id,
        "mobiles": f"91{mobile}",
        "var1": donation.donor.full_name,
        "var2": amount,
        "var3": donation.public_id,
    }
    if settings.msg91_sender_id:
        payload["sender"] = settings.msg91_sender_id
    try:
        response = httpx.post(
            "https://api.msg91.com/api/v5/flow",
            headers={"authkey": settings.msg91_auth_key, "accept": "application/json"},
            json=payload,
            timeout=10,
        )
        payload = response.json() if response.content else {}
        if response.status_code >= 400:
            return "FAILED", str(payload)
        provider_id = (
            payload.get("request_id")
            or payload.get("message")
            or payload.get("data")
        )
        return "SENT", str(provider_id) if provider_id is not None else None
    except httpx.HTTPError as exc:
        return "FAILED", str(exc)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/funds")
def funds(db: Session = Depends(get_db)):
    return db.scalars(select(DonationFund).where(DonationFund.is_active)).all()


@app.get("/api/categories")
def categories(db: Session = Depends(get_db)):
    return db.scalars(select(DonationCategory).where(DonationCategory.is_active)).all()


@app.post("/api/donations", status_code=201)
def create_donation(payload: DonationCreate, db: Session = Depends(get_db)):
    fund = db.get(DonationFund, payload.fund_id)
    if not fund or not fund.is_active:
        raise HTTPException(404, "Donation fund not found")
    if payload.category_id:
        category = db.get(DonationCategory, payload.category_id)
        if not category or payload.amount < category.minimum_amount:
            raise HTTPException(400, "Amount is below the selected category minimum")

    existing = db.scalar(select(Donor).where(Donor.mobile == payload.donor.mobile))
    donor = existing or Donor(**payload.donor.model_dump(exclude_none=True))
    db.add(donor)
    db.flush()
    donation = Donation(
        public_id=public_id(),
        donor_id=donor.id,
        fund_id=fund.id,
        category_id=payload.category_id,
        amount=payload.amount,
        declaration_accepted=payload.declaration_accepted,
        status=PaymentStatus.INITIATED,
    )
    db.add(donation)
    db.commit()
    db.refresh(donation)
    return {"id": donation.public_id, "status": donation.status.value, "amount": str(donation.amount)}


@app.post("/api/donations/{public_id}/payment")
def submit_payment(public_id: str, payload: PaymentSubmit, db: Session = Depends(get_db)):
    donation = db.scalar(select(Donation).where(Donation.public_id == public_id))
    if not donation:
        raise HTTPException(404, "Donation not found")
    if donation.status != PaymentStatus.INITIATED:
        raise HTTPException(409, f"Payment details cannot be submitted from status {donation.status.value}")
    if payload.utr:
        if db.scalar(select(Donation).where(Donation.utr == payload.utr)):
            raise HTTPException(409, "UTR has already been submitted")
        if not re.fullmatch(r"[A-Za-z0-9]{6,64}", payload.utr):
            raise HTTPException(400, "Invalid UTR/reference number")
        donation.utr = payload.utr
    donation.bank_account = payload.bank_account
    donation.status = PaymentStatus.PENDING
    db.commit()
    return {"id": donation.public_id, "status": donation.status.value}


@app.post("/api/admin/login")
@limiter.limit("5/minute")
def admin_login(request: Request, form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    admin = db.scalar(select(AdminUser).where(AdminUser.email == form.username))
    if not admin or not pwd_context.verify(form.password, admin.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return {"access_token": create_token(admin.id), "token_type": "bearer"}


@app.get("/api/admin/dashboard")
def admin_dashboard(admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    verified = db.scalar(select(func.coalesce(func.sum(Donation.amount), 0)).where(Donation.status == PaymentStatus.SUCCESSFUL))
    pending = db.scalar(select(func.count(Donation.id)).where(Donation.status.in_([PaymentStatus.PENDING, PaymentStatus.UNDER_REVIEW])))
    donor_count = db.scalar(select(func.count(Donor.id)))
    donation_count = db.scalar(select(func.count(Donation.id)))
    recent = db.scalars(select(Donation).order_by(Donation.created_at.desc()).limit(10)).all()
    return {
        "verified_total": str(verified),
        "pending_count": pending,
        "donor_count": donor_count,
        "donation_count": donation_count,
        "recent": [{
            "id": item.public_id,
            "amount": str(item.amount),
            "status": item.status.value,
            "donor": item.donor.full_name,
            "created_at": utc_timestamp(item.created_at),
        } for item in recent],
    }


def admin_donation_filters(
    status_filter: list[PaymentStatus] | None,
    search: str | None,
    date_from: date | None,
    date_to: date | None,
):
    if date_from and date_to and date_from > date_to:
        raise HTTPException(400, "Start date must be on or before end date")

    filters = []
    if status_filter:
        filters.append(Donation.status.in_(status_filter))
    if search and search.strip():
        term = f"%{search.strip()}%"
        filters.append(or_(
            Donation.public_id.ilike(term),
            Donation.utr.ilike(term),
            Donor.full_name.ilike(term),
            Donor.mobile.ilike(term),
        ))
    if date_from:
        filters.append(Donation.created_at >= datetime.combine(date_from, time.min, tzinfo=timezone.utc))
    if date_to:
        filters.append(Donation.created_at < datetime.combine(date_to + timedelta(days=1), time.min, tzinfo=timezone.utc))
    return filters


def admin_donation_query(filters):
    return select(Donation).join(Donor).options(
        joinedload(Donation.donor),
        joinedload(Donation.fund),
        joinedload(Donation.category),
    ).where(*filters).order_by(Donation.created_at.desc())


def safe_csv_cell(value):
    text = "" if value is None else str(value)
    if text.lstrip("\ufeff \t\r\n").startswith(("=", "+", "-", "@")):
        return "'" + text
    return text


def stream_donation_csv(filters):
    output = StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(["Donation ID", "Created at", "Fund", "Category", "Amount", "Status", "UTR"])
    yield output.getvalue()

    with SessionLocal() as db:
        rows = db.scalars(admin_donation_query(filters).execution_options(yield_per=500))
        for donation in rows:
            output.seek(0)
            output.truncate(0)
            writer.writerow([
                safe_csv_cell(donation.public_id),
                safe_csv_cell(utc_timestamp(donation.created_at)),
                safe_csv_cell(donation.fund.name_en),
                safe_csv_cell(donation.category.name_en if donation.category else None),
                safe_csv_cell(donation.amount),
                safe_csv_cell(donation.status.value),
                safe_csv_cell(donation.utr),
            ])
            yield output.getvalue()


@app.get("/api/admin/donations")
def admin_donations(
    status_filter: list[PaymentStatus] | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    date_from: date | None = None,
    date_to: date | None = None,
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    admin: AdminUser = Depends(current_admin),
    db: Session = Depends(get_db),
):
    filters = admin_donation_filters(status_filter, search, date_from, date_to)
    total = db.scalar(
        select(func.count(Donation.id)).join(Donor).where(*filters)
    ) or 0
    items = db.scalars(admin_donation_query(filters).limit(limit).offset(offset)).all()
    return {
        "items": [{
            "id": item.public_id,
            "donor": item.donor.full_name,
            "mobile": item.donor.mobile,
            "amount": str(item.amount),
            "utr": item.utr,
            "status": item.status.value,
            "fund": item.fund.name_en,
            "category": item.category.name_en if item.category else None,
            "created_at": utc_timestamp(item.created_at),
        } for item in items],
        "total": total,
        "limit": limit,
        "offset": offset,
    }


@app.get("/api/admin/donations/export")
def admin_donation_export(
    status_filter: list[PaymentStatus] | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    date_from: date | None = None,
    date_to: date | None = None,
    admin: AdminUser = Depends(current_admin),
):
    filters = admin_donation_filters(status_filter, search, date_from, date_to)
    filename = f"donations-{date.today().isoformat()}.csv"
    return StreamingResponse(
        stream_donation_csv(filters),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )


@app.get("/api/admin/donations/{public_id}")
def admin_donation_detail(
    public_id: str,
    admin: AdminUser = Depends(current_admin),
    db: Session = Depends(get_db),
):
    donation = db.scalar(
        select(Donation).options(
            joinedload(Donation.donor),
            joinedload(Donation.fund),
            joinedload(Donation.category),
        ).where(Donation.public_id == public_id)
    )
    if not donation:
        raise HTTPException(404, "Donation not found")

    verifications = db.scalars(
        select(PaymentVerification)
        .where(PaymentVerification.donation_id == donation.id)
        .order_by(PaymentVerification.created_at.desc())
    ).all()
    sms_logs = db.scalars(
        select(SMSLog)
        .where(SMSLog.donation_id == donation.id)
        .order_by(SMSLog.created_at.desc())
    ).all()
    audit_logs = db.scalars(
        select(AdminAuditLog)
        .where(AdminAuditLog.entity_type == "Donation", AdminAuditLog.entity_id == donation.id)
        .order_by(AdminAuditLog.created_at.desc())
    ).all()

    return {
        "id": donation.public_id,
        "amount": str(donation.amount),
        "status": donation.status.value,
        "utr": donation.utr,
        "bank_account": donation.bank_account,
        "declaration_accepted": donation.declaration_accepted,
        "created_at": utc_timestamp(donation.created_at),
        "updated_at": utc_timestamp(donation.updated_at),
        "fund": donation.fund.name_en,
        "category": donation.category.name_en if donation.category else None,
        "donor": {
            "full_name": donation.donor.full_name,
            "guardian_name": donation.donor.guardian_name,
            "mobile": donation.donor.mobile,
            "city": donation.donor.city,
            "pin_code": donation.donor.pin_code,
        },
        "verifications": [{
            "action": item.action,
            "utr": item.utr,
            "verified_amount": str(item.verified_amount) if item.verified_amount is not None else None,
            "notes": item.notes,
            "created_at": utc_timestamp(item.created_at),
        } for item in verifications],
        "sms_logs": [{
            "status": item.status,
            "attempts": item.attempts,
            "created_at": utc_timestamp(item.created_at),
            "updated_at": utc_timestamp(item.updated_at),
        } for item in sms_logs],
        "audit_logs": [{
            "action": item.action,
            "created_at": utc_timestamp(item.created_at),
        } for item in audit_logs],
    }


@app.post("/api/admin/donations/{public_id}/verify")
def verify_donation(public_id: str, payload: VerificationAction, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    donation = db.scalar(select(Donation).where(Donation.public_id == public_id))
    if not donation:
        raise HTTPException(404, "Donation not found")
    if payload.action not in {"APPROVE", "REJECT"}:
        raise HTTPException(400, "Action must be APPROVE or REJECT")
    if donation.status not in {PaymentStatus.PENDING, PaymentStatus.UNDER_REVIEW}:
        raise HTTPException(409, f"Donation cannot be verified from status {donation.status.value}")
    if payload.action == "APPROVE":
        if not payload.utr:
            raise HTTPException(400, "Verified UTR is required")
        if not payload.verified_amount or payload.verified_amount != donation.amount:
            raise HTTPException(400, "Verified bank-credit amount must match the donation amount")
        if not payload.notes or not payload.notes.strip():
            raise HTTPException(400, "A verification note is required")
        existing = db.scalar(select(Donation).where(Donation.utr == payload.utr, Donation.id != donation.id))
        if existing:
            raise HTTPException(409, "UTR belongs to another donation")
        donation.utr = payload.utr
        donation.status = PaymentStatus.SUCCESSFUL
    else:
        if not payload.notes or not payload.notes.strip():
            raise HTTPException(400, "A rejection note is required")
        donation.status = PaymentStatus.REJECTED
    verification = PaymentVerification(
        donation_id=donation.id,
        action=payload.action,
        utr=payload.utr,
        verified_amount=payload.verified_amount,
        notes=payload.notes,
        admin_id=admin.id,
    )
    db.add(verification)
    db.add(AdminAuditLog(
        admin_id=admin.id,
        action=f"DONATION_{payload.action}",
        entity_type="Donation",
        entity_id=donation.id,
        details={"public_id": public_id, "notes": payload.notes},
    ))
    db.commit()
    if payload.action == "APPROVE":
        message = (
            f"Dear {donation.donor.full_name}, your donation of Rs. "
            f"{Decimal(donation.amount):,.2f} (Ref {donation.public_id}) has been verified."
        )
        sms_status, provider_message_id = send_donation_sms(donation)
        db.add(SMSLog(
            donation_id=donation.id,
            status=sms_status,
            provider_message_id=provider_message_id,
            message=message,
            attempts=1 if settings.sms_enabled else 0,
        ))
        db.commit()
    return {"id": donation.public_id, "status": donation.status.value}
