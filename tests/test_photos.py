"""Tests for wine rack photo uploads and cleanup."""

from __future__ import annotations

import io
import os
import time
from datetime import timedelta
from http import HTTPStatus
from typing import TYPE_CHECKING, Any

import pytest
from PIL import ExifTags, Image
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wine_rack.const import (
    DOMAIN,
    MAX_UPLOAD_BYTES,
    UNREFERENCED_PHOTO_MAX_AGE,
)
from custom_components.wine_rack.photos import (
    async_cleanup_unreferenced_photos,
    async_delete_photo_if_unreferenced,
    photo_folder,
    photo_paths,
    write_photo,
)

if TYPE_CHECKING:
    from pathlib import Path

    from homeassistant.core import HomeAssistant
    from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

    from custom_components.wine_rack.store import WineRackStore

HOME_ASSISTANT_DEFAULT_MAX_BODY_BYTES = 16 * 1024 * 1024

UPLOAD_URL = "/api/wine_rack/photo"
UNUSED_PHOTO_ID = "0f0e0d0c0b0a09080706050403020100"
RECENT_PHOTO_ID = "00112233445566778899aabbccddeeff"
USED_PHOTO_ID = "ffeeddccbbaa99887766554433221100"
EXIF_ROTATE_90_CLOCKWISE = 6


@pytest.fixture
async def store(hass: HomeAssistant, tmp_path: Path) -> WineRackStore:
    """Set up the wine rack with an empty media folder; return its store."""
    hass.config.media_dirs = {"local": str(tmp_path)}
    entry = MockConfigEntry(domain=DOMAIN, title="Wine rack")
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    return entry.runtime_data.store


def jpeg_bytes(width: int, height: int, exif: Image.Exif | None = None) -> bytes:
    """Return a JPEG of the given size."""
    buffer = io.BytesIO()
    Image.new("RGB", (width, height), "darkred").save(
        buffer, "JPEG", exif=exif or Image.Exif()
    )
    return buffer.getvalue()


def write_photo_files(hass: HomeAssistant, photo_id: str) -> tuple[Path, Path]:
    """Create the full and thumb files of a photo and return their paths."""
    full_path, thumb_path = photo_paths(hass, photo_id)
    write_photo(Image.new("RGB", (10, 10)), full_path, thumb_path)
    return full_path, thumb_path


def make_older_than_cleanup_age(*paths: Path) -> None:
    """Set the files' modification time to an hour past the cleanup age."""
    age = UNREFERENCED_PHOTO_MAX_AGE + timedelta(hours=1)
    old = time.time() - age.total_seconds()
    for path in paths:
        os.utime(path, (old, old))


@pytest.mark.usefixtures("store")
async def test_upload_jpeg_writes_full_and_thumb(
    hass: HomeAssistant, hass_client: ClientSessionGenerator
) -> None:
    """An upload is stored at 1600 px and as a 256 px thumbnail, both JPEG."""
    client = await hass_client()

    response = await client.post(
        UPLOAD_URL, data={"photo": io.BytesIO(jpeg_bytes(4000, 3000))}
    )

    assert response.status == HTTPStatus.OK
    photo_id = (await response.json())["photo_id"]
    full_path, thumb_path = photo_paths(hass, photo_id)
    with Image.open(full_path) as full:
        assert full.format == "JPEG"
        assert full.size == (1600, 1200)
    with Image.open(thumb_path) as thumb:
        assert thumb.format == "JPEG"
        assert thumb.size == (256, 192)


@pytest.mark.usefixtures("store")
async def test_upload_applies_exif_orientation(
    hass: HomeAssistant, hass_client: ClientSessionGenerator
) -> None:
    """A landscape photo taken in portrait comes out portrait."""
    exif = Image.Exif()
    exif[ExifTags.Base.Orientation] = EXIF_ROTATE_90_CLOCKWISE
    client = await hass_client()

    response = await client.post(
        UPLOAD_URL, data={"photo": io.BytesIO(jpeg_bytes(400, 300, exif))}
    )

    photo_id = (await response.json())["photo_id"]
    full_path, _ = photo_paths(hass, photo_id)
    with Image.open(full_path) as full:
        assert full.size == (300, 400)


