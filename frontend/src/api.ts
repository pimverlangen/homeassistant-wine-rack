import type { HomeAssistant } from "custom-card-helpers";

export type WineType = "red" | "white" | "rose" | "sparkling" | "dessert" | "other";

export const WINE_TYPE_LABELS: Record<WineType, string> = {
  red: "Red",
  white: "White",
  rose: "Rosé",
  sparkling: "Sparkling",
  dessert: "Dessert",
  other: "Other",
};

export const TYPE_COLORS: Record<WineType, string> = {
  red: "--red-color",
  white: "--amber-color",
  rose: "--pink-color",
  sparkling: "--yellow-color",
  dessert: "--orange-color",
  other: "--grey-color",
};

export interface Bottle {
  id: string;
  name: string;
  producer: string | null;
  vintage: number | null;
  type: WineType | null;
  region: string | null;
  notes: string | null;
  photo_id: string | null;
  added_at: string;
}

export interface HistoryEntry extends Bottle {
  slot: string;
  removed_at: string;
  rating: number | null;
  tasting_note: string | null;
}

export interface RackState {
  bottles: Record<string, Bottle>;
  history: HistoryEntry[];
}

export type BottleFields = Partial<Omit<Bottle, "id">>;
export type HistoryEntryFields = Partial<Omit<HistoryEntry, "id" | "slot">>;
export type LabelFields = Pick<Bottle, "name" | "producer" | "vintage" | "type" | "region">;

export function matchesSearch(bottle: Bottle, query: string): boolean {
  const search = query.trim().toLowerCase();
  return (
    bottle.name.toLowerCase().includes(search) ||
    (bottle.producer?.toLowerCase().includes(search) ?? false)
  );
}

export interface WineRackError {
  code: string;
  message: string;
}

export function subscribeRack(
  hass: HomeAssistant,
  onState: (state: RackState) => void,
): Promise<() => Promise<void>> {
  return hass.connection.subscribeMessage<RackState>(
    onState,
    { type: "wine_rack/subscribe" },
    { resubscribe: false },
  );
}

export function addBottle(hass: HomeAssistant, slot: string, bottle: BottleFields): Promise<Bottle> {
  return hass.callWS({ type: "wine_rack/add_bottle", slot, bottle });
}

export function updateBottle(hass: HomeAssistant, slot: string, changes: BottleFields): Promise<Bottle> {
  return hass.callWS({ type: "wine_rack/update_bottle", slot, changes });
}

export function removeBottle(
  hass: HomeAssistant,
  slot: string,
  rating: number | null,
  tastingNote: string | null,
): Promise<HistoryEntry> {
  return hass.callWS({ type: "wine_rack/remove_bottle", slot, rating, tasting_note: tastingNote });
}

export function updateHistoryEntry(
  hass: HomeAssistant,
  entryId: string,
  changes: HistoryEntryFields,
): Promise<HistoryEntry> {
  return hass.callWS({ type: "wine_rack/update_history_entry", entry_id: entryId, changes });
}

export function deleteHistoryEntry(hass: HomeAssistant, entryId: string): Promise<null> {
  return hass.callWS({ type: "wine_rack/delete_history_entry", entry_id: entryId });
}

export function readLabel(hass: HomeAssistant, photoId: string): Promise<LabelFields> {
  return hass.callWS({ type: "wine_rack/read_label", photo_id: photoId });
}

export async function uploadPhoto(hass: HomeAssistant, file: File): Promise<string> {
  const form = new FormData();
  form.append("photo", file);
  const response = await hass.fetchWithAuth("/api/wine_rack/photo", { method: "POST", body: form });
  if (!response.ok) {
    throw await uploadError(response);
  }
  return (await response.json()).photo_id;
}

async function uploadError(response: Response): Promise<WineRackError> {
  if (response.headers.get("content-type")?.includes("application/json")) {
    const body = await response.json();
    return { code: body.code, message: response.statusText };
  }
  const code = response.status === 413 ? "too_large" : "upload_failed";
  return { code, message: response.statusText };
}
