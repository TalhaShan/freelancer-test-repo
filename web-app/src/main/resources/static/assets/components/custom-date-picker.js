import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class CustomDatePicker extends LitElement {
    static properties = {
        value: { type: String },
        name: { type: String },
        label: { type: String },
        placeholder: { type: String },
        size: { type: String },
        required: { type: Boolean },
        disabled: { type: Boolean },
        min: { type: String },
        max: { type: String }
    };

    static styles = css`
        :host {
            display: inline-block;
            position: relative;
        }

        .date-input-wrapper {
            position: relative;
            display: inline-block;
        }

        .date-input {
            font-family: inherit;
            font-size: var(--wa-font-size-medium, 14px);
            padding: var(--wa-input-spacing-vertical, 8px) var(--wa-input-spacing-horizontal, 12px);
            border: 1px solid var(--wa-color-neutral-300, #d1d5db);
            border-radius: var(--wa-border-radius-medium, 4px);
            background: var(--wa-color-neutral-0, white);
            color: var(--wa-color-neutral-700, #374151);
            transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
            min-width: 140px;
            width: 100%;
            box-sizing: border-box;
        }

        .date-input:focus {
            outline: none;
            border-color: var(--wa-color-primary-500, #3b82f6);
            box-shadow: 0 0 0 3px var(--wa-color-primary-100, rgba(59, 130, 246, 0.1));
        }

        .date-input.small {
            font-size: var(--wa-font-size-small, 12px);
            padding: var(--wa-input-spacing-vertical-small, 6px) var(--wa-input-spacing-horizontal-small, 8px);
            min-width: 120px;
        }

        .date-input.large {
            font-size: var(--wa-font-size-large, 16px);
            padding: var(--wa-input-spacing-vertical-large, 12px) var(--wa-input-spacing-horizontal-large, 16px);
            min-width: 160px;
        }

        .date-input:invalid {
            border-color: var(--wa-color-danger-500, #ef4444);
        }

        .date-input[disabled] {
            background: var(--wa-color-neutral-50, #f9fafb);
            color: var(--wa-color-neutral-400, #9ca3af);
            cursor: not-allowed;
        }

        .picker-button {
            position: absolute;
            right: 4px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            cursor: pointer;
            padding: 4px;
            border-radius: 2px;
            color: var(--wa-color-neutral-500, #6b7280);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
        }

        .picker-button:hover {
            background: var(--wa-color-neutral-100, #f3f4f6);
        }

        .picker-button:disabled {
            cursor: not-allowed;
            opacity: 0.5;
        }

        .picker-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid var(--wa-color-neutral-300, #d1d5db);
            border-radius: var(--wa-border-radius-medium, 4px);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            margin-top: 4px;
        }

        .shortcuts {
            padding: 12px;
            border-bottom: 1px solid var(--wa-color-neutral-200, #e5e7eb);
            font-size: 12px;
            color: var(--wa-color-neutral-600, #4b5563);
            line-height: 1.4;
        }

        .label {
            display: block;
            margin-bottom: 4px;
            font-size: var(--wa-font-size-small, 12px);
            font-weight: 500;
            color: var(--wa-color-neutral-700, #374151);
        }

        .native-picker {
            width: 100%;
            padding: 8px;
            border: none;
            outline: none;
            font-family: inherit;
        }
    `;

    constructor() {
        super();
        this.value = '';
        this.name = '';
        this.label = '';
        this.placeholder = 'yyyy-mm-dd';
        this.size = 'medium';
        this.required = false;
        this.disabled = false;
        this.min = '';
        this.max = '';
        this._showPicker = false;
        this._inputValue = '';
    }

    connectedCallback() {
        super.connectedCallback();
        this._inputValue = this.value;
        this._boundDocumentClick = this._handleDocumentClick.bind(this);
        document.addEventListener('click', this._boundDocumentClick);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        if (this._boundDocumentClick) {
            document.removeEventListener('click', this._boundDocumentClick);
        }
    }

    _handleDocumentClick(e) {
        if (!this.contains(e.target)) {
            this._showPicker = false;
            this.requestUpdate();
        }
    }

    _handleInput(e) {
        this._inputValue = e.target.value;
        this._processInput();
    }

    _handleKeyDown(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            this._processShortcuts();
        } else if (e.key === 'Escape') {
            this._showPicker = false;
            this.requestUpdate();
        }
    }

    _processInput() {
        this.value = this._inputValue;
        this._dispatchChange();
    }

    _processShortcuts() {
        const input = this._inputValue.toLowerCase().trim();
        let newDate = null;

        // Handle 't' for today
        if (input === 't') {
            newDate = new Date();
        }
  // Handle DDMM format (e.g., 2505 -> 2025-05-25)
    else if (/^\d{4}$/.test(input)) {
      const currentYear = new Date().getFullYear();
      const day = parseInt(input.substring(0, 2), 10);
      const month = parseInt(input.substring(2, 4), 10) - 1;

      if (day >= 1 && day <= 31 && month >= 0 && month <= 11) {
          newDate = new Date(Date.UTC(currentYear, month, day));
         }
    }

  // Handle DDMMYY format (e.g., 020825 -> 2025-08-02)
    else if (/^\d{6}$/.test(input)) {
      const day = parseInt(input.substring(0, 2), 10);
      const month = parseInt(input.substring(2, 4), 10) - 1;
      const year = 2000 + parseInt(input.substring(4, 6), 10);

      if (day >= 1 && day <= 31 && month >= 0 && month <= 11) {
          newDate = new Date(Date.UTC(year, month, day));
      }

    }


        if (newDate && !isNaN(newDate.getTime())) {
            const isoString = newDate.toISOString().split('T')[0];
            this._inputValue = isoString;
            this.value = isoString;
            this.requestUpdate();
            this._dispatchChange();
        }
    }

    _dispatchChange() {
        this.dispatchEvent(new CustomEvent('change', {
            detail: { value: this.value },
            bubbles: true
        }));

        this.dispatchEvent(new CustomEvent('input', {
            detail: { value: this.value },
            bubbles: true
        }));
    }

    _togglePicker() {
        if (this.disabled) return;
        this._showPicker = !this._showPicker;
        this.requestUpdate();
    }

    _handleNativeDateChange(e) {
        this._inputValue = e.target.value;
        this.value = e.target.value;
        this._showPicker = false;
        this.requestUpdate();
        this._dispatchChange();
    }

    updated(changedProperties) {
        if (changedProperties.has('value')) {
            this._inputValue = this.value;
        }
    }

    render() {
        return html`
            ${this.label ? html`<label class="label">${this.label}</label>` : ''}
            <div class="date-input-wrapper">
                <input
                    type="text"
                    class="date-input ${this.size}"
                    .value=${this._inputValue}
                    .name=${this.name}
                    .placeholder=${this.placeholder}
                    .required=${this.required}
                    .disabled=${this.disabled}
                    .min=${this.min}
                    .max=${this.max}
                    @input=${this._handleInput}
                    @keydown=${this._handleKeyDown}
                    @focus=${() => { this._showPicker = false; this.requestUpdate(); }}
                />
                <button
                    type="button"
                    class="picker-button"
                    @click=${this._togglePicker}
                    ?disabled=${this.disabled}
                    title="Open date picker"
                >
                     <svg
                         xmlns="http://www.w3.org/2000/svg"
                         viewBox="0 0 24 24"
                         fill="currentColor"
                         width="20"
                         height="20"
                         aria-hidden="true"
                     >
                         <path d="M7 10h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zM5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zm0 2v2h14V6H5zm0 4v10h14V10H5z" />
                     </svg>
                </button>

                ${this._showPicker ? html`
                    <div class="picker-dropdown">
                        <div class="shortcuts">
                            <strong>Shortcuts:</strong><br>
                            • 't' + Enter → Today<br>
                            • DDMM + Enter → This year<br>
                            • DDMMYY + Enter → Full date
                        </div>
                        <input
                            type="date"
                            class="native-picker"
                            .value=${this._inputValue}
                            .min=${this.min}
                            .max=${this.max}
                            @change=${this._handleNativeDateChange}
                        />
                    </div>
                ` : ''}
            </div>
        `;
    }
}

customElements.define('custom-date-picker', CustomDatePicker);