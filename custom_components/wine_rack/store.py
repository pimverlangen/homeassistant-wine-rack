"""Storage of the bottles in the rack and the history of removed bottles."""

from __future__ import annotations

import uuid
from contextlib import contextmanager
from functools import partial
from typing import TYPE_CHECKING, Any, TypedDict

import probatio
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import storage

from .const import SAVE_DELAY, SLOT_IDS, STORAGE_KEY, STORAGE_VERSION
from .models import (
    Bottle,
    HistoryEntry,
    today_isoformat,
    validate_bottle_fields,
    validate_history_fields,
)

if TYPE_CHECKING:
    from collections.abc import Callable, Iterator

    from homeassistant.core import HomeAssistant


class WineRackError(HomeAssistantError):
    """A wine rack operation failed; `code` says why."""

    code: str


class InvalidSlot(WineRackError):
    """The slot is not one of A1 to J10, or a bottle would move to its own slot."""

    code = "invalid_slot"


class SlotTaken(WineRackError):
    """The slot already holds a bottle."""

    code = "slot_taken"


class SlotEmpty(WineRackError):
    """The slot holds no bottle."""

    code = "slot_empty"


class BottleChanged(WineRackError):
    """The slot holds a different bottle than the one the caller saw."""

    code = "bottle_changed"


class EntryNotFound(WineRackError):
    """No history entry has this id."""

    code = "entry_not_found"


class InvalidField(WineRackError):
    """A bottle or history field has a value it cannot have."""

    code = "invalid_field"


@contextmanager
def invalid_field_on_error() -> Iterator[None]:
    """Turn a field validation error into InvalidField."""
    try:
        yield
    except probatio.Invalid as err:
        raise InvalidField(str(err)) from err


class RackState(TypedDict):
    """The stored wine rack: bottles by slot and the removed bottles."""

    bottles: dict[str, Bottle]
    history: list[HistoryEntry]


