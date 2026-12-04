# homeassistant-wine-rack

Wine rack inventory for Home Assistant: a 10x10 grid card with label reading and history

## Development

Requires [uv](https://docs.astral.sh/uv/). Python 3.14 is installed by `scripts/setup` when missing.

- `scripts/setup` installs the development environment.
- `scripts/lint` checks formatting and lint with ruff.
- `scripts/test` runs the tests with pytest.
- `scripts/develop` starts Home Assistant with this integration, on port 8123 or the next free port.
