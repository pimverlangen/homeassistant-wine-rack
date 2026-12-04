"""Constants for the wine_rack integration."""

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

STORAGE_KEY = DOMAIN
STORAGE_VERSION = 1
SAVE_DELAY = 10
