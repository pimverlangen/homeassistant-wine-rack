"""Sensor platform for the wine rack: how many bottles it holds."""

from __future__ import annotations

from collections import Counter
from typing import TYPE_CHECKING

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo

from .const import DOMAIN, SLOT_IDS, WINE_TYPES

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

    from .models import WineRackConfigEntry
    from .store import WineRackStore


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WineRackConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the bottle count sensor."""
    async_add_entities([BottleCountSensor(entry, entry.runtime_data.store)])


class BottleCountSensor(SensorEntity):
    """The number of bottles in the rack, with counts per wine type."""

    _attr_has_entity_name = True
    _attr_translation_key = "bottles"
    _attr_native_unit_of_measurement = "bottles"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_should_poll = False

    def __init__(self, entry: WineRackConfigEntry, store: WineRackStore) -> None:
        """Initialize the sensor for the wine rack entry."""
        self._store = store
        self._attr_unique_id = f"{entry.entry_id}_bottles"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        """Count the rack now and again after every change to it."""
        self._count_rack()
        self.async_on_remove(self._store.async_add_listener(self._async_rack_changed))

    @callback
    def _async_rack_changed(self) -> None:
        """Count the changed rack and write the new state."""
        self._count_rack()
        self.async_write_ha_state()

    def _count_rack(self) -> None:
        """Set the bottle count and the counts per wine type and of empty slots."""
        bottles = self._store.as_dict()["bottles"]
        type_counts = Counter(bottle["type"] for bottle in bottles.values())
        attributes = {wine_type: type_counts[wine_type] for wine_type in WINE_TYPES}
        attributes["empty_slots"] = len(SLOT_IDS) - len(bottles)
        self._attr_native_value = len(bottles)
        self._attr_extra_state_attributes = attributes
