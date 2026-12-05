"""Tests for the wine rack websocket API."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any
from unittest.mock import patch

import pytest

from custom_components.wine_rack.label_reader import LabelReadError

from . import write_photo_files

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant
    from pytest_homeassistant_custom_component.common import MockConfigEntry
    from pytest_homeassistant_custom_component.typing import (
        MockHAClientWebSocket,
        WebSocketGenerator,
    )

OLD_PHOTO_ID = "0f0e0d0c0b0a09080706050403020100"
NEW_PHOTO_ID = "00112233445566778899aabbccddeeff"


@pytest.fixture
async def client(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
    setup_wine_rack: MockConfigEntry,
) -> MockHAClientWebSocket:
    """Return a websocket client logged in as a user who is not an admin."""
    return await hass_ws_client(hass, hass_read_only_access_token)


async def send_command(
    client: MockHAClientWebSocket, command_type: str, **fields: Any
) -> dict[str, Any]:
    """Send a websocket command and return its reply."""
    await client.send_json_auto_id({"type": command_type, **fields})
    return await client.receive_json()


async def test_subscribe_sends_state_then_updates(
    client: MockHAClientWebSocket,
) -> None:
    """A subscriber gets the rack at once and again after every change."""
    result = await send_command(client, "wine_rack/subscribe")
    subscription_id = result["id"]
    assert result["success"]
    assert result["result"] is None
    first_event = await client.receive_json()
    assert first_event["id"] == subscription_id
    assert first_event["event"] == {"bottles": {}, "history": []}

    await client.send_json_auto_id(
        {"type": "wine_rack/add_bottle", "slot": "C4", "bottle": {"name": "Rioja"}}
    )

    update_event = await client.receive_json()
    added = await client.receive_json()
    assert update_event["id"] == subscription_id
    assert update_event["event"]["bottles"] == {"C4": added["result"]}


async def test_add_bottle_slot_taken(
    hass: HomeAssistant,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
    client: MockHAClientWebSocket,
) -> None:
    """The second phone saving into the same slot gets slot_taken."""
    other_phone = await hass_ws_client(hass, hass_read_only_access_token)

    first = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    second = await send_command(
        other_phone, "wine_rack/add_bottle", slot="C4", bottle={"name": "Chablis"}
    )

    assert first["success"]
    assert not second["success"]
    assert second["error"]["code"] == "slot_taken"
    await send_command(other_phone, "wine_rack/subscribe")
    state = (await other_phone.receive_json())["event"]
    assert state["bottles"]["C4"]["name"] == "Rioja"


async def test_update_and_remove_with_stale_bottle_id_get_bottle_changed(
    client: MockHAClientWebSocket,
) -> None:
    """A phone holding an old bottle id cannot change the bottle now in the slot."""
    old = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    await send_command(client, "wine_rack/remove_bottle", slot="C4")
    await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Chablis"}
    )
    stale_id = old["result"]["id"]

    edited = await send_command(
        client,
        "wine_rack/update_bottle",
        slot="C4",
        bottle_id=stale_id,
        changes={"name": "Rioja"},
    )
    removed = await send_command(
        client, "wine_rack/remove_bottle", slot="C4", bottle_id=stale_id
    )

    assert edited["error"]["code"] == "bottle_changed"
    assert removed["error"]["code"] == "bottle_changed"


async def test_remove_bottle_moves_to_history(client: MockHAClientWebSocket) -> None:
    """Removing a bottle returns its history entry and empties the slot."""
    await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )

    removed = await send_command(
        client, "wine_rack/remove_bottle", slot="C4", rating=4, tasting_note="lovely"
    )

    assert removed["success"]
    assert removed["result"]["slot"] == "C4"
    assert removed["result"]["rating"] == 4
    assert removed["result"]["tasting_note"] == "lovely"
    again = await send_command(client, "wine_rack/remove_bottle", slot="C4")
    assert again["error"]["code"] == "slot_empty"


async def test_move_bottle_swaps_and_updates_subscription(
    client: MockHAClientWebSocket,
) -> None:
    """A swap reaches subscribers as one event with both slots changed."""
    rioja = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    chablis = await send_command(
        client, "wine_rack/add_bottle", slot="F2", bottle={"name": "Chablis"}
    )
    await send_command(client, "wine_rack/subscribe")
    await client.receive_json()

    await client.send_json_auto_id(
        {
            "type": "wine_rack/move_bottle",
            "from_slot": "C4",
            "to_slot": "F2",
            "bottle_id": rioja["result"]["id"],
            "target_bottle_id": chablis["result"]["id"],
        }
    )

    update_event = await client.receive_json()
    moved = await client.receive_json()
    assert update_event["event"]["bottles"] == {
        "C4": chablis["result"],
        "F2": rioja["result"],
    }
    assert moved["success"]
    assert moved["result"] is None


async def test_move_bottle_error_codes(client: MockHAClientWebSocket) -> None:
    """Refused moves come back with the store's error codes."""
    rioja = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    chablis = await send_command(
        client, "wine_rack/add_bottle", slot="F2", bottle={"name": "Chablis"}
    )
    rioja_id = rioja["result"]["id"]
    chablis_id = chablis["result"]["id"]

    onto_filled_slot = await send_command(
        client,
        "wine_rack/move_bottle",
        from_slot="C4",
        to_slot="F2",
        bottle_id=rioja_id,
        target_bottle_id=None,
    )
    onto_changed_bottle = await send_command(
        client,
        "wine_rack/move_bottle",
        from_slot="C4",
        to_slot="F2",
        bottle_id=rioja_id,
        target_bottle_id=rioja_id,
    )
    unknown_slot = await send_command(
        client,
        "wine_rack/move_bottle",
        from_slot="C4",
        to_slot="K1",
        bottle_id=rioja_id,
        target_bottle_id=None,
    )
    from_empty_slot = await send_command(
        client,
        "wine_rack/move_bottle",
        from_slot="A1",
        to_slot="B1",
        bottle_id=chablis_id,
        target_bottle_id=None,
    )

    assert onto_filled_slot["error"]["code"] == "slot_taken"
    assert onto_changed_bottle["error"]["code"] == "bottle_changed"
    assert unknown_slot["error"]["code"] == "invalid_slot"
    assert from_empty_slot["error"]["code"] == "slot_empty"


