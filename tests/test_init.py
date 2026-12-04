"""Tests for setting up and unloading the wine_rack integration."""

from __future__ import annotations

from http import HTTPStatus
from typing import TYPE_CHECKING

import pytest
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wine_rack.const import DOMAIN

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from pytest_homeassistant_custom_component.typing import ClientSessionGenerator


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


@pytest.mark.usefixtures("setup_wine_rack")
async def test_card_is_served_and_loaded_by_the_frontend(
    hass: HomeAssistant, hass_client: ClientSessionGenerator
) -> None:
    """The card bundle is served and the frontend loads it without a resource."""
    client = await hass_client()

    response = await client.get("/wine_rack/wine-rack-card.js")

    assert response.status == HTTPStatus.OK
    assert "wine-rack-card" in await response.text()
    assert (
        "/wine_rack/wine-rack-card.js?v=0.0.0" in hass.data[DATA_EXTRA_MODULE_URL].urls
    )
