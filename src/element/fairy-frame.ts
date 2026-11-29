import { Task } from "@lit/task";
import { css, html, LitElement } from "lit";
import {
  logConfigErrors,
  fetchConfig,
  renderTemplate,
  prevIndex,
  nextIndex,
  randomIndex,
  type Config,
  getCurrent,
} from "../lib";
import { property } from "lit/decorators.js";
import { defaultLoadingString, defaultErrorString } from "../strings";
import "./ring-widgets";
import { configRenderTemplate } from "../template";
import { renderRingWidgets, ringWidgetsCss } from "./ring-widgets";

export class FairyFrameElement extends LitElement {
  @property({ attribute: "config-url" }) configUrl?: string;
  @property({ attribute: "current-site-url" }) currentSiteUrl?: string;

  static styles = [
    ringWidgetsCss,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part~="iframe"] {
        border: none;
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
    const setIndex = (e: MouseEvent, config: Config, index: number) => {
      e.preventDefault();
      this.currentSiteUrl = config.sites[index]?.url;
    };

    return html`
      ${this.#config.render({
        pending: () => html`<div part="loading">${renderTemplate(defaultLoadingString, {})}</div>`,
        error: () => html`<div part="error">${renderTemplate(defaultErrorString, {})}</div>`,
        complete: (config) => {
          const r = configRenderTemplate(config);
          const icurr = getCurrent(config, this.currentSiteUrl)?.[1] ?? 0;
          const iprev = prevIndex(config, icurr);
          const inext = nextIndex(config, icurr);
          const irand = randomIndex(config, icurr);
          return renderRingWidgets({
            prev: {
              href: config.sites[iprev]?.url,
              onClick: (e) => setIndex(e, config, iprev),
              body: r(config.strings.previous),
            },
            next: {
              href: config.sites[inext]?.url,
              onClick: (e) => setIndex(e, config, inext),
              body: r(config.strings.next),
            },
            home: {
              href: config.homeUrl,
              body: r(config.homeText),
            },
            random: {
              href: config.sites[irand]?.url,
              onClick: (e) => setIndex(e, config, irand),
              body: r(config.strings.random),
            },
          });
        },
      })}
      <iframe
        part="iframe"
        sandbox=${"allow-downloads allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts" as any}
        src=${this.currentSiteUrl ?? this.#config.value?.sites?.[0]?.url ?? "about:blank"}
      ></iframe>
    `;
  }
}

export function define(tagName = "fairy-frame"): void {
  if (customElements.get(tagName)) return;
  customElements.define(tagName, FairyFrameElement);
}

declare global {
  interface HTMLElementTagNameMap {
    "fairy-frame": FairyFrameElement;
  }
}