async def test_update_bottle_new_photo_deletes_old_unreferenced_photo(
    hass: HomeAssistant, client: MockHAClientWebSocket
) -> None:
    """A replaced photo nothing else uses is deleted."""
    old_files = write_photo_files(hass, OLD_PHOTO_ID)
    new_files = write_photo_files(hass, NEW_PHOTO_ID)
    await send_command(
        client,
        "wine_rack/add_bottle",
        slot="C4",
        bottle={"name": "Rioja", "photo_id": OLD_PHOTO_ID},
    )

    updated = await send_command(
        client, "wine_rack/update_bottle", slot="C4", changes={"photo_id": NEW_PHOTO_ID}
    )

    assert updated["result"]["photo_id"] == NEW_PHOTO_ID
    assert not any(path.exists() for path in old_files)
    assert all(path.exists() for path in new_files)


async def test_delete_history_entry_deletes_photo_unless_shared(
    hass: HomeAssistant, client: MockHAClientWebSocket
) -> None:
    """A history photo is deleted only with the last entry that uses it."""
    photo_files = write_photo_files(hass, OLD_PHOTO_ID)
    entry_ids = []
    for slot in ("A1", "A2"):
        await send_command(
            client,
            "wine_rack/add_bottle",
            slot=slot,
            bottle={"name": "Rioja", "photo_id": OLD_PHOTO_ID},
        )
        removed = await send_command(client, "wine_rack/remove_bottle", slot=slot)
        entry_ids.append(removed["result"]["id"])

    first = await send_command(
        client, "wine_rack/delete_history_entry", entry_id=entry_ids[0]
    )
    assert first["success"]
    assert first["result"] is None
    assert all(path.exists() for path in photo_files)

    await send_command(client, "wine_rack/delete_history_entry", entry_id=entry_ids[1])
    assert not any(path.exists() for path in photo_files)