@pytest.mark.usefixtures("store")
async def test_upload_rejects_non_image(
    hass: HomeAssistant, hass_client: ClientSessionGenerator
) -> None:
    """PDFs and truncated JPEGs are rejected and leave no files."""
    truncated_jpeg = jpeg_bytes(400, 300)[:300]
    client = await hass_client()

    for content in (b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n1 0 obj\n", truncated_jpeg):
        response = await client.post(UPLOAD_URL, data={"photo": io.BytesIO(content)})

        assert response.status == HTTPStatus.BAD_REQUEST
        assert await response.json() == {"code": "invalid_image"}
    assert list(photo_folder(hass).glob("*")) == []


@pytest.mark.usefixtures("store")
async def test_upload_rejects_over_20mb(hass_client: ClientSessionGenerator) -> None:
    """An upload over 20 MB is rejected as too large."""
    client = await hass_client()

    response = await client.post(
        UPLOAD_URL, data={"photo": io.BytesIO(b"\xff" * (MAX_UPLOAD_BYTES + 1))}
    )

    assert response.status == HTTPStatus.BAD_REQUEST
    assert await response.json() == {"code": "too_large"}


@pytest.mark.usefixtures("store")
async def test_upload_allows_up_to_20mb(hass_client: ClientSessionGenerator) -> None:
    """A body over Home Assistant's default limit but under 20 MB gets decoded."""
    client = await hass_client()

    response = await client.post(
        UPLOAD_URL,
        data={
            "photo": io.BytesIO(b"\xff" * (HOME_ASSISTANT_DEFAULT_MAX_BODY_BYTES + 1))
        },
    )

    assert response.status == HTTPStatus.BAD_REQUEST
    assert await response.json() == {"code": "invalid_image"}


@pytest.mark.usefixtures("store")
async def test_upload_requires_auth(
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """Uploading needs a logged-in user."""
    client = await hass_client_no_auth()

    response = await client.post(
        UPLOAD_URL, data={"photo": io.BytesIO(jpeg_bytes(40, 30))}
    )

    assert response.status == HTTPStatus.UNAUTHORIZED


async def test_delete_keeps_referenced_photo(
    hass: HomeAssistant, store: WineRackStore
) -> None:
    """A photo a bottle still uses is not deleted."""
    full_path, thumb_path = write_photo_files(hass, USED_PHOTO_ID)
    store.async_add_bottle("C4", {"name": "Rioja", "photo_id": USED_PHOTO_ID})

    await async_delete_photo_if_unreferenced(hass, store, USED_PHOTO_ID)

    assert full_path.exists()
    assert thumb_path.exists()


async def test_delete_removes_unreferenced_photo(
    hass: HomeAssistant, store: WineRackStore
) -> None:
    """A photo nothing uses is deleted with its thumbnail."""
    full_path, thumb_path = write_photo_files(hass, UNUSED_PHOTO_ID)

    await async_delete_photo_if_unreferenced(hass, store, UNUSED_PHOTO_ID)

    assert not full_path.exists()
    assert not thumb_path.exists()


async def test_cleanup_removes_only_old_unreferenced(
    hass: HomeAssistant, store: WineRackStore
) -> None:
    """Startup cleanup deletes unused photos older than a day, nothing else."""
    old_unused = write_photo_files(hass, UNUSED_PHOTO_ID)
    make_older_than_cleanup_age(*old_unused)
    new_unused = write_photo_files(hass, RECENT_PHOTO_ID)
    old_used = write_photo_files(hass, USED_PHOTO_ID)
    make_older_than_cleanup_age(*old_used)
    store.async_add_bottle("C4", {"name": "Rioja", "photo_id": USED_PHOTO_ID})

    removed = await async_cleanup_unreferenced_photos(hass, store)

    assert removed == 2
    assert not any(path.exists() for path in old_unused)
    assert all(path.exists() for path in (*new_unused, *old_used))


async def test_setup_cleans_up_photos_the_saved_rack_does_not_use(
    hass: HomeAssistant, hass_storage: dict[str, Any], tmp_path: Path
) -> None:
    """Setup deletes old unused photos and keeps those of saved bottles."""
    hass.config.media_dirs = {"local": str(tmp_path)}
    used = write_photo_files(hass, USED_PHOTO_ID)
    unused = write_photo_files(hass, UNUSED_PHOTO_ID)
    make_older_than_cleanup_age(*used, *unused)
    hass_storage[DOMAIN] = {
        "version": 1,
        "minor_version": 1,
        "key": DOMAIN,
        "data": {"bottles": {"C4": saved_bottle(USED_PHOTO_ID)}, "history": []},
    }
    entry = MockConfigEntry(domain=DOMAIN, title="Wine rack")
    entry.add_to_hass(hass)

    await hass.config_entries.async_setup(entry.entry_id)

    assert all(path.exists() for path in used)
    assert not any(path.exists() for path in unused)


def saved_bottle(photo_id: str) -> dict[str, Any]:
    """Return a bottle as the store saves it, with the given photo."""
    return {
        "id": "5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a5a",
        "name": "Rioja Reserva",
        "producer": None,
        "vintage": None,
        "type": None,
        "region": None,
        "notes": None,
        "photo_id": photo_id,
        "added_at": "2026-03-12",
    }
