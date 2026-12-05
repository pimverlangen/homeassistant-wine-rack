"""Websocket commands the wine rack card uses."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

import probatio
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, SIGNAL_RACK_CHANGED
from .label_reader import async_read_label
from .models import PHOTO_ID
from .photos import async_delete_photo_if_unreferenced
from .store import WineRackError

if TYPE_CHECKING:
    from .store import WineRackStore

ERROR_NOT_LOADED = "not_loaded"


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register the wine_rack/* websocket commands."""
    websocket_api.async_register_command(hass, websocket_subscribe)
    websocket_api.async_register_command(hass, websocket_add_bottle)
    websocket_api.async_register_command(hass, websocket_update_bottle)
    websocket_api.async_register_command(hass, websocket_remove_bottle)
    websocket_api.async_register_command(hass, websocket_move_bottle)
    websocket_api.async_register_command(hass, websocket_update_history_entry)
    websocket_api.async_register_command(hass, websocket_delete_history_entry)
    websocket_api.async_register_command(hass, websocket_read_label)


def loaded_store(hass: HomeAssistant) -> WineRackStore | None:
    """Return the store of the loaded wine rack entry, or None when none is loaded."""
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        return None
    return entries[0].runtime_data.store


def send_not_loaded(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    """Tell the card that the wine rack is not set up."""
    connection.send_error(msg_id, ERROR_NOT_LOADED, "The wine rack is not set up")


@websocket_api.websocket_command({probatio.Required("type"): "wine_rack/subscribe"})
@callback
def websocket_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Send the rack now and again after every change, also across entry reloads."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return

    @callback
    def send_rack_state(store: WineRackStore) -> None:
        connection.send_event(msg["id"], store.as_dict())

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_RACK_CHANGED, send_rack_state
    )
    connection.send_result(msg["id"])
    send_rack_state(store)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/add_bottle",
        probatio.Required("slot"): str,
        probatio.Required("bottle"): dict,
    }
)
@callback
def websocket_add_bottle(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Put a new bottle into an empty slot."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        bottle = store.async_add_bottle(msg["slot"], msg["bottle"])
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], bottle)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/update_bottle",
        probatio.Required("slot"): str,
        probatio.Optional("bottle_id"): str,
        probatio.Required("changes"): dict,
    }
)
@websocket_api.async_response
async def websocket_update_bottle(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a bottle and delete its old photo if nothing uses it any more."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        bottle, replaced_photo_id = store.async_update_bottle(
            msg["slot"], msg["changes"], msg.get("bottle_id")
        )
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    await async_delete_photo_if_unreferenced(hass, store, replaced_photo_id)
    connection.send_result(msg["id"], bottle)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/remove_bottle",
        probatio.Required("slot"): str,
        probatio.Optional("bottle_id"): str,
        probatio.Optional("rating"): object,
        probatio.Optional("tasting_note"): object,
    }
)
@callback
def websocket_remove_bottle(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Move a bottle from its slot to the history."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        entry = store.async_remove_bottle(
            msg["slot"],
            msg.get("rating"),
            msg.get("tasting_note"),
            msg.get("bottle_id"),
        )
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], entry)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/move_bottle",
        probatio.Required("from_slot"): str,
        probatio.Required("to_slot"): str,
        probatio.Required("bottle_id"): str,
        probatio.Required("target_bottle_id"): probatio.Maybe(str),
    }
)
@callback
def websocket_move_bottle(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Move a bottle to another slot, swapping it with a bottle already there."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        store.async_move_bottle(
            msg["from_slot"],
            msg["to_slot"],
            msg["bottle_id"],
            msg["target_bottle_id"],
        )
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/update_history_entry",
        probatio.Required("entry_id"): str,
        probatio.Required("changes"): dict,
    }
)
@websocket_api.async_response
async def websocket_update_history_entry(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Change a history entry and delete its old photo if nothing uses it."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        entry, replaced_photo_id = store.async_update_history_entry(
            msg["entry_id"], msg["changes"]
        )
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    await async_delete_photo_if_unreferenced(hass, store, replaced_photo_id)
    connection.send_result(msg["id"], entry)


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/delete_history_entry",
        probatio.Required("entry_id"): str,
    }
)
@websocket_api.async_response
async def websocket_delete_history_entry(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Delete a history entry and its photo if nothing else uses it."""
    if (store := loaded_store(hass)) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        photo_id = store.async_delete_history_entry(msg["entry_id"])
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    await async_delete_photo_if_unreferenced(hass, store, photo_id)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "wine_rack/read_label",
        probatio.Required("photo_id"): PHOTO_ID,
    }
)
@websocket_api.async_response
async def websocket_read_label(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Read the name, producer, vintage, type and region from a label photo."""
    if loaded_store(hass) is None:
        send_not_loaded(connection, msg["id"])
        return
    try:
        fields = await async_read_label(hass, msg["photo_id"])
    except WineRackError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], fields)
