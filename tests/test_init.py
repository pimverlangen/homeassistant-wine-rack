"""Tests for setting up and unloading the wine_rack integration."""

from __future__ import annotations

from typing import TYPE_CHECKING

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wine_rack.const import DOMAIN

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant


async def test_reload_keeps_changes_not_yet_saved(hass: HomeAssistant) -> None:
    """A reload right after a change still has the change."""
    entry = MockConfigEntry(domain=DOMAIN, title="Wine rack")
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    entry.runtime_data.store.async_add_bottle("C4", {"name": "Rioja Reserva"})

    await hass.config_entries.async_reload(entry.entry_id)

    assert entry.runtime_data.store.as_dict()["bottles"]["C4"]["name"] == (
        "Rioja Reserva"
    )
