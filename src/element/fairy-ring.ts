import { Task } from "@lit/task";
import { css, html, LitElement } from "lit";
import { logConfigErrors, fetchConfig, renderTemplate, getPrev, getNext, getRandom } from "../lib";
import { property } from "lit/decorators.js";
import "./ring-widgets";
import { renderRingWidgets, ringWidgetsCss } from "./ring-widgets";
import { defaultErrorString, defaultLoadingString } from "../strings";
import { configRenderTemplate } from "../template";

export class FairyRingElement extends LitElement {
  @property({ attribute: "config-url" }) configUrl?: string;

  static styles = [
    ringWidgetsCss,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
    `,
  ];

  #config = new Task(this, {
    args: () => [this.configUrl],
    task: async ([url], { signal }) => {
      if (!url) {
        throw new Error("missing config-url");
      }
      return logConfigErrors(fetchConfig({ url, init: { signal } }));
    },
  });

  render() {
    return html`
      ${this.#config.render({
        pending: () => html`<div part="loading">${renderTemplate(defaultLoadingString)}</div>`,
        error: () => html`<div part="error">${renderTemplate(defaultErrorString)}</div>`,
        complete: (config) => {
          const r = configRenderTemplate(config);
          return renderRingWidgets({
            prev: {
              href: getPrev(config)?.url,
              body: r(config.strings.previous),
            },
            next: {
              href: getNext(config)?.url,
              body: r(config.strings.next),
            },
            home: {
              href: config.homeUrl,
              body: r(config.homeText),
            },
            random: {
              href: getRandom(config)?.url,
              body: r(config.strings.random),
            },
          });
        },
      })}
    `;
  }
}

export function define(tagName = "fairy-ring"): void {
  if (customElements.get(tagName)) return;
  customElements.define(tagName, FairyRingElement);
}

declare global {
  interface HTMLElementTagNameMap {
    "fairy-ring": FairyRingElement;
  }
}
