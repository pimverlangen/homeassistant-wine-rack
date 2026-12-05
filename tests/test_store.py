"""Tests for the wine rack store."""

from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING
from unittest.mock import Mock

import pytest
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.wine_rack.const import SLOT_IDS
from custom_components.wine_rack.store import (
    BottleChanged,
    EntryNotFound,
    InvalidField,
    InvalidSlot,
    SlotEmpty,
    SlotTaken,
    WineRackStore,
)

if TYPE_CHECKING:
    from freezegun.api import FrozenDateTimeFactory
    from homeassistant.core import HomeAssistant


@pytest.fixture
async def store(hass: HomeAssistant) -> WineRackStore:
    """Return a loaded, empty wine rack store."""
    wine_rack_store = WineRackStore(hass)
    await wine_rack_store.async_load()
    return wine_rack_store


OLD_PHOTO_ID = "0f0e0d0c0b0a09080706050403020100"
NEW_PHOTO_ID = "00112233445566778899aabbccddeeff"
OTHER_PHOTO_ID = "ffeeddccbbaa99887766554433221100"


def history_names(store: WineRackStore) -> list[str]:
    """Return the names in the store's history, in the order it lists them."""
    return [entry["name"] for entry in store.as_dict()["history"]]


def test_slot_ids() -> None:
    """The rack has exactly the slots A1 to J10."""
    assert len(SLOT_IDS) == 100
    assert SLOT_IDS[0] == "A1"
    assert SLOT_IDS[-1] == "J10"
    assert "K1" not in SLOT_IDS


async def test_add_bottle_defaults_added_at_to_today(
    store: WineRackStore, freezer: FrozenDateTimeFactory
) -> None:
    """A bottle added without a date gets today's date."""
    freezer.move_to("2026-12-04T12:00:00+00:00")

    bottle = store.async_add_bottle("C4", {"name": "Rioja Reserva"})

    assert bottle["added_at"] == "2026-12-04"
    assert store.as_dict()["bottles"]["C4"] == bottle


async def test_add_bottle_rejects_occupied_slot(store: WineRackStore) -> None:
    """A second bottle cannot go into a filled slot."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva"})

    with pytest.raises(SlotTaken):
        store.async_add_bottle("C4", {"name": "Chablis"})


async def test_add_bottle_rejects_unknown_slot(store: WineRackStore) -> None:
    """Slots outside A1 to J10 are rejected."""
    for slot in ("K1", "A11"):
        with pytest.raises(InvalidSlot):
            store.async_add_bottle(slot, {"name": "Rioja Reserva"})


async def test_add_bottle_requires_name(store: WineRackStore) -> None:
    """A bottle needs a name that is not blank."""
    for name in ("", "   "):
        with pytest.raises(InvalidField):
            store.async_add_bottle("C4", {"name": name})


async def test_vintage_bounds(
    store: WineRackStore, freezer: FrozenDateTimeFactory
) -> None:
    """Vintage is 1800 to next year, or empty."""
    freezer.move_to("2026-12-04T12:00:00+00:00")

    for vintage in (1799, 2028):
        with pytest.raises(InvalidField):
            store.async_add_bottle("C4", {"name": "Rioja", "vintage": vintage})

    for slot, vintage in (("A1", None), ("A2", 1800), ("A3", 2027)):
        bottle = store.async_add_bottle(slot, {"name": "Rioja", "vintage": vintage})
        assert bottle["vintage"] == vintage


async def test_rating_bounds(store: WineRackStore) -> None:
    """A rating is a whole number from 1 to 5."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva"})

    for rating in (0, 6, True):
        with pytest.raises(InvalidField):
            store.async_remove_bottle("C4", rating, None)


async def test_dates_must_be_iso_dates(store: WineRackStore) -> None:
    """Added and removed dates are YYYY-MM-DD, so history sorts by date."""
    for added_at in ("2026-1-5", "5 January 2026", 20260105):
        with pytest.raises(InvalidField):
            store.async_add_bottle("C4", {"name": "Rioja", "added_at": added_at})

    store.async_add_bottle("C4", {"name": "Rioja", "added_at": "2026-01-05"})
    entry = store.async_remove_bottle("C4", None, None)

    with pytest.raises(InvalidField):
        store.async_update_history_entry(entry["id"], {"removed_at": "2026-9-1"})
    assert store.as_dict()["history"] == [entry]


async def test_remove_moves_to_history(
    store: WineRackStore, freezer: FrozenDateTimeFactory
) -> None:
    """A removed bottle leaves its slot and keeps every field in history."""
    freezer.move_to("2026-03-12T12:00:00+00:00")
    bottle = store.async_add_bottle(
        "C4",
        {
            "name": "Rioja Reserva",
            "producer": "La Rioja Alta",
            "vintage": 2018,
            "type": "red",
            "region": "Spain, Rioja",
            "notes": "from the Lisbon trip",
            "photo_id": OLD_PHOTO_ID,
        },
    )
    freezer.move_to("2026-12-02T12:00:00+00:00")

    entry = store.async_remove_bottle("C4", 4, "great with the lamb")

    assert "C4" not in store.as_dict()["bottles"]
    assert entry == {
        **bottle,
        "slot": "C4",
        "removed_at": "2026-12-02",
        "rating": 4,
        "tasting_note": "great with the lamb",
    }
    assert entry["id"] == bottle["id"]
    assert store.as_dict()["history"] == [entry]


