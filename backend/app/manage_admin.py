from sqlalchemy import select

from app.config import settings
from app.database import SessionLocal
from app.models import AdminUser
from passlib.context import CryptContext


password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def main() -> None:
    db = SessionLocal()
    try:
        admin = db.scalar(select(AdminUser).where(AdminUser.email == settings.admin_email))
        password_hash = password_context.hash(settings.admin_password)
        if admin:
            admin.password_hash = password_hash
            admin.is_active = True
            admin.role = "SUPER_ADMIN"
            action = "Updated"
        else:
            db.add(AdminUser(
                email=settings.admin_email,
                password_hash=password_hash,
                role="SUPER_ADMIN",
                is_active=True,
            ))
            action = "Created"
        db.commit()
        print(f"{action} administrator account for {settings.admin_email}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
