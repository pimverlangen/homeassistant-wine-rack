import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import {
  addBottle,
  readLabel,
  removeBottle,
  updateBottle,
  uploadPhoto,
  type Bottle,
  type BottleFields,
  type LabelFields,
  type RackState,
  type WineRackError,
} from "./api";
import { bottleDetails, detailsStyles, tastingFields, tastingStyles } from "./bottle-details";
import { photoThumb } from "./photo-urls";
import type { PreviousBottle } from "./previous-picker";
import { buttonStyles, dialogStyles, fieldStyles } from "./styles";

export const SLOT_TAKEN_MESSAGE = "This slot was just filled on another device";
export const BOTTLE_CHANGED_MESSAGE = "This bottle was just changed on another device";
const LABEL_NOT_READ_MESSAGE = "Couldn't read the label, fill it in yourself";
const NO_AI_TASK_MESSAGE = "No AI service is set up to read labels, fill it in yourself";
const LABEL_READ_TIMEOUT_MESSAGE = "Reading the label took too long, fill it in yourself";
const PHOTO_NOT_USED_MESSAGE = "This photo could not be used, fill it in yourself";
const MAX_REFUSAL_REASON_LENGTH = 100;

type Step = "start" | "previous" | "form" | "view" | "remove";

export function labelReadMessage(error: WineRackError): string {
  if (error.code === "no_ai_task") {
    return NO_AI_TASK_MESSAGE;
  }
  if (error.code === "timeout") {
    return LABEL_READ_TIMEOUT_MESSAGE;
  }
  if (error.code === "failed") {
    return refusedMessage(error.message);
  }
  return LABEL_NOT_READ_MESSAGE;
}

function refusedMessage(reason: string): string {
  if (!reason) {
    return "The AI service refused the request, fill it in yourself";
  }
  return `The AI service refused the request (${shortenReason(reason)}), fill it in yourself`;
}

function shortenReason(reason: string): string {
  if (reason.length <= MAX_REFUSAL_REASON_LENGTH) {
    return reason;
  }
  return `${reason.slice(0, MAX_REFUSAL_REASON_LENGTH)}…`;
}

export class WineRackSlotDialog extends LitElement {
  hass!: HomeAssistant;

  @property() slot = "";
  @property({ attribute: false }) bottle: Bottle | null = null;
  @property({ attribute: false }) rackState!: RackState;
  @state() private step: Step = "start";
  @state() private prefill: BottleFields = {};
  @state() private photoId: string | null = null;
  @state() private suggested?: LabelFields;
  @state() private reading = false;
  @state() private uploading = false;
  @state() private saving = false;
  @state() private problem = "";
  @state() private rating: number | null = null;
  @state() private tastingNote = "";
  @query("dialog") private dialog!: HTMLDialogElement;

  protected willUpdate(): void {
    if (!this.hasUpdated && this.bottle) {
      this.step = "view";
    }
  }

  protected firstUpdated(): void {
    this.dialog.showModal();
  }

  private announceClosed(): void {
    const message = this.dialog.returnValue;
    this.dispatchEvent(new CustomEvent("dialog-closed", { detail: { message }, bubbles: true, composed: true }));
  }

  private today(): string {
    return new Intl.DateTimeFormat("sv-SE", { timeZone: this.hass.config.time_zone }).format(new Date());
  }

  private showForm(prefill: BottleFields): void {
    this.prefill = { added_at: this.today(), ...prefill };
    this.step = "form";
  }

  private async takePhoto(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    this.showForm({});
    this.reading = true;
    this.uploading = true;
    try {
      this.photoId = await uploadPhoto(this.hass, file);
    } catch {
      this.problem = PHOTO_NOT_USED_MESSAGE;
      this.reading = false;
      return;
    } finally {
      this.uploading = false;
    }
    await this.readPhoto(this.photoId);
  }

  private async replacePhoto(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    this.uploading = true;
    try {
      this.photoId = await uploadPhoto(this.hass, file);
    } catch {
      this.problem = PHOTO_NOT_USED_MESSAGE;
    } finally {
      this.uploading = false;
    }
  }

  private async readPhoto(photoId: string): Promise<void> {
    this.reading = true;
    try {
      this.suggested = await readLabel(this.hass, photoId);
    } catch (err) {
      this.problem = labelReadMessage(err as WineRackError);
    } finally {
      this.reading = false;
    }
  }

  private usePrevious(wine: PreviousBottle): void {
    const { photo_id: photoId, ...details } = wine;
    this.photoId = photoId;
    this.showForm(details);
  }

  private editBottle(bottle: Bottle): void {
    const { photo_id: photoId, ...details } = bottle;
    this.photoId = photoId;
    this.showForm(details);
  }

