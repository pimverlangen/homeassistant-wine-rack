"""Fixtures for the wine_rack tests."""

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Let Home Assistant load the wine_rack custom integration."""
    return enable_custom_integrations
