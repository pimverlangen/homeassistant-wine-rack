import { css } from "lit";

export const fieldStyles = css`
  input,
  select,
  textarea {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    padding: 0 12px;
    font: inherit;
    color: var(--primary-text-color);
    background: var(--secondary-background-color);
    border: 1px solid var(--divider-color);
    border-radius: 8px;
  }
`;

export const dialogStyles = css`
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
`;

export const buttonStyles = css`
  button {
    min-height: 44px;
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    cursor: pointer;
  }
  .primary {
    color: var(--text-primary-color);
    background: var(--primary-color);
    border-radius: 8px;
  }
  .secondary {
    border: 1px solid var(--divider-color);
    border-radius: 8px;
  }
  .actions {
    display: flex;
    gap: 12px;
    margin-top: 16px;
  }
  .actions > * {
    flex: 1;
    padding: 0 12px;
  }
`;
