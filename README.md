# homeassistant-wine-rack

Wine rack inventory for Home Assistant: a 10x10 grid card with label reading and history

## Requirements

- Home Assistant 2026.10.4 or later.
- [HACS](https://hacs.xyz/).
- For label reading: an AI integration with an AI Task entity, such as Google Gemini. Without one, you fill in the bottle details yourself.

## Installation

1. In HACS, open the menu in the top-right corner and select **Custom repositories**.
2. Add `https://github.com/pimverlangen/homeassistant-wine-rack` with type **Integration**.
3. Search HACS for **Wine rack** and download it.
4. Restart Home Assistant.
5. Go to **Settings** > **Devices & services**, select **Add integration** and choose **Wine rack**. It asks no questions, and one Home Assistant has one wine rack.

The integration adds the `sensor.wine_rack_bottles` sensor with the number of bottles in the rack, and loads the card, so you do not add a dashboard resource.

## Label reading with Google Gemini

The card reads the label photo with Home Assistant's preferred AI Task entity for data generation.

1. Create an API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Go to **Settings** > **Devices & services**, select **Add integration**, choose **Google Gemini** and enter the key.
3. Go to **Settings** > **System** > **AI**. On the **AI suggestions** card, under **Data generation tasks**, select the Google AI Task entity, and select **Save**.

## Adding the card

The card fills a panel view:

1. Go to **Settings** > **Dashboards** and add a dashboard, for example **Wine rack**.
2. Open it, edit the dashboard, and add a view with view type **Panel (single card)**.
3. Add the **Wine rack** card, or a manual card with this configuration:

   ```yaml
   type: custom:wine-rack-card
   ```

## Backups

- The bottles and the history live in Home Assistant's `.storage` folder, which every backup includes.
- The label photos live in the `wine_rack` folder of Home Assistant's local media folder. Where that is, and whether backups include it, depends on the installation type:
  - Home Assistant OS and Supervised: `/media/wine_rack`, which a backup includes only when **Media** is ticked. The recommended automatic backup settings leave it out. To include it, go to **Settings** > **System** > **Backups**, select **Configure backup settings** on the **Automatic backup** card, and tick **Media** under the backup data. This backs up everything else in `/media` too, such as camera recordings.
  - Container: `/media/wine_rack` inside the container, which Home Assistant's backups never include. Mount `/media` as a volume, so the photos survive a new container, and back that volume up yourself.
  - Core: `media/wine_rack` in the configuration folder, which every backup includes.

## Development

Requires [uv](https://docs.astral.sh/uv/). Python 3.14 is installed by `scripts/setup` when missing.

- `scripts/setup` installs the development environment.
- `scripts/lint` checks formatting and lint with ruff.
- `scripts/test` runs the tests with pytest.
- `scripts/develop` starts Home Assistant with this integration, on port 8123 or the next free port.
