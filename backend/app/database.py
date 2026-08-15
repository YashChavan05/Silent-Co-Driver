"""
MongoDB connection management using Motor (async driver).
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import get_settings

settings = get_settings()

_client: AsyncIOMotorClient | None = None  # type: ignore[type-arg]


def get_client() -> AsyncIOMotorClient:  # type: ignore[type-arg]
    global _client
    if _client is None:
        uri = settings.mongodb_uri

        # For Atlas URIs, ensure TLS params are present.
        # Python 3.11 + OpenSSL 3.x requires tlsAllowInvalidCertificates
        # to bypass the TLSV1_ALERT_INTERNAL_ERROR on some Atlas clusters.
        if "mongodb+srv://" in uri or "mongodb.net" in uri:
            separator = "&" if "?" in uri else "?"
            if "tlsAllowInvalidCertificates" not in uri:
                uri = f"{uri}{separator}tlsAllowInvalidCertificates=true"
            if "tls=true" not in uri and "ssl=true" not in uri:
                uri = f"{uri}&tls=true"

        _client = AsyncIOMotorClient(
            uri,
            serverSelectionTimeoutMS=20_000,   # 20s — Atlas needs more time than local
            connectTimeoutMS=20_000,
            socketTimeoutMS=20_000,
            tls=True,
            tlsAllowInvalidCertificates=True,   # fixes Python 3.11 OpenSSL TLS handshake
        )
    return _client


def get_db() -> AsyncIOMotorDatabase:  # type: ignore[type-arg]
    return get_client()[settings.mongodb_db]


async def close_db() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None


async def ping_db() -> bool:
    try:
        await get_client().admin.command("ping")
        return True
    except Exception:
        return False