async def test_history_order_newest_first(
    store: WineRackStore, freezer: FrozenDateTimeFactory
) -> None:
    """History lists the latest removal date first, then the latest removal."""
    store.async_add_bottle("A1", {"name": "Monday"})
    store.async_add_bottle("A2", {"name": "Wednesday early"})
    store.async_add_bottle("A3", {"name": "Wednesday late"})
    freezer.move_to("2026-11-30T12:00:00+00:00")
    store.async_remove_bottle("A1", None, None)
    freezer.move_to("2026-12-02T12:00:00+00:00")
    store.async_remove_bottle("A2", None, None)
    late = store.async_remove_bottle("A3", None, None)

    assert history_names(store) == ["Wednesday late", "Wednesday early", "Monday"]

    store.async_update_history_entry(late["id"], {"removed_at": "2026-11-29"})

    assert history_names(store) == ["Wednesday early", "Monday", "Wednesday late"]


async def test_update_bottle_returns_replaced_photo_id(store: WineRackStore) -> None:
    """Changing the photo reports the old photo id; other changes report none."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva", "photo_id": OLD_PHOTO_ID})

    bottle, replaced = store.async_update_bottle("C4", {"notes": "for Christmas"})
    assert bottle["notes"] == "for Christmas"
    assert replaced is None

    bottle, replaced = store.async_update_bottle("C4", {"photo_id": NEW_PHOTO_ID})
    assert bottle["photo_id"] == NEW_PHOTO_ID
    assert replaced == OLD_PHOTO_ID


async def test_update_and_remove_refuse_a_bottle_that_changed(
    store: WineRackStore,
) -> None:
    """With the id of a bottle no longer in the slot, nothing changes."""
    old = store.async_add_bottle("C4", {"name": "Rioja Reserva"})
    store.async_remove_bottle("C4", None, None)
    new = store.async_add_bottle("C4", {"name": "Chablis"})

    with pytest.raises(BottleChanged):
        store.async_update_bottle("C4", {"notes": "stale edit"}, old["id"])
    with pytest.raises(BottleChanged):
        store.async_remove_bottle("C4", 5, None, old["id"])

    assert store.as_dict()["bottles"]["C4"] == new
    bottle, _ = store.async_update_bottle("C4", {"notes": "fresh"}, new["id"])
    assert bottle["notes"] == "fresh"
    entry = store.async_remove_bottle("C4", 4, None, new["id"])
    assert entry["name"] == "Chablis"


async def test_move_to_empty_slot(store: WineRackStore) -> None:
    """A moved bottle keeps every field and leaves no history."""
    bottle = store.async_add_bottle(
        "C4", {"name": "Rioja Reserva", "added_at": "2026-03-12"}
    )

    store.async_move_bottle("C4", "F2", bottle["id"], None)

    assert store.as_dict() == {"bottles": {"F2": bottle}, "history": []}


async def test_move_onto_occupied_slot_swaps(store: WineRackStore) -> None:
    """Dropping a bottle on another one makes them trade slots."""
    rioja = store.async_add_bottle("C4", {"name": "Rioja Reserva"})
    chablis = store.async_add_bottle("F2", {"name": "Chablis"})

    store.async_move_bottle("C4", "F2", rioja["id"], chablis["id"])

    assert store.as_dict()["bottles"] == {"C4": chablis, "F2": rioja}


async def test_move_refuses_a_changed_bottle(store: WineRackStore) -> None:
    """A move based on what another phone has since changed does nothing."""
    rioja = store.async_add_bottle("C4", {"name": "Rioja Reserva"})
    chablis = store.async_add_bottle("F2", {"name": "Chablis"})
    rack_before = store.as_dict()

    with pytest.raises(BottleChanged):
        store.async_move_bottle("C4", "F2", chablis["id"], chablis["id"])
    assert store.as_dict() == rack_before

    with pytest.raises(SlotTaken):
        store.async_move_bottle("C4", "F2", rioja["id"], None)
    assert store.as_dict() == rack_before

    with pytest.raises(BottleChanged):
        store.async_move_bottle("C4", "F2", rioja["id"], rioja["id"])
    assert store.as_dict() == rack_before

    with pytest.raises(BottleChanged):
        store.async_move_bottle("C4", "A1", rioja["id"], chablis["id"])
    assert store.as_dict() == rack_before


async def test_move_rejects_unknown_or_same_slot(store: WineRackStore) -> None:
    """A bottle moves only to another slot of the rack, from a filled one."""
    rioja = store.async_add_bottle("C4", {"name": "Rioja Reserva"})

    for to_slot in ("K1", "A11", "C4"):
        with pytest.raises(InvalidSlot):
            store.async_move_bottle("C4", to_slot, rioja["id"], None)
    with pytest.raises(SlotEmpty):
        store.async_move_bottle("A1", "F2", rioja["id"], None)

    assert store.as_dict()["bottles"] == {"C4": rioja}


async def test_move_calls_listeners_once(store: WineRackStore) -> None:
    """A swap is one change for the listeners."""
    rioja = store.async_add_bottle("C4", {"name": "Rioja Reserva"})
    chablis = store.async_add_bottle("F2", {"name": "Chablis"})
    listener = Mock()
    store.async_add_listener(listener)

    store.async_move_bottle("C4", "F2", rioja["id"], chablis["id"])

    assert listener.call_count == 1


async def test_photo_referenced_by_bottle_and_history(store: WineRackStore) -> None:
    """A photo counts as used by a bottle in the rack or in history."""
    store.async_add_bottle("A1", {"name": "In the rack", "photo_id": OLD_PHOTO_ID})
    store.async_add_bottle("A2", {"name": "Drunk", "photo_id": NEW_PHOTO_ID})
    store.async_remove_bottle("A2", None, None)

    assert store.is_photo_referenced(OLD_PHOTO_ID)
    assert store.is_photo_referenced(NEW_PHOTO_ID)
    assert not store.is_photo_referenced(OTHER_PHOTO_ID)


async def test_photo_id_must_be_an_uploaded_photo_id(store: WineRackStore) -> None:
    """A photo id is 32 lowercase hex characters, never a path."""
    for photo_id in ("../../config/secrets", f"../{OLD_PHOTO_ID}", f"{OLD_PHOTO_ID}\n"):
        with pytest.raises(InvalidField):
            store.async_add_bottle("C4", {"name": "Rioja", "photo_id": photo_id})


async def test_update_history_entry_returns_replaced_photo_id(
    store: WineRackStore,
) -> None:
    """Changing a history entry's photo reports the old photo id."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva", "photo_id": OLD_PHOTO_ID})
    entry = store.async_remove_bottle("C4", None, None)

    updated, replaced = store.async_update_history_entry(
        entry["id"], {"tasting_note": "buy again"}
    )
    assert updated["tasting_note"] == "buy again"
    assert replaced is None

    updated, replaced = store.async_update_history_entry(
        entry["id"], {"photo_id": NEW_PHOTO_ID}
    )
    assert updated["photo_id"] == NEW_PHOTO_ID
    assert replaced == OLD_PHOTO_ID
    assert store.as_dict()["history"] == [updated]


