"""The wine_rack integration: a wine rack inventory for Home Assistant."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.helpers import config_validation as cv

from .const import DOMAIN
from .models import WineRackData
from .photos import PhotoUploadView, async_cleanup_unreferenced_photos
from .store import WineRackStore

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from homeassistant.helpers.typing import ConfigType

    from .models import WineRackConfigEntry

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the photo upload view once, so entry reloads do not repeat it."""
    hass.http.register_view(PhotoUploadView)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Set up the wine rack from a config entry."""
    store = WineRackStore(hass)
    await store.async_load()
    await async_cleanup_unreferenced_photos(hass, store)
    entry.runtime_data = WineRackData(store=store)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Unload the wine rack config entry."""
    await entry.runtime_data.store.async_save()
    return True
