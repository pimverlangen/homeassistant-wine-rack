"""Tests for the wine rack bottle count sensor."""

from __future__ import annotations

from typing import TYPE_CHECKING

from homeassistant.components.sensor import ATTR_STATE_CLASS, SensorStateClass
from homeassistant.const import ATTR_UNIT_OF_MEASUREMENT

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from pytest_homeassistant_custom_component.common import MockConfigEntry

SENSOR = "sensor.wine_rack_bottles"


async def test_sensor_counts_and_updates(
    hass: HomeAssistant, setup_wine_rack: MockConfigEntry
) -> None:
    """The sensor counts the bottles, per type and the empty slots."""
    store = setup_wine_rack.runtime_data.store

    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "0"
    assert state.attributes[ATTR_UNIT_OF_MEASUREMENT] == "bottles"
    assert state.attributes[ATTR_STATE_CLASS] == SensorStateClass.MEASUREMENT
    assert state.attributes["empty_slots"] == 100

    store.async_add_bottle("A1", {"name": "Rioja", "type": "red"})
    store.async_add_bottle("A2", {"name": "Barolo", "type": "red"})
    store.async_add_bottle("A3", {"name": "Chablis", "type": "white"})
    await hass.async_block_till_done()

    state = hass.states.get(SENSOR)
    assert state.state == "3"
    assert state.attributes["red"] == 2
    assert state.attributes["white"] == 1
    assert state.attributes["sparkling"] == 0
    assert state.attributes["empty_slots"] == 97

    store.async_remove_bottle("A1", None, None)
    await hass.async_block_till_done()

    assert hass.states.get(SENSOR).state == "2"
