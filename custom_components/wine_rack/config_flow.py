"""Config flow for the wine_rack integration."""

from __future__ import annotations

from homeassistant import config_entries

from .const import DOMAIN


class WineRackConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Config flow for the wine rack."""

    VERSION = 1

    async def async_step_user(
        self,
        user_input: dict | None = None,
    ) -> config_entries.ConfigFlowResult:
        """Create the wine rack entry; it has nothing to configure."""
        return self.async_create_entry(title="Wine rack", data={})
