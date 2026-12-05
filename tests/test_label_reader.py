"""Tests for reading wine labels with ai_task."""

from __future__ import annotations

import asyncio
from typing import TYPE_CHECKING, Any
from unittest.mock import patch

import pytest
from homeassistant.core import ServiceCall, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.wine_rack.const import WINE_TYPES
from custom_components.wine_rack.label_reader import LabelReadError, async_read_label

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

PHOTO_ID = "0f0e0d0c0b0a09080706050403020100"


@pytest.fixture
def ai_task_entity(hass: HomeAssistant) -> None:
    """Add an AI Task entity, as a configured AI provider does."""
    hass.states.async_set("ai_task.google_ai_task", "unknown")


def mock_generate_data(
    hass: HomeAssistant,
    data: dict[str, Any] | None = None,
    error: Exception | None = None,
) -> list[ServiceCall]:
    """Register a fake ai_task.generate_data answering `data` or raising `error`."""
    return async_mock_service(
        hass,
        "ai_task",
        "generate_data",
        response={"conversation_id": "conversation", "data": data or {}},
        supports_response=SupportsResponse.ONLY,
        raise_exception=error,
    )


@pytest.mark.usefixtures("ai_task_entity")
async def test_maps_structured_response(hass: HomeAssistant) -> None:
    """Every label field the AI reads fills in."""
    label = {
        "name": "Rioja Reserva",
        "producer": "La Rioja Alta",
        "vintage": 2018,
        "type": "red",
        "region": "Spain, Rioja",
    }
    mock_generate_data(hass, label)

    assert await async_read_label(hass, PHOTO_ID) == label


@pytest.mark.usefixtures("ai_task_entity")
async def test_calls_service_with_attachment_and_structure(hass: HomeAssistant) -> None:
    """The photo goes to the preferred AI Task entity with the label structure."""
    calls = mock_generate_data(hass)

    await async_read_label(hass, PHOTO_ID)

    assert len(calls) == 1
    data = calls[0].data
    assert data["task_name"] == "wine_rack_read_label"
    assert "entity_id" not in data
    assert data["attachments"] == [
        {
            "media_content_id": f"media-source://media_source/local/wine_rack/{PHOTO_ID}.jpg",
            "media_content_type": "image/jpeg",
        }
    ]
    assert set(data["structure"]) == {"name", "producer", "vintage", "type", "region"}
    assert data["structure"]["type"] == {
        "selector": {"select": {"options": list(WINE_TYPES)}}
    }


@pytest.mark.usefixtures("ai_task_entity")
@pytest.mark.parametrize("vintage", ["two thousand", 1500])
async def test_bad_values_become_none(hass: HomeAssistant, vintage: Any) -> None:
    """Fields the AI got wrong become empty; the rest still fill in."""
    mock_generate_data(
        hass,
        {
            "name": "Rioja Reserva",
            "producer": "",
            "vintage": vintage,
            "type": "orange",
            "region": "  ",
            "grape": "Tempranillo",
        },
    )

    assert await async_read_label(hass, PHOTO_ID) == {
        "name": "Rioja Reserva",
        "producer": None,
        "vintage": None,
        "type": None,
        "region": None,
    }


@pytest.mark.usefixtures("ai_task_entity")
async def test_number_vintage_becomes_a_year(hass: HomeAssistant) -> None:
    """A vintage that comes back as 2018.0 is the year 2018."""
    mock_generate_data(hass, {"name": "Rioja Reserva", "vintage": 2018.0})

    fields = await async_read_label(hass, PHOTO_ID)

    assert fields["vintage"] == 2018


@pytest.mark.usefixtures("ai_task_entity")
async def test_timeout(hass: HomeAssistant) -> None:
    """An AI that takes too long fails with timeout."""

    async def answer_late(call: ServiceCall) -> dict[str, Any]:
        await asyncio.sleep(1)
        return {"conversation_id": "conversation", "data": {}}

    hass.services.async_register(
        "ai_task", "generate_data", answer_late, supports_response=SupportsResponse.ONLY
    )

    with (
        patch("custom_components.wine_rack.label_reader.LABEL_READ_TIMEOUT", 0.01),
        pytest.raises(LabelReadError) as err,
    ):
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "timeout"


@pytest.mark.usefixtures("ai_task_entity")
async def test_no_ai_task_service(hass: HomeAssistant) -> None:
    """Without the ai_task integration there is no AI to read the label."""
    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "no_ai_task"


async def test_no_ai_task_entity(hass: HomeAssistant) -> None:
    """Without an AI Task entity there is no AI to read the label."""
    calls = mock_generate_data(hass)

    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "no_ai_task"
    assert calls == []


@pytest.mark.usefixtures("ai_task_entity")
async def test_entity_without_preferred_entity_fails(hass: HomeAssistant) -> None:
    """An AI provider without a preferred AI Task entity fails with failed."""
    mock_generate_data(
        hass,
        error=HomeAssistantError("No entity_id provided and no preferred entity set"),
    )

    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "failed"


@pytest.mark.usefixtures("ai_task_entity")
@pytest.mark.parametrize("data", [None, ["Rioja"], "Rioja Reserva"])
async def test_answer_that_is_not_fields_fails(hass: HomeAssistant, data: Any) -> None:
    """An AI answer that is not a set of fields fails with failed."""
    async_mock_service(
        hass,
        "ai_task",
        "generate_data",
        response={"conversation_id": "conversation", "data": data},
        supports_response=SupportsResponse.ONLY,
    )

    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "failed"


@pytest.mark.usefixtures("ai_task_entity")
async def test_service_error(hass: HomeAssistant) -> None:
    """Any other error from the AI Task entity fails with failed."""
    mock_generate_data(hass, error=HomeAssistantError("Quota exceeded"))

    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "failed"


class ProviderClientError(Exception):
    """Stand-in for an AI provider's own client error, such as google.genai's."""


@pytest.mark.usefixtures("ai_task_entity")
async def test_provider_error_fails_with_its_message(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    """A provider error that is not a HomeAssistantError fails with its message."""
    provider_message = "402 RESOURCE_EXHAUSTED. Your prepayment credits are depleted."
    mock_generate_data(hass, error=ProviderClientError(provider_message))

    with pytest.raises(LabelReadError) as err:
        await async_read_label(hass, PHOTO_ID)

    assert err.value.code == "failed"
    assert str(err.value) == provider_message
    [record] = [
        record
        for record in caplog.records
        if record.name == "custom_components.wine_rack.label_reader"
    ]
    assert record.levelname == "WARNING"
    assert "failed" in record.getMessage()
    assert provider_message in record.getMessage()
