"""Fixtures for the wine_rack tests."""

from __future__ import annotations

from typing import TYPE_CHECKING

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wine_rack.const import DOMAIN

if TYPE_CHECKING:
    from pathlib import Path

    from homeassistant.core import HomeAssistant


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Let Home Assistant load the wine_rack custom integration."""
    return enable_custom_integrations


@pytest.fixture
async def setup_wine_rack(hass: HomeAssistant, tmp_path: Path) -> MockConfigEntry:
    """Set up the wine rack with an empty media folder; return its entry."""
    hass.config.media_dirs = {"local": str(tmp_path)}
    entry = MockConfigEntry(domain=DOMAIN, title="Wine rack")
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    return entry
