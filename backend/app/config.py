from typing import Literal
from urllib.parse import urlsplit

from pydantic import model_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    environment: Literal["development", "test", "production"] = "development"
    database_url: str = "sqlite:///./sgnbf.db"
    jwt_secret: str = "local-development-only-secret"
    jwt_algorithm: str = "HS256"
    admin_email: str = "admin@sgnbftrust.org"
    admin_password: str = "ChangeMe-2026!"
    cors_origins: str = "http://localhost:3000"
    sms_enabled: bool = False
    msg91_auth_key: str = ""
    msg91_template_id: str = ""
    msg91_sender_id: str = ""

    model_config = {"env_file": ".env", "extra": "ignore"}

    @model_validator(mode="after")
    def validate_production_configuration(self):
        if self.environment == "production":
            if not self.database_url.startswith("postgresql+psycopg://"):
                raise ValueError("Production requires a PostgreSQL DATABASE_URL using psycopg")
            if any(value in self.database_url.lower() for value in ("replace_me", "user:password@", "@host:")):
                raise ValueError("Set the production PostgreSQL DATABASE_URL")
            if len(self.jwt_secret) < 32 or self.jwt_secret == "local-development-only-secret" or "replace_me" in self.jwt_secret.lower():
                raise ValueError("Production requires a randomly generated JWT_SECRET of at least 32 characters")
            if len(self.admin_password.encode("utf-8")) < 20 or len(self.admin_password.encode("utf-8")) > 72:
                raise ValueError("Production ADMIN_PASSWORD must be 20–72 bytes for bcrypt")
            if self.admin_password == "ChangeMe-2026!" or "replace_me" in self.admin_password.lower():
                raise ValueError("Replace the development administrator password before production")
            email = self.admin_email.strip().lower()
            if (
                email == "admin@sgnbftrust.org"
                or "@" not in email
                or any(value in email for value in ("replace_me", "example", "your-"))
            ):
                raise ValueError("Set the verified production administrator email")
            origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
            if not origins or "*" in origins:
                raise ValueError("Production CORS_ORIGINS must list explicit frontend origins")
            for origin in origins:
                parsed_origin = urlsplit(origin)
                if (
                    parsed_origin.scheme != "https"
                    or not parsed_origin.netloc
                    or parsed_origin.username is not None
                    or parsed_origin.password is not None
                    or parsed_origin.path
                    or parsed_origin.query
                    or parsed_origin.fragment
                    or any(value in origin.lower() for value in ("replace_me", "example", "your-"))
                ):
                    raise ValueError("Production CORS_ORIGINS must be explicit HTTPS origins, not placeholders")
        return self


settings = Settings()
