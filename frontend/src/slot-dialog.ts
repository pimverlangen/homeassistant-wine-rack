import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import {
  addBottle,
  readLabel,
  uploadPhoto,
  type Bottle,
  type BottleFields,
  type LabelFields,
  type RackState,
  type WineRackError,
} from "./api";
import { photoThumb } from "./photo-urls";
import type { PreviousBottle } from "./previous-picker";
import { buttonStyles } from "./styles";

const SLOT_TAKEN_MESSAGE = "This slot was just filled on another device";
const LABEL_NOT_READ_MESSAGE = "Couldn't read the label, fill it in yourself";
const PHOTO_NOT_USED_MESSAGE = "This photo could not be used, fill it in yourself";

type Step = "start" | "previous" | "form";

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
  @query("dialog") private dialog!: HTMLDialogElement;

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

  private async readPhoto(photoId: string): Promise<void> {
    this.reading = true;
    try {
      this.suggested = await readLabel(this.hass, photoId);
    } catch {
      this.problem = LABEL_NOT_READ_MESSAGE;
    } finally {
      this.reading = false;
    }
  }

  private usePrevious(wine: PreviousBottle): void {
    const { photo_id: photoId, ...details } = wine;
    this.photoId = photoId;
    this.showForm(details);
  }

  private async save(event: CustomEvent<BottleFields>): Promise<void> {
    this.saving = true;
    try {
      await addBottle(this.hass, this.slot, { ...event.detail, photo_id: this.photoId });
      this.dialog.close();
    } catch (err) {
      const error = err as WineRackError;
      if (error.code === "slot_taken") {
        this.dialog.close(SLOT_TAKEN_MESSAGE);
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

  private renderForm() {
    return html`
      ${this.photoId ? photoThumb(this.hass, this.photoId, "Label photo") : nothing}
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
    buttonStyles,
    css`
      dialog {
        box-sizing: border-box;
        width: min(calc(100vw - 16px), 480px);
        max-height: calc(100vh - 32px);
        padding: 16px;
        color: var(--primary-text-color);
        background: var(--card-background-color);
        border: none;
        border-radius: 12px;
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 50%);
      }
      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      h2 {
        margin: 0;
      }
      .close {
        min-width: 44px;
        font-size: 20px;
        color: var(--secondary-text-color);
      }
      .problem {
        color: var(--error-color);
      }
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