  private async save(event: CustomEvent<BottleFields>): Promise<void> {
    this.saving = true;
    const fields = { ...event.detail, photo_id: this.photoId };
    try {
      if (this.bottle) {
        await updateBottle(this.hass, this.slot, this.bottle.id, fields);
      } else {
        await addBottle(this.hass, this.slot, fields);
      }
      this.dialog.close();
    } catch (err) {
      const error = err as WineRackError;
      if (error.code === "slot_taken") {
        this.dialog.close(SLOT_TAKEN_MESSAGE);
        return;
      }
      if (error.code === "bottle_changed") {
        this.dialog.close(BOTTLE_CHANGED_MESSAGE);
        return;
      }
      this.problem = error.message;
    } finally {
      this.saving = false;
    }
  }

  private async saveRemoval(bottle: Bottle, rating: number | null, tastingNote: string | null): Promise<void> {
    this.saving = true;
    try {
      await removeBottle(this.hass, this.slot, bottle.id, rating, tastingNote);
      this.dialog.close();
    } catch (err) {
      const error = err as WineRackError;
      if (error.code === "bottle_changed") {
        this.dialog.close(BOTTLE_CHANGED_MESSAGE);
        return;
      }
      this.problem = error.message;
    } finally {
      this.saving = false;
    }
  }

  protected render() {
    return html`
      <dialog @close=${this.announceClosed} aria-labelledby="title">
        <header>
          <h2 id="title">${this.slot}</h2>
          <button class="close" aria-label="Close" @click=${() => this.dialog.close()}>✕</button>
        </header>
        ${this.problem ? html`<p class="problem" role="alert">${this.problem}</p>` : nothing}
        ${this.step === "start" ? this.renderStart() : nothing}
        ${this.step === "previous"
          ? html`<wine-rack-previous-picker
              .hass=${this.hass}
              .rackState=${this.rackState}
              @previous-selected=${(event: CustomEvent<PreviousBottle>) => this.usePrevious(event.detail)}
            ></wine-rack-previous-picker>`
          : nothing}
        ${this.step === "form" ? this.renderForm() : nothing}
        ${this.step === "view" && this.bottle ? this.renderView(this.bottle) : nothing}
        ${this.step === "remove" && this.bottle ? this.renderRemove(this.bottle) : nothing}
      </dialog>
    `;
  }

  private renderStart() {
    return html`
      <div class="starts">
        <label class="action primary">
          Take photo
          <input type="file" accept="image/*" capture="environment" @change=${this.takePhoto} />
        </label>
        <button class="action primary" @click=${() => (this.step = "previous")}>Same as a previous bottle</button>
        <button class="link" @click=${() => this.showForm({})}>Fill in by hand</button>
      </div>
    `;
  }

  private renderView(bottle: Bottle) {
    return html`
      <div class="details">${bottleDetails(this.hass, bottle)}</div>
      <div class="actions">
        <button class="primary" @click=${() => this.editBottle(bottle)}>Edit</button>
        <button class="secondary" @click=${() => (this.step = "remove")}>Remove bottle</button>
      </div>
    `;
  }

  private renderRemove(bottle: Bottle) {
    return html`
      <p>How was it? Both are optional.</p>
      ${tastingFields(
        this.rating,
        this.tastingNote,
        (rating) => (this.rating = rating),
        (tastingNote) => (this.tastingNote = tastingNote),
      )}
      <div class="actions">
        <button class="secondary" ?disabled=${this.saving} @click=${() => this.saveRemoval(bottle, null, null)}>Skip</button>
        <button
          class="primary"
          ?disabled=${this.saving}
          @click=${() => this.saveRemoval(bottle, this.rating, this.tastingNote.trim() || null)}
        >
          Remove bottle
        </button>
      </div>
    `;
  }

  private renderEditPhoto() {
    return html`
      <div class="actions">
        <label class="action secondary">
          New photo
          <input type="file" accept="image/*" capture="environment" @change=${this.replacePhoto} />
        </label>
        ${this.photoId
          ? html`<button
              class="secondary"
              ?disabled=${this.reading || this.uploading}
              @click=${() => this.readPhoto(this.photoId!)}
            >
              Read label again
            </button>`
          : nothing}
      </div>
    `;
  }

  private renderForm() {
    return html`
      ${this.photoId ? photoThumb(this.hass, this.photoId, "Label photo") : nothing}
      ${this.bottle ? this.renderEditPhoto() : nothing}
      <wine-rack-bottle-form
        .initial=${this.prefill}
        .suggested=${this.suggested}
        .reading=${this.reading}
        .saving=${this.saving || this.uploading}
        @bottle-submit=${this.save}
      ></wine-rack-bottle-form>
    `;
  }

  static styles = [
    dialogStyles,
    buttonStyles,
    fieldStyles,
    detailsStyles,
    tastingStyles,
    css`
      .starts {
        display: grid;
        gap: 12px;
        margin-top: 12px;
      }
      .action {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 48px;
        cursor: pointer;
      }
      .action input {
        display: none;
      }
      .link {
        color: var(--primary-color);
        text-decoration: underline;
      }
      img {
        display: block;
        width: 96px;
        height: 96px;
        margin: 12px 0;
        object-fit: cover;
        border-radius: 8px;
        background: var(--secondary-background-color);
      }
    `,
  ];
}
