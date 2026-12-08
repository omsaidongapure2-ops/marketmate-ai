import os

os.environ.setdefault("DATABASE_PATH", "/tmp/marketmate.db")
os.environ.setdefault("COOKIE_SECURE", "true")

from backend.app import app

__all__ = ["app"]
