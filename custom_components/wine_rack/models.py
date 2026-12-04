"""Bottle and history entry shapes and their validation."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import TYPE_CHECKING, Any, TypedDict

import probatio
from homeassistant.util import dt as dt_util

from .const import PHOTO_ID_PATTERN, WINE_TYPES

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

    from .store import WineRackStore


class Bottle(TypedDict):
    """A bottle in a slot of the rack."""

    id: str
    name: str
    producer: str | None
    vintage: int | None
    type: str | None
    region: str | None
    notes: str | None
    photo_id: str | None
    added_at: str


class HistoryEntry(Bottle):
    """A bottle that was taken out of the rack."""

    slot: str
    removed_at: str
    rating: int | None
    tasting_note: str | None


@dataclass
class WineRackData:
    """What the wine rack keeps on its config entry."""

    store: WineRackStore


type WineRackConfigEntry = ConfigEntry[WineRackData]


def today_isoformat() -> str:
    """Return today's date in Home Assistant's time zone, as YYYY-MM-DD."""
    return dt_util.now().date().isoformat()


def whole_number(value: Any) -> int:
    """Accept an int, but not a bool, which Python counts as an int."""
    if not isinstance(value, int) or isinstance(value, bool):
        msg = "expected a whole number"
        raise probatio.Invalid(msg)
    return value


def not_after_next_year(vintage: int) -> int:
    """Reject a vintage later than next year."""
    if vintage > dt_util.now().year + 1:
        msg = "vintage cannot be later than next year"
        raise probatio.Invalid(msg)
    return vintage


ISO_DATE = probatio.All(probatio.AsDate(), date.isoformat)
PHOTO_ID = probatio.All(str, probatio.Match(PHOTO_ID_PATTERN))

BOTTLE_FIELDS = {
    "name": probatio.All(str, probatio.Strip, probatio.Length(min=1)),
    "producer": probatio.Maybe(str),
    "vintage": probatio.Maybe(
        probatio.All(whole_number, probatio.Range(min=1800), not_after_next_year)
    ),
    "type": probatio.Maybe(probatio.In(WINE_TYPES)),
    "region": probatio.Maybe(str),
    "notes": probatio.Maybe(str),
    "photo_id": probatio.Maybe(PHOTO_ID),
    "added_at": ISO_DATE,
}
HISTORY_FIELDS = {
    "removed_at": ISO_DATE,
    "rating": probatio.Maybe(probatio.All(whole_number, probatio.Range(min=1, max=5))),
    "tasting_note": probatio.Maybe(str),
}

NEW_BOTTLE_SCHEMA = probatio.Schema(
    {
        probatio.Required("name"): BOTTLE_FIELDS["name"],
        probatio.Optional("producer", default=None): BOTTLE_FIELDS["producer"],
        probatio.Optional("vintage", default=None): BOTTLE_FIELDS["vintage"],
        probatio.Optional("type", default=None): BOTTLE_FIELDS["type"],
        probatio.Optional("region", default=None): BOTTLE_FIELDS["region"],
        probatio.Optional("notes", default=None): BOTTLE_FIELDS["notes"],
        probatio.Optional("photo_id", default=None): BOTTLE_FIELDS["photo_id"],
        probatio.Optional("added_at", default=today_isoformat): BOTTLE_FIELDS[
            "added_at"
        ],
    }
)
BOTTLE_CHANGES_SCHEMA = probatio.Schema(
    {probatio.Optional(field): validator for field, validator in BOTTLE_FIELDS.items()}
)
HISTORY_CHANGES_SCHEMA = BOTTLE_CHANGES_SCHEMA.extend(
    {probatio.Optional(field): validator for field, validator in HISTORY_FIELDS.items()}
)


def validate_bottle_fields(fields: dict[str, Any], *, partial: bool) -> dict[str, Any]:
    """
    Return the bottle fields checked and cleaned, or raise probatio.Invalid.

    With `partial` the fields are changes to an existing bottle, so only the
    given fields are returned. Without it they describe a new bottle: `name` is
    required, missing fields become None and `added_at` defaults to today.
    """
    if partial:
        return BOTTLE_CHANGES_SCHEMA(fields)
    return NEW_BOTTLE_SCHEMA(fields)


def validate_history_fields(fields: dict[str, Any]) -> dict[str, Any]:
    """Return checked history entry changes, or raise probatio.Invalid."""
    return HISTORY_CHANGES_SCHEMA(fields)
