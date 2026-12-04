import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import {
  deleteHistoryEntry,
  updateHistoryEntry,
  type HistoryEntry,
  type HistoryEntryFields,
  type WineRackError,
} from "./api";
import { bottleDetails, bottleTitle, detailsStyles, formatDate, stars } from "./bottle-details";
import { photoThumb } from "./photo-urls";
import { matchesSearch } from "./previous-picker";
import { buttonStyles, dialogStyles, fieldStyles } from "./styles";

const SHOWN_ENTRIES = 50;

type Step = "view" | "edit" | "confirm-delete";

export function searchHistory(history: HistoryEntry[], query: string): HistoryEntry[] {
  return history.filter((entry) => matchesSearch(entry, query));
}

export class WineRackHistory extends LitElement {
  hass!: HomeAssistant;

  @property({ attribute: false }) history: HistoryEntry[] = [];
  @state() private query = "";
  @state() private openEntry?: HistoryEntry;

  protected render() {
    if (!this.history.length) {
      return html`<p class="message">No removed bottles yet.</p>`;
    }
    const matches = searchHistory(this.history, this.query);
    return html`
      <input
        type="search"
        placeholder="Search name or producer"
        aria-label="Search history"
        .value=${this.query}
        @input=${(event: InputEvent) => (this.query = (event.target as HTMLInputElement).value)}
      />
      <ul>
        ${matches.slice(0, SHOWN_ENTRIES).map((entry) => this.renderEntry(entry))}
      </ul>
      ${matches.length ? nothing : html`<p class="message">No removed bottles match.</p>`}
      ${matches.length > SHOWN_ENTRIES
        ? html`<p class="message">Showing the newest ${SHOWN_ENTRIES}. Search to find older bottles.</p>`
        : nothing}
      ${this.openEntry
        ? html`<wine-rack-history-dialog
            .hass=${this.hass}
            .entry=${this.openEntry}
            @dialog-closed=${() => (this.openEntry = undefined)}
          ></wine-rack-history-dialog>`
        : nothing}
    `;
  }

  private renderEntry(entry: HistoryEntry) {
    return html`
      <li>
        <button @click=${() => (this.openEntry = entry)}>
          ${entry.photo_id ? photoThumb(this.hass, entry.photo_id) : html`<span class="thumb"></span>`}
          <span class="text">
            <span class="title">
              <strong>${bottleTitle(entry)}</strong>
              <span>${entry.rating ? stars(entry.rating) : ""} ${entry.slot}</span>
            </span>
            <span class="dates">
              in ${formatDate(this.hass, entry.added_at, false)} · out ${formatDate(this.hass, entry.removed_at, false)}
            </span>
            ${entry.tasting_note ? html`<span class="note">"${entry.tasting_note}"</span>` : nothing}
          </span>
        </button>
      </li>
    `;
  }

  static styles = [
    fieldStyles,
    buttonStyles,
    css`
      ul {
        margin: 8px 0 0;
        padding: 0;
        list-style: none;
      }
      li + li {
        border-top: 1px solid var(--divider-color);
      }
      li button {
        display: flex;
        gap: 12px;
        width: 100%;
        padding: 8px 0;
        text-align: left;
      }
      img,
      .thumb {
        flex: none;
        width: 48px;
        height: 48px;
        object-fit: cover;
        border-radius: 6px;
        background: var(--secondary-background-color);
      }
      .text {
        display: grid;
        flex: 1;
        gap: 2px;
        min-width: 0;
      }
      .title {
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }
      .dates,
      .note,
      .message {
        color: var(--secondary-text-color);
      }
      .message {
        text-align: center;
      }
    `,
  ];
}

export class WineRackHistoryDialog extends LitElement {
  hass!: HomeAssistant;

  @property({ attribute: false }) entry!: HistoryEntry;
  @state() private step: Step = "view";
  @state() private saving = false;
  @state() private problem = "";
  @query("dialog") private dialog!: HTMLDialogElement;

  protected firstUpdated(): void {
    this.dialog.showModal();
  }

  private announceClosed(): void {
    const message = this.dialog.returnValue;
    this.dispatchEvent(new CustomEvent("dialog-closed", { detail: { message }, bubbles: true, composed: true }));
  }

  private async save(event: CustomEvent<HistoryEntryFields>): Promise<void> {
    await this.run(() => updateHistoryEntry(this.hass, this.entry.id, event.detail));
  }

  private async delete(): Promise<void> {
    await this.run(() => deleteHistoryEntry(this.hass, this.entry.id));
  }

  private async run(change: () => Promise<unknown>): Promise<void> {
    this.saving = true;
    try {
      await change();
      this.dialog.close();
    } catch (err) {
      this.problem = (err as WineRackError).message;
    } finally {
      this.saving = false;
    }
  }

  protected render() {
    return html`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.entry.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}
        ${this.step === "view" ? this.renderView() : nothing}
        ${this.step === "edit" ? this.renderEdit() : nothing}
        ${this.step === "confirm-delete" ? this.renderConfirmDelete() : nothing}
      </dialog>
    `;
  }

  private renderView() {
    const entry = this.entry;
    return html`
      <div class="details">
        ${bottleDetails(this.hass, entry)}
        <p>Removed ${formatDate(this.hass, entry.removed_at)}</p>
        ${entry.rating ? html`<p>${stars(entry.rating)}</p>` : nothing}
        ${entry.tasting_note ? html`<p>Tasting note: ${entry.tasting_note}</p>` : nothing}
      </div>
      <div class="actions">
        <button class="primary" @click=${() => (this.step = "edit")}>Edit</button>
        <button class="secondary" @click=${() => (this.step = "confirm-delete")}>Delete</button>
      </div>
    `;
  }

  private renderEdit() {
    return html`
      <wine-rack-bottle-form
        tasting
        .initial=${this.entry}
        .saving=${this.saving}
        @bottle-submit=${this.save}
      ></wine-rack-bottle-form>
    `;
  }

  private renderConfirmDelete() {
    return html`
      <p>Delete ${this.entry.name} from the history? This cannot be undone.</p>
      <div class="actions">
        <button class="secondary" @click=${() => (this.step = "view")}>Cancel</button>
        <button class="primary" ?disabled=${this.saving} @click=${this.delete}>Delete</button>
      </div>
    `;
  }

  static styles = [dialogStyles, buttonStyles, detailsStyles];
}
