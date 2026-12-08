import base64
import hashlib
import hmac
import os
from pathlib import Path
import time


SESSION_COOKIE = "admin_session"
SESSION_TTL_SECONDS = 8 * 60 * 60

# PBKDF2-хеш пароля admin123 для первого запуска.
DEFAULT_PASSWORD_HASH = (
    "pbkdf2_sha256$100000$"
    "b8y4u2H1m6K9w3Q7"
    "$YkzB4Npum1os4lWB-2qsFTtoCgS6ieNM6fM4NT8Joik"
)

ENV_PATH = Path(__file__).parent.parent / ".env"


def load_env_file():
    if not ENV_PATH.exists():
        return

    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip("\"'")
        if key and key not in os.environ:
            os.environ[key] = value


load_env_file()


def get_password_hash():
    return os.environ.get("ADMIN_PASSWORD_HASH", DEFAULT_PASSWORD_HASH)


def get_username():
    return os.environ.get("ADMIN_USERNAME", "admin").strip()


def verify_password(password: str, encoded_hash: str):
    try:
        algorithm, iterations, salt, expected = encoded_hash.split("$", 3)
    except ValueError:
        return False

    if algorithm != "pbkdf2_sha256":
        return False

    try:
        iterations = int(iterations)
        actual = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            iterations,
        )
    except (TypeError, ValueError):
        return False

    expected_bytes = base64.urlsafe_b64decode(expected + "=" * (-len(expected) % 4))
    return hmac.compare_digest(actual, expected_bytes)


def get_session_secret():
    return os.environ.get(
        "ADMIN_SESSION_SECRET",
        "sport-nutrition-local-development-secret",
    )


def create_session_cookie():
    payload = str(int(time.time())).encode("utf-8")
    encoded_payload = base64.urlsafe_b64encode(payload).rstrip(b"=")
    signature = hmac.new(
        get_session_secret().encode("utf-8"),
        encoded_payload,
        hashlib.sha256,
    ).digest()
    encoded_signature = base64.urlsafe_b64encode(signature).rstrip(b"=")
    return encoded_payload + b"." + encoded_signature


def valid_session_cookie(cookie_value):
    if not cookie_value:
        return False

    try:
        encoded_payload, encoded_signature = cookie_value.encode("utf-8").split(b".")
        payload = base64.urlsafe_b64decode(
            encoded_payload + b"=" * (-len(encoded_payload) % 4)
        )
        supplied_signature = base64.urlsafe_b64decode(
            encoded_signature + b"=" * (-len(encoded_signature) % 4)
        )
        signature = hmac.new(
            get_session_secret().encode("utf-8"),
            encoded_payload,
            hashlib.sha256,
        ).digest()

        if not hmac.compare_digest(supplied_signature, signature):
            return False

        created_at = int(payload.decode("ascii"))
        age = int(time.time()) - created_at
        return 0 <= age <= SESSION_TTL_SECONDS
    except (ValueError, TypeError, UnicodeDecodeError):
        return False
