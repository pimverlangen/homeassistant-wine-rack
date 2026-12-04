"""Constants for the wine_rack integration."""

from datetime import timedelta

DOMAIN = "wine_rack"

LEFT_COLUMNS = "ABCDE"
RIGHT_COLUMNS = "FGHIJ"
ROWS = 10
SLOT_IDS: tuple[str, ...] = tuple(
    f"{column}{row}"
    for row in range(1, ROWS + 1)
    for column in LEFT_COLUMNS + RIGHT_COLUMNS
)

WINE_TYPES: tuple[str, ...] = ("red", "white", "rose", "sparkling", "dessert", "other")

PHOTO_ID_PATTERN = r"^[0-9a-f]{32}\Z"

SIGNAL_RACK_CHANGED = f"{DOMAIN}_rack_changed"
CARD_URL = f"/{DOMAIN}/wine-rack-card.js"

STORAGE_KEY = DOMAIN
STORAGE_VERSION = 1
SAVE_DELAY = 10

MEDIA_SUBDIR = DOMAIN
THUMB_SUFFIX = "_thumb"
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
PHOTO_LONG_EDGE = 1600
THUMB_LONG_EDGE = 256
JPEG_QUALITY = 85
UNREFERENCED_PHOTO_MAX_AGE = timedelta(hours=24)

LABEL_READ_TIMEOUT = 30
