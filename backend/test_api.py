import csv
from io import StringIO
import random

import pytest
from pydantic import ValidationError
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.config import Settings
from app.database import SessionLocal
from app.main import app, create_token
from app.models import AdminAuditLog, AdminUser, Donation, DonationFund, Donor, PaymentStatus, PaymentVerification, SMSLog

client = TestClient(app)


def admin_token():
    response = client.post("/api/admin/login", data={
        "username": "admin@sgnbftrust.org",
        "password": "ChangeMe-2026!",
    })
    assert response.status_code == 200
    return response.json()["access_token"]


def create_donation():
    fund = client.get("/api/funds").json()[0]
    category = next(item for item in client.get("/api/categories").json() if item["name_en"] == "Regular")
    mobile = "9" + str(random.randint(100000000, 999999999))
    created = client.post("/api/donations", json={
        "donor": {"full_name": "Verification Test", "mobile": mobile, "birth_year": 1990},
        "fund_id": fund["id"],
        "category_id": category["id"],
        "amount": "365",
        "declaration_accepted": True,
    })
    assert created.status_code == 201
    donation_id = created.json()["id"]
    utr = str(random.randint(100000000000, 999999999999))
    payment = client.post(f"/api/donations/{donation_id}/payment", json={
        "utr": utr,
        "bank_account": "karnataka_bank",
    })
    assert payment.status_code == 200
    return donation_id, utr


def cleanup_donation(donation_id):
    with SessionLocal() as db:
        donation = db.scalar(select(Donation).where(Donation.public_id == donation_id))
        if not donation:
            return
        donor_id = donation.donor_id
        db.query(SMSLog).filter(SMSLog.donation_id == donation.id).delete()
        db.query(PaymentVerification).filter(PaymentVerification.donation_id == donation.id).delete()
        db.query(AdminAuditLog).filter(AdminAuditLog.entity_id == donation.id).delete()
        db.delete(donation)
        db.flush()
        remaining = db.scalar(select(Donation).where(Donation.donor_id == donor_id))
        if not remaining:
            donor = db.get(Donor, donor_id)
            if donor:
                db.delete(donor)
        db.commit()


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_production_configuration_rejects_development_defaults():
    with pytest.raises(ValidationError):
        Settings(
            environment="production",
            database_url="sqlite:///./sgnbf.db",
        )


def test_production_configuration_accepts_explicit_secrets_and_postgres():
    settings = Settings(
        environment="production",
        database_url="postgresql+psycopg://sgnbf:secret@db.example.org:5432/sgnbf",
        jwt_secret="a" * 64,
        admin_email="verified-admin@trust.org",
        admin_password="B" * 32,
        cors_origins="https://donate.trust.org",
    )
    assert settings.environment == "production"


@pytest.mark.parametrize(
    "override",
    [
        {"admin_email": "REPLACE_ME_WITH_VERIFIED_ADMIN_EMAIL"},
        {"cors_origins": "https://your-trust-domain.example"},
        {"cors_origins": "https://donate.trust.org/"},
        {"database_url": "postgresql+psycopg://user:password@host:5432/sgnbf"},
    ],
)
def test_production_configuration_rejects_placeholders(override):
    values = {
        "environment": "production",
        "database_url": "postgresql+psycopg://sgnbf:secret@db.example.org:5432/sgnbf",
        "jwt_secret": "a" * 64,
        "admin_email": "verified-admin@trust.org",
        "admin_password": "B" * 32,
        "cors_origins": "https://donate.trust.org",
    }
    values.update(override)
    with pytest.raises(ValidationError):
        Settings(**values)


def test_funds_and_categories_are_available():
    assert client.get("/api/funds").status_code == 200
    assert client.get("/api/categories").status_code == 200


def test_donation_requires_declaration():
    funds = client.get("/api/funds").json()
    response = client.post("/api/donations", json={
        "donor": {
            "full_name": "Test Donor",
            "mobile": "9876543210",
            "birth_year": 1990,
        },
        "fund_id": funds[0]["id"],
        "amount": "500",
        "declaration_accepted": False,
    })
    assert response.status_code == 422


