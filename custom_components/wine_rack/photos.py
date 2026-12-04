"""Label photos: upload, resizing, thumbnails and deleting unused ones."""

from __future__ import annotations

import uuid
from http import HTTPStatus
from pathlib import Path
from typing import TYPE_CHECKING, BinaryIO

from aiohttp import web
from aiohttp.web_request import FileField
from homeassistant.components import media_source
from homeassistant.components.http import KEY_HASS, HomeAssistantView
from homeassistant.util import dt as dt_util
from PIL import Image, ImageOps, UnidentifiedImageError

from .const import (
    JPEG_QUALITY,
    MAX_UPLOAD_BYTES,
    MEDIA_SUBDIR,
    PHOTO_LONG_EDGE,
    THUMB_LONG_EDGE,
    THUMB_SUFFIX,
    UNREFERENCED_PHOTO_MAX_AGE,
)

if TYPE_CHECKING:
    from collections.abc import Iterable

    from homeassistant.core import HomeAssistant

    from .store import WineRackStore


class PhotoUploadView(HomeAssistantView):
    """Take a label photo, store it resized with a thumbnail, return its id."""

    url = "/api/wine_rack/photo"
    name = "api:wine_rack:photo"

    async def post(self, request: web.Request) -> web.Response:
        """Handle a multipart upload with the photo in the `photo` field."""
        request._client_max_size = MAX_UPLOAD_BYTES  # noqa: SLF001
        try:
            data = await request.post()
        except web.HTTPRequestEntityTooLarge:
            return self.json({"code": "too_large"}, HTTPStatus.BAD_REQUEST)

        upload = data.get("photo")
        if not isinstance(upload, FileField):
            return self.json({"code": "invalid_image"}, HTTPStatus.BAD_REQUEST)

        hass = request.app[KEY_HASS]
        try:
            photo = await hass.async_add_executor_job(read_photo, upload.file)
        except UnidentifiedImageError, OSError, Image.DecompressionBombError:
            return self.json({"code": "invalid_image"}, HTTPStatus.BAD_REQUEST)

        photo_id = uuid.uuid4().hex
        full_path, thumb_path = photo_paths(hass, photo_id)
        await hass.async_add_executor_job(write_photo, photo, full_path, thumb_path)
        return self.json({"photo_id": photo_id})


def photo_folder(hass: HomeAssistant) -> Path:
    """Return the media folder that holds the wine rack photos."""
    return Path(hass.config.media_dirs["local"]) / MEDIA_SUBDIR


def photo_filename(photo_id: str) -> str:
    """Return the file name of a photo in the media folder."""
    return f"{photo_id}.jpg"


def photo_paths(hass: HomeAssistant, photo_id: str) -> tuple[Path, Path]:
    """Return the paths of a photo and of its thumbnail."""
    folder = photo_folder(hass)
    return folder / photo_filename(photo_id), folder / f"{photo_id}{THUMB_SUFFIX}.jpg"


def photo_media_content_id(photo_id: str) -> str:
    """Return the media source id of a photo in the local media folder."""
    return media_source.generate_media_source_id(
        media_source.DOMAIN, f"local/{MEDIA_SUBDIR}/{photo_filename(photo_id)}"
    )


def read_photo(source: BinaryIO) -> Image.Image:
    """
    Decode an uploaded image at most PHOTO_LONG_EDGE wide or high, upright.

    Shrinking before the image loads lets Pillow decode a JPEG at a reduced
    scale, so a large phone photo never sits in memory at full size.
    """
    with Image.open(source) as image:
        image.thumbnail((PHOTO_LONG_EDGE, PHOTO_LONG_EDGE))
        return ImageOps.exif_transpose(image).convert("RGB")


def write_photo(photo: Image.Image, full_path: Path, thumb_path: Path) -> None:
    """Write the photo as JPEG, then shrink it in place and write the thumbnail."""
    full_path.parent.mkdir(parents=True, exist_ok=True)
    photo.save(full_path, "JPEG", quality=JPEG_QUALITY)
    photo.thumbnail((THUMB_LONG_EDGE, THUMB_LONG_EDGE))
    photo.save(thumb_path, "JPEG", quality=JPEG_QUALITY)


async def async_delete_photo_if_unreferenced(
    hass: HomeAssistant, store: WineRackStore, photo_id: str | None
) -> None:
    """Delete a photo and its thumbnail unless a bottle or history entry uses it."""
    if photo_id is None or store.is_photo_referenced(photo_id):
        return
    await hass.async_add_executor_job(delete_files, photo_paths(hass, photo_id))


async def async_cleanup_unreferenced_photos(
    hass: HomeAssistant, store: WineRackStore
) -> int:
    """Delete photo files nothing uses that are older than a day; return how many."""
    cutoff = (dt_util.utcnow() - UNREFERENCED_PHOTO_MAX_AGE).timestamp()
    old_files = await hass.async_add_executor_job(
        photo_files_older_than, photo_folder(hass), cutoff
    )
    unreferenced_files = [
        path for path in old_files if not store.is_photo_referenced(photo_id_of(path))
    ]
    await hass.async_add_executor_job(delete_files, unreferenced_files)
    return len(unreferenced_files)


def photo_files_older_than(folder: Path, cutoff: float) -> list[Path]:
    """Return the photo files last changed before the `cutoff` timestamp."""
    return [path for path in folder.glob("*.jpg") if path.stat().st_mtime < cutoff]


def photo_id_of(path: Path) -> str:
    """Return the photo id a photo or thumbnail file belongs to."""
    return path.stem.removesuffix(THUMB_SUFFIX)


def delete_files(paths: Iterable[Path]) -> None:
    """Delete the files that exist."""
    for path in paths:
        path.unlink(missing_ok=True)
