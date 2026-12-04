"""Tests for the wine_rack integration."""

from __future__ import annotations

from typing import TYPE_CHECKING

from PIL import Image

from custom_components.wine_rack.photos import photo_paths, write_photo

if TYPE_CHECKING:
    from pathlib import Path

    from homeassistant.core import HomeAssistant


def write_photo_files(hass: HomeAssistant, photo_id: str) -> tuple[Path, Path]:
    """Create the full and thumb files of a photo and return their paths."""
    full_path, thumb_path = photo_paths(hass, photo_id)
    write_photo(Image.new("RGB", (10, 10)), full_path, thumb_path)
    return full_path, thumb_path
