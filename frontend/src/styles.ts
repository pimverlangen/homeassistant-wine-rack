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
`;
