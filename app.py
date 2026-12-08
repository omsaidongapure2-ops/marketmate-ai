import os
import secrets
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

from backend.database import init_db
from backend.routes.api import api


app = Flask(__name__, static_folder=str(ROOT / "frontend"), static_url_path="/static")
app.config.update(
    SECRET_KEY=os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE", "false").lower() == "true",
    MAX_CONTENT_LENGTH=64 * 1024,
)
app.register_blueprint(api)
init_db()


@app.get("/")
def home():
    return send_from_directory(ROOT / "frontend", "index.html")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.errorhandler(413)
def request_too_large(_error):
    return jsonify({"error": "Request is too large."}), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "5000")),
            debug=os.environ.get("FLASK_DEBUG", "false").lower() == "true")