def test_donation_can_be_created_without_birth_year():
    funds = client.get("/api/funds").json()
    category = next(item for item in client.get("/api/categories").json() if item["name_en"] == "Regular")
    mobile = "9" + str(random.randint(100000000, 999999999))
    response = client.post("/api/donations", json={
        "donor": {"full_name": "No Birth Year Donor", "mobile": mobile},
        "fund_id": funds[0]["id"],
        "category_id": category["id"],
        "amount": "365",
        "declaration_accepted": True,
    })
    assert response.status_code == 201
    donation_id = response.json()["id"]
    try:
        with SessionLocal() as db:
            donation = db.scalar(select(Donation).where(Donation.public_id == donation_id))
            assert donation.donor.birth_year is None
    finally:
        cleanup_donation(donation_id)


def test_admin_login_and_protected_dashboard():
    token = admin_token()
    assert client.get("/api/admin/dashboard").status_code == 401
    dashboard = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {token}"})
    assert dashboard.status_code == 200
    assert "verified_total" in dashboard.json()


def test_admin_donation_filters_and_pagination():
    donation_id, utr = create_donation()
    try:
        headers = {"Authorization": f"Bearer {admin_token()}"}
        assert client.get("/api/admin/donations").status_code == 401
        with SessionLocal() as db:
            donation = db.scalar(select(Donation).where(Donation.public_id == donation_id))
            created_date = donation.created_at.strftime("%Y-%m-%d")

        response = client.get(
            "/api/admin/donations",
            headers=headers,
            params={"search": utr, "status_filter": "PENDING", "limit": 1, "offset": 0},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["items"][0]["id"] == donation_id
        assert data["items"][0]["utr"] == utr

        filtered = client.get(
            "/api/admin/donations",
            headers=headers,
            params=[
                ("search", utr),
                ("status_filter", "PENDING"),
                ("status_filter", "UNDER_REVIEW"),
                ("date_from", created_date),
                ("date_to", created_date),
            ],
        )
        assert filtered.status_code == 200
        assert [item["id"] for item in filtered.json()["items"]] == [donation_id]

        next_page = client.get(
            "/api/admin/donations",
            headers=headers,
            params={"search": utr, "status_filter": "PENDING", "limit": 1, "offset": 1},
        )
        assert next_page.status_code == 200
        assert next_page.json()["items"] == []

        invalid_dates = client.get(
            "/api/admin/donations",
            headers=headers,
            params={"date_from": "2026-02-02", "date_to": "2026-02-01"},
        )
        assert invalid_dates.status_code == 400
    finally:
        cleanup_donation(donation_id)


def test_admin_can_download_all_filtered_transactions_without_donor_details():
    prefix = f"CSV{random.randint(10000000, 99999999)}"
    donor = Donor(
        full_name="CSV Export Private Donor",
        mobile="9" + str(random.randint(100000000, 999999999)),
        birth_year=1990,
    )
    donor_mobile = donor.mobile
    donation_ids = [f"{prefix}{index:02d}" for index in range(26)]
    with SessionLocal() as db:
        fund = db.scalar(select(DonationFund).limit(1))
        admin = db.scalar(select(AdminUser).where(AdminUser.email == "admin@sgnbftrust.org"))
        assert admin is not None
        token = create_token(admin.id)
        db.add(donor)
        db.flush()
        donor_id = donor.id
        db.add_all([
            Donation(
                public_id=donation_id,
                donor_id=donor.id,
                fund_id=fund.id,
                amount="125.00",
                status=PaymentStatus.PENDING,
                declaration_accepted=True,
                utr=f"{prefix}UTR{index:02d}",
            )
            for index, donation_id in enumerate(donation_ids)
        ])
        db.commit()

    try:
        assert client.get("/api/admin/donations/export").status_code == 401
        response = client.get(
            "/api/admin/donations/export",
            headers={"Authorization": f"Bearer {token}"},
            params={"search": prefix, "status_filter": "PENDING"},
        )
        assert response.status_code == 200
        assert response.headers["content-type"].startswith("text/csv")
        assert response.headers["content-disposition"].startswith("attachment;")
        rows = list(csv.reader(StringIO(response.text)))
        assert rows[0] == ["Donation ID", "Created at", "Fund", "Category", "Amount", "Status", "UTR"]
        assert len(rows) == 27
        assert {row[0] for row in rows[1:]} == set(donation_ids)
        assert "CSV Export Private Donor" not in response.text
        assert donor_mobile not in response.text
    finally:
        with SessionLocal() as db:
            db.query(Donation).filter(Donation.public_id.in_(donation_ids)).delete(synchronize_session=False)
            db.delete(db.get(Donor, donor_id))
            db.commit()


def test_admin_donation_detail_includes_verification_and_sms_history():
    donation_id, utr = create_donation()
    try:
        with SessionLocal() as db:
            donation = db.scalar(select(Donation).where(Donation.public_id == donation_id))
            db.add(SMSLog(
                donation_id=donation.id,
                status="FAILED",
                message="SMS delivery test",
                attempts=2,
            ))
            db.commit()

        headers = {"Authorization": f"Bearer {admin_token()}"}
        rejected = client.post(
            f"/api/admin/donations/{donation_id}/verify",
            headers=headers,
            json={"action": "REJECT", "notes": "Could not match bank credit"},
        )
        assert rejected.status_code == 200

        response = client.get(f"/api/admin/donations/{donation_id}", headers=headers)
        assert response.status_code == 200
        detail = response.json()
        assert detail["donor"]["full_name"] == "Verification Test"
        assert detail["status"] == "REJECTED"
        assert detail["utr"] == utr
        assert detail["verifications"][0]["action"] == "REJECT"
        assert detail["sms_logs"][0]["status"] == "FAILED"
        assert detail["sms_logs"][0]["attempts"] == 2
        assert detail["audit_logs"]
        assert client.get(f"/api/admin/donations/{donation_id}").status_code == 401
    finally:
        cleanup_donation(donation_id)


def test_admin_cannot_approve_with_mismatched_bank_amount():
    donation_id, utr = create_donation()
    try:
        response = client.post(
            f"/api/admin/donations/{donation_id}/verify",
            headers={"Authorization": f"Bearer {admin_token()}"},
            json={
                "action": "APPROVE",
                "utr": utr,
                "verified_amount": "300",
                "notes": "Test mismatch should be rejected",
            },
        )
        assert response.status_code == 400
        assert client.get(f"/api/donations/{donation_id}").status_code == 404
        with SessionLocal() as db:
            donation = db.scalar(select(Donation).where(Donation.public_id == donation_id))
            assert donation is not None
            assert donation.status.value == "PENDING"
    finally:
        cleanup_donation(donation_id)


def test_admin_can_verify_bank_matched_donation_once():
    donation_id, utr = create_donation()
    try:
        headers = {"Authorization": f"Bearer {admin_token()}"}
        payload = {
            "action": "APPROVE",
            "utr": utr,
            "verified_amount": "365",
            "notes": "Matched to the bank statement",
        }
        response = client.post(f"/api/admin/donations/{donation_id}/verify", headers=headers, json=payload)
        assert response.status_code == 200
        assert response.json()["status"] == "SUCCESSFUL"

        duplicate = client.post(f"/api/admin/donations/{donation_id}/verify", headers=headers, json=payload)
        assert duplicate.status_code == 409
    finally:
        cleanup_donation(donation_id)


def test_duplicate_utr_cannot_be_submitted_for_another_donation():
    first_id, utr = create_donation()
    second_fund = client.get("/api/funds").json()[0]
    second_category = next(item for item in client.get("/api/categories").json() if item["name_en"] == "Regular")
    second_mobile = "9" + str(random.randint(100000000, 999999999))
    second = client.post("/api/donations", json={
        "donor": {"full_name": "Duplicate UTR Test", "mobile": second_mobile, "birth_year": 1990},
        "fund_id": second_fund["id"],
        "category_id": second_category["id"],
        "amount": "365",
        "declaration_accepted": True,
    })
    assert second.status_code == 201
    second_id = second.json()["id"]
    try:
        response = client.post(f"/api/donations/{second_id}/payment", json={
            "utr": utr,
            "bank_account": "karnataka_bank",
        })
        assert response.status_code == 409
    finally:
        cleanup_donation(first_id)
        cleanup_donation(second_id)