async def test_update_history_entry_rejects_bad_rating(store: WineRackStore) -> None:
    """A history entry keeps its 1 to 5 rating rule."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva"})
    entry = store.async_remove_bottle("C4", 4, None)

    with pytest.raises(InvalidField):
        store.async_update_history_entry(entry["id"], {"rating": 6})
    assert store.as_dict()["history"] == [entry]


async def test_delete_history_entry_returns_photo_id(store: WineRackStore) -> None:
    """Deleting a history entry removes it and reports its photo id."""
    store.async_add_bottle("C4", {"name": "Rioja Reserva", "photo_id": OLD_PHOTO_ID})
    entry = store.async_remove_bottle("C4", None, None)

    assert store.async_delete_history_entry(entry["id"]) == OLD_PHOTO_ID
    assert store.as_dict()["history"] == []


async def test_history_entry_not_found(store: WineRackStore) -> None:
    """Updating or deleting an unknown history entry fails."""
    with pytest.raises(EntryNotFound):
        store.async_update_history_entry("unknown", {"rating": 3})
    with pytest.raises(EntryNotFound):
        store.async_delete_history_entry("unknown")


async def test_persists_across_reload(
    hass: HomeAssistant, store: WineRackStore, freezer: FrozenDateTimeFactory
) -> None:
    """A new store on the same hass loads what the first one saved."""
    store.async_add_bottle("A1", {"name": "In the rack"})
    store.async_add_bottle("A2", {"name": "Drunk"})
    store.async_remove_bottle("A2", 5, "lovely")
    freezer.tick(timedelta(seconds=11))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    reloaded = WineRackStore(hass)
    await reloaded.async_load()

    assert reloaded.as_dict() == store.as_dict()


async def test_listener_called_after_change_and_unsubscribe_stops_it(
    store: WineRackStore,
) -> None:
    """Listeners hear about every change until they unsubscribe."""
    listener = Mock()
    unsubscribe = store.async_add_listener(listener)

    store.async_add_bottle("A1", {"name": "Rioja Reserva"})
    store.async_update_bottle("A1", {"notes": "for Christmas"})
    assert listener.call_count == 2

    unsubscribe()
    store.async_remove_bottle("A1", None, None)
    assert listener.call_count == 2
