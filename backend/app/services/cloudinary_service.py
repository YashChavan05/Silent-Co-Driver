"""
Cloudinary service — upload audio files and get permanent CDN URLs.

Uploads are tagged with the event_id so they can be found/deleted later.
Returns the secure HTTPS URL that the frontend <audio> tag can use directly.
"""

import io

import cloudinary
import cloudinary.uploader

from app.config import get_settings

settings = get_settings()


def _configure() -> None:
    """Configure the Cloudinary SDK from settings (called once per upload)."""
    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )


async def upload_audio(
    audio_bytes: bytes,
    filename: str,
    event_id: str,
) -> str:
    """
    Upload audio bytes to Cloudinary.

    Returns the secure HTTPS URL of the uploaded file.
    Raises an exception if the upload fails.
    """
    _configure()

    # Strip extension for the public_id — Cloudinary adds it back
    public_id = f"silent-co-driver/radio/{event_id}"

    # cloudinary.uploader.upload is synchronous but fast (just HTTP POST)
    result = cloudinary.uploader.upload(
        io.BytesIO(audio_bytes),
        public_id=public_id,
        resource_type="video",   # Cloudinary uses "video" for audio files
        format="mp3",
        overwrite=True,
        tags=["radio", "silent-co-driver", event_id],
        context={"caption": filename},
    )

    url: str = result.get("secure_url", "")
    if not url:
        raise RuntimeError(f"Cloudinary upload failed — no URL in response: {result}")

    return url