async def test_update_history_entry(client: MockHAClientWebSocket) -> None:
    """A history entry can be changed and an unknown one is reported."""
    await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    removed = await send_command(client, "wine_rack/remove_bottle", slot="C4")

    updated = await send_command(
        client,
        "wine_rack/update_history_entry",
        entry_id=removed["result"]["id"],
        changes={"rating": 5},
    )
    unknown = await send_command(
        client,
        "wine_rack/update_history_entry",
        entry_id="unknown",
        changes={"rating": 5},
    )

    assert updated["result"]["rating"] == 5
    assert unknown["error"]["code"] == "entry_not_found"


async def test_invalid_input_error_codes(client: MockHAClientWebSocket) -> None:
    """Bad slots and fields come back with the store's error codes."""
    unknown_slot = await send_command(
        client, "wine_rack/add_bottle", slot="K1", bottle={"name": "Rioja"}
    )
    blank_name = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": " "}
    )

    assert unknown_slot["error"]["code"] == "invalid_slot"
    assert blank_name["error"]["code"] == "invalid_field"


@pytest.mark.parametrize("code", ["no_ai_task", "timeout", "failed"])
async def test_read_label_error_codes(client: MockHAClientWebSocket, code: str) -> None:
    """Each label reading error code and its message reach the card."""
    with patch(
        "custom_components.wine_rack.websocket.async_read_label",
        side_effect=LabelReadError(code, "402 RESOURCE_EXHAUSTED"),
    ):
        reply = await send_command(
            client, "wine_rack/read_label", photo_id=OLD_PHOTO_ID
        )

    assert reply["error"]["code"] == code
    assert reply["error"]["message"] == "402 RESOURCE_EXHAUSTED"


async def test_read_label_returns_fields(client: MockHAClientWebSocket) -> None:
    """The fields read from the label are the command's result."""
    fields = {
        "name": "Rioja",
        "producer": None,
        "vintage": 2018,
        "type": "red",
        "region": None,
    }
    with patch(
        "custom_components.wine_rack.websocket.async_read_label",
        return_value=fields,
    ) as read_label:
        reply = await send_command(
            client, "wine_rack/read_label", photo_id=OLD_PHOTO_ID
        )

    assert reply["result"] == fields
    assert read_label.call_args.args[1] == OLD_PHOTO_ID


async def test_read_label_rejects_a_photo_id_that_is_not_one(
    client: MockHAClientWebSocket,
) -> None:
    """Only ids the upload view hands out can be read."""
    reply = await send_command(client, "wine_rack/read_label", photo_id="../../secrets")

    assert reply["error"]["code"] == "invalid_format"


async def test_non_admin_allowed(
    hass: HomeAssistant,
    hass_read_only_access_token: str,
    client: MockHAClientWebSocket,
) -> None:
    """Every household member can use the rack, not only admins."""
    token = hass.auth.async_validate_access_token(hass_read_only_access_token)
    assert token is not None
    assert not token.user.is_admin

    reply = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )

    assert reply["success"]


async def test_not_loaded(
    hass: HomeAssistant,
    client: MockHAClientWebSocket,
    setup_wine_rack: MockConfigEntry,
) -> None:
    """Commands fail with not_loaded while the wine rack is not set up."""
    await hass.config_entries.async_unload(setup_wine_rack.entry_id)

    reply = await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )

    assert reply["error"]["code"] == "not_loaded"


async def test_subscription_survives_entry_reload(
    hass: HomeAssistant,
    client: MockHAClientWebSocket,
    setup_wine_rack: MockConfigEntry,
) -> None:
    """After a reload the card gets the reloaded rack and its later changes."""
    await send_command(
        client, "wine_rack/add_bottle", slot="C4", bottle={"name": "Rioja"}
    )
    await send_command(client, "wine_rack/subscribe")
    await client.receive_json()

    await hass.config_entries.async_reload(setup_wine_rack.entry_id)

    after_reload = await client.receive_json()
    assert after_reload["event"]["bottles"]["C4"]["name"] == "Rioja"
    await client.send_json_auto_id(
        {"type": "wine_rack/add_bottle", "slot": "A1", "bottle": {"name": "Chablis"}}
    )
    after_change = await client.receive_json()
    assert set(after_change["event"]["bottles"]) == {"A1", "C4"}
