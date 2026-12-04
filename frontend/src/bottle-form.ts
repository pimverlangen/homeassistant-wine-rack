import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";

import {
  WINE_TYPE_LABELS,
  type BottleFields,
  type HistoryEntryFields,
  type LabelFields,
  type WineType,
} from "./api";
import { tastingFields, tastingStyles } from "./bottle-details";
import { buttonStyles, fieldStyles } from "./styles";

type FormField = "name" | "producer" | "vintage" | "type" | "region" | "notes" | "added_at" | "tasting_note";

export function applySuggestion(
  values: BottleFields,
  suggested: LabelFields,
  typedFields: Set<string>,
): BottleFields {
  const filled = Object.entries(suggested).filter(([field, value]) => value !== null && !typedFields.has(field));
  return { ...values, ...Object.fromEntries(filled) };
}

export class WineRackBottleForm extends LitElement {
  @property({ attribute: false }) initial: HistoryEntryFields = {};
  @property({ attribute: false }) suggested?: LabelFields;
  @property({ type: Boolean }) reading = false;
  @property({ type: Boolean }) saving = false;
  @property({ type: Boolean }) tasting = false;
  @state() private values: HistoryEntryFields = {};

  private typedFields = new Set<FormField>();

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("initial")) {
      this.values = { ...this.initial };
      this.typedFields.clear();
    }
    if (changed.has("suggested") && this.suggested) {
      this.values = applySuggestion(this.values, this.suggested, this.typedFields);
    }
  }

  private setField(field: FormField, value: string): void {
    this.typedFields.add(field);
    this.values = { ...this.values, [field]: value };
  }

  private submit(event: SubmitEvent): void {
    event.preventDefault();
    const text = (field: FormField) => String(this.values[field] ?? "").trim() || null;
    const vintage = text("vintage");
    const bottle: HistoryEntryFields = {
      name: text("name") ?? "",
      producer: text("producer"),
      vintage: vintage === null ? null : Number(vintage),
      type: text("type") as WineType | null,
      region: text("region"),
      notes: text("notes"),
      added_at: text("added_at") ?? undefined,
    };
    if (this.tasting) {
      bottle.rating = this.values.rating ?? null;
      bottle.tasting_note = text("tasting_note");
    }
    this.dispatchEvent(new CustomEvent("bottle-submit", { detail: bottle, bubbles: true, composed: true }));
  }

  private renderInput(field: FormField, label: string, type = "text") {
    return html`
      <label>
        ${label}
        <input
          type=${type}
          ?required=${field === "name"}
          .value=${String(this.values[field] ?? "")}
          @input=${(event: InputEvent) => this.setField(field, (event.target as HTMLInputElement).value)}
        />
      </label>
    `;
  }

  protected render() {
    return html`
      <form @submit=${this.submit}>
        ${this.reading ? html`<p class="reading">Reading the label…</p>` : ""}
        ${this.renderInput("name", "Name")} ${this.renderInput("producer", "Producer")}
        ${this.renderInput("vintage", "Vintage", "number")}
        <label>
          Type
          <select @change=${(event: Event) => this.setField("type", (event.target as HTMLSelectElement).value)}>
            <option value="" ?selected=${!this.values.type}>Unknown</option>
            ${Object.entries(WINE_TYPE_LABELS).map(
              ([type, label]) => html`<option value=${type} ?selected=${this.values.type === type}>${label}</option>`,
            )}
          </select>
        </label>
        ${this.renderInput("region", "Country or region")}
        <label>
          Notes
          <textarea
            .value=${this.values.notes ?? ""}
            @input=${(event: InputEvent) => this.setField("notes", (event.target as HTMLTextAreaElement).value)}
          ></textarea>
        </label>
        ${this.renderInput("added_at", "Date added", "date")} ${this.tasting ? this.renderTasting() : ""}
        <button class="primary" type="submit" ?disabled=${this.saving}>Save</button>
      </form>
    `;
  }

  private renderTasting() {
    return tastingFields(
      this.values.rating ?? null,
      this.values.tasting_note ?? "",
      (rating) => (this.values = { ...this.values, rating }),
      (tastingNote) => this.setField("tasting_note", tastingNote),
    );
  }

  static styles = [
    fieldStyles,
    buttonStyles,
    tastingStyles,
    css`
      form {
        display: grid;
        gap: 10px;
      }
      label {
        display: grid;
        gap: 4px;
        color: var(--secondary-text-color);
      }
      textarea {
        min-height: 72px;
        padding: 8px 12px;
      }
      .reading {
        margin: 0;
        color: var(--secondary-text-color);
      }
    `,
  ];
}