class WineRackStore:
    """The bottles in the rack and the history of removed bottles."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize an empty store; call async_load to read what was saved."""
        self._store: storage.Store[RackState] = storage.Store(
            hass, STORAGE_VERSION, STORAGE_KEY
        )
        self._bottles: dict[str, Bottle] = {}
        self._history: list[HistoryEntry] = []
        self._listeners: list[Callable[[], None]] = []

    async def async_load(self) -> None:
        """Load the saved bottles and history."""
        data = await self._store.async_load()
        if data is None:
            return
        self._bottles = data["bottles"]
        self._history = data["history"]

    async def async_save(self) -> None:
        """Write the bottles and history now instead of after the save delay."""
        await self._store.async_save(self.as_dict())

    @callback
    def as_dict(self) -> RackState:
        """Return the bottles by slot and the history, newest removal first."""
        return {
            "bottles": dict(self._bottles),
            "history": sorted(
                self._history, key=lambda entry: entry["removed_at"], reverse=True
            ),
        }

    @callback
    def async_add_bottle(self, slot: str, fields: dict[str, Any]) -> Bottle:
        """Put a new bottle into an empty slot."""
        if slot not in SLOT_IDS:
            msg = f"{slot} is not a slot in the rack"
            raise InvalidSlot(msg)
        if slot in self._bottles:
            msg = f"{slot} already holds a bottle"
            raise SlotTaken(msg)
        with invalid_field_on_error():
            validated = validate_bottle_fields(fields, partial=False)
        bottle = Bottle(id=uuid.uuid4().hex, **validated)
        self._bottles[slot] = bottle
        self._async_changed()
        return bottle

    @callback
    def async_update_bottle(
        self, slot: str, changes: dict[str, Any], bottle_id: str | None = None
    ) -> tuple[Bottle, str | None]:
        """Change a bottle; also return its old photo id if the photo changed."""
        old_bottle = self._get_bottle(slot, bottle_id)
        with invalid_field_on_error():
            validated = validate_bottle_fields(changes, partial=True)
        bottle = Bottle(**{**old_bottle, **validated})
        self._bottles[slot] = bottle
        self._async_changed()
        return bottle, replaced_photo_id(old_bottle, bottle)

    @callback
    def async_remove_bottle(
        self,
        slot: str,
        rating: int | None,
        tasting_note: str | None,
        bottle_id: str | None = None,
    ) -> HistoryEntry:
        """Take a bottle out of its slot and move it to the history."""
        bottle = self._get_bottle(slot, bottle_id)
        with invalid_field_on_error():
            removal = validate_history_fields(
                {"rating": rating, "tasting_note": tasting_note}
            )
        entry = HistoryEntry(
            **bottle, slot=slot, removed_at=today_isoformat(), **removal
        )
        del self._bottles[slot]
        self._history.insert(0, entry)
        self._async_changed()
        return entry

    @callback
    def async_move_bottle(
        self,
        from_slot: str,
        to_slot: str,
        bottle_id: str,
        target_bottle_id: str | None,
    ) -> None:
        """Move a bottle to another slot; a bottle already there takes its place."""
        if to_slot not in SLOT_IDS or to_slot == from_slot:
            msg = f"{from_slot} cannot move to {to_slot}"
            raise InvalidSlot(msg)
        bottle = self._get_bottle(from_slot, bottle_id)
        target = self._get_move_target(to_slot, target_bottle_id)
        if target is None:
            del self._bottles[from_slot]
        else:
            self._bottles[from_slot] = target
        self._bottles[to_slot] = bottle
        self._async_changed()

    @callback
    def async_update_history_entry(
        self, entry_id: str, changes: dict[str, Any]
    ) -> tuple[HistoryEntry, str | None]:
        """Change a history entry; also return its old photo id if it changed."""
        index, old_entry = self._find_history_entry(entry_id)
        with invalid_field_on_error():
            validated = validate_history_fields(changes)
        entry = HistoryEntry(**{**old_entry, **validated})
        self._history[index] = entry
        self._async_changed()
        return entry, replaced_photo_id(old_entry, entry)

    @callback
    def async_delete_history_entry(self, entry_id: str) -> str | None:
        """Delete a history entry and return its photo id."""
        index, entry = self._find_history_entry(entry_id)
        del self._history[index]
        self._async_changed()
        return entry["photo_id"]

    @callback
    def is_photo_referenced(self, photo_id: str) -> bool:
        """Return whether a bottle in the rack or in history uses the photo."""
        return any(
            bottle["photo_id"] == photo_id
            for bottle in [*self._bottles.values(), *self._history]
        )

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Call `listener` after every change; return a function that stops it."""
        self._listeners.append(listener)
        return partial(self._listeners.remove, listener)

    def _get_bottle(self, slot: str, bottle_id: str | None = None) -> Bottle:
        """
        Return the bottle in the slot, or raise SlotEmpty.

        With `bottle_id`, raise BottleChanged when the slot holds another bottle.
        """
        if slot not in self._bottles:
            msg = f"{slot} holds no bottle"
            raise SlotEmpty(msg)
        bottle = self._bottles[slot]
        if bottle_id is not None and bottle["id"] != bottle_id:
            msg = f"{slot} now holds a different bottle"
            raise BottleChanged(msg)
        return bottle

    def _get_move_target(
        self, to_slot: str, target_bottle_id: str | None
    ) -> Bottle | None:
        """
        Return the bottle a move swaps with, or None when the slot is empty.

        Raise SlotTaken when the caller saw the slot empty and it was filled since,
        and BottleChanged when it no longer holds the bottle the caller saw.
        """
        to_slot_is_empty = to_slot not in self._bottles
        if target_bottle_id is None:
            if not to_slot_is_empty:
                msg = f"{to_slot} already holds a bottle"
                raise SlotTaken(msg)
            return None
        if to_slot_is_empty:
            msg = f"{to_slot} no longer holds a bottle"
            raise BottleChanged(msg)
        return self._get_bottle(to_slot, target_bottle_id)

    def _find_history_entry(self, entry_id: str) -> tuple[int, HistoryEntry]:
        """Return the position and the history entry with this id."""
        for index, entry in enumerate(self._history):
            if entry["id"] == entry_id:
                return index, entry
        msg = f"No history entry {entry_id}"
        raise EntryNotFound(msg)

    @callback
    def _async_changed(self) -> None:
        """Save after a change and tell the listeners."""
        self._store.async_delay_save(self.as_dict, SAVE_DELAY)
        for listener in list(self._listeners):
            listener()


def replaced_photo_id(old: Bottle, new: Bottle) -> str | None:
    """Return the old photo id when the photo changed, otherwise None."""
    if old["photo_id"] == new["photo_id"]:
        return None
    return old["photo_id"]
