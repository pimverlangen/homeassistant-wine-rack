"""The wine_rack integration: a wine rack inventory for Home Assistant."""

from __future__ import annotations

from pathlib import Path
from typing import TYPE_CHECKING

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.core import callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.loader import async_get_integration

from .const import CARD_URL, DOMAIN, SIGNAL_RACK_CHANGED
from .models import WineRackData
from .photos import PhotoUploadView, async_cleanup_unreferenced_photos
from .store import WineRackStore
from .websocket import async_register_websocket_commands

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from homeassistant.helpers.typing import ConfigType

    from .models import WineRackConfigEntry

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS = [Platform.SENSOR]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the views, websocket commands and card once, not per entry reload."""
    hass.http.register_view(PhotoUploadView)
    async_register_websocket_commands(hass)
    card_path = Path(__file__).parent / "frontend" / "wine-rack-card.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(card_path))]
    )
    integration = await async_get_integration(hass, DOMAIN)
    add_extra_js_url(hass, f"{CARD_URL}?v={integration.version}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Set up the wine rack from a config entry."""
    store = WineRackStore(hass)
    await store.async_load()
    await async_cleanup_unreferenced_photos(hass, store)
    entry.runtime_data = WineRackData(store=store)

    @callback
    def announce_rack_change() -> None:
        async_dispatcher_send(hass, SIGNAL_RACK_CHANGED, store)

    entry.async_on_unload(store.async_add_listener(announce_rack_change))
    announce_rack_change()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: WineRackConfigEntry) -> bool:
    """Unload the wine rack config entry, saving changes the save delay holds back."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        await entry.runtime_data.store.async_save()
    return unload_ok
