"""Read the details on a wine label photo with Home Assistant's AI Task."""

from __future__ import annotations

import asyncio
import logging
from typing import TYPE_CHECKING, Any

import probatio

from .const import LABEL_READ_TIMEOUT, WINE_TYPES
from .models import BOTTLE_FIELDS
from .photos import photo_media_content_id
from .store import WineRackError

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

ERROR_NO_AI_TASK = "no_ai_task"
ERROR_TIMEOUT = "timeout"
ERROR_FAILED = "failed"

INSTRUCTIONS = (
    "Read the wine label in this photo. Return only what is printed on the label. "
    "Leave a field empty rather than guess."
)
TEXT_FIELD = {"selector": {"text": {}}}
LABEL_STRUCTURE = {
    "name": TEXT_FIELD,
    "producer": TEXT_FIELD,
    "vintage": {"selector": {"number": {}}},
    "type": {"selector": {"select": {"options": list(WINE_TYPES)}}},
    "region": TEXT_FIELD,
}


class LabelReadError(WineRackError):
    """Reading the label failed; `code` is no_ai_task, timeout or failed."""

    def __init__(self, code: str, message: str) -> None:
        """Initialize with the code the card shows a message for, and why it failed."""
        super().__init__(message)
        self.code = code


async def async_read_label(hass: HomeAssistant, photo_id: str) -> dict[str, Any]:
    """Return the label fields the AI read from the photo, None where it read none."""
    try:
        data = await async_generate_label_data(hass, photo_id)
    except LabelReadError as err:
        _LOGGER.warning("Could not read the label (%s): %s", err.code, err)
        raise
    return {
        field: label_field_value(field, data.get(field)) for field in LABEL_STRUCTURE
    }


async def async_generate_label_data(
    hass: HomeAssistant, photo_id: str
) -> dict[str, Any]:
    """Return the data the AI Task answered for the label photo."""
    if not has_ai_task(hass):
        msg = "No AI Task entity is set up"
        raise LabelReadError(ERROR_NO_AI_TASK, msg)
    try:
        async with asyncio.timeout(LABEL_READ_TIMEOUT):
            response = await hass.services.async_call(
                "ai_task",
                "generate_data",
                {
                    "task_name": "wine_rack_read_label",
                    "instructions": INSTRUCTIONS,
                    "structure": LABEL_STRUCTURE,
                    "attachments": [
                        {
                            "media_content_id": photo_media_content_id(photo_id),
                            "media_content_type": "image/jpeg",
                        }
                    ],
                },
                blocking=True,
                return_response=True,
            )
    except TimeoutError as err:
        msg = f"No answer within {LABEL_READ_TIMEOUT} seconds"
        raise LabelReadError(ERROR_TIMEOUT, msg) from err
    except Exception as err:
        raise LabelReadError(ERROR_FAILED, str(err)) from err

    data = response["data"]
    if not isinstance(data, dict):
        msg = "The answer was not a set of label fields"
        raise LabelReadError(ERROR_FAILED, msg)
    return data


def has_ai_task(hass: HomeAssistant) -> bool:
    """Return whether the AI Task service and at least one AI Task entity exist."""
    return hass.services.has_service("ai_task", "generate_data") and bool(
        hass.states.async_entity_ids("ai_task")
    )


def label_field_value(field: str, value: Any) -> Any:
    """Return the value as a bottle field, or None when it is empty or invalid."""
    if isinstance(value, str):
        value = value.strip() or None
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    if value is None:
        return None
    try:
        return BOTTLE_FIELDS[field](value)
    except probatio.Invalid:
        return None
