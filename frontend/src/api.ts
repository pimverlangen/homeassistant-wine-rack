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

export function updateBottle(
  hass: HomeAssistant,
  slot: string,
  bottleId: string,
  changes: BottleFields,
): Promise<Bottle> {
  return hass.callWS({ type: "wine_rack/update_bottle", slot, bottle_id: bottleId, changes });
}

export function removeBottle(
  hass: HomeAssistant,
  slot: string,
  bottleId: string,
  rating: number | null,
  tastingNote: string | null,
): Promise<HistoryEntry> {
  return hass.callWS({
    type: "wine_rack/remove_bottle",
    slot,
    bottle_id: bottleId,
    rating,
    tasting_note: tastingNote,
  });
}

export function moveBottle(
  hass: HomeAssistant,
  fromSlot: string,
  toSlot: string,
  bottleId: string,
  targetBottleId: string | null,
): Promise<null> {
  return hass.callWS({
    type: "wine_rack/move_bottle",
    from_slot: fromSlot,
    to_slot: toSlot,
    bottle_id: bottleId,
    target_bottle_id: targetBottleId,
  });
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
