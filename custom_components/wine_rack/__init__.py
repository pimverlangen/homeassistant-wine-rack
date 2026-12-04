"""The wine_rack integration: a wine rack inventory for Home Assistant."""

from __future__ import annotations

from typing import TYPE_CHECKING

from .models import WineRackData
from .store import WineRackStore

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .models import WineRackConfigEntry


async def async_setup_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Set up the wine rack from a config entry."""
    store = WineRackStore(hass)
    await store.async_load()
    entry.runtime_data = WineRackData(store=store)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Unload the wine rack config entry."""
    await entry.runtime_data.store.async_save()
    return True
