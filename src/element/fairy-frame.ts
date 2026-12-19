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
import { property, state } from "lit/decorators.js";
import { defaultLoadingString, defaultErrorString } from "../strings";
import { configRenderTemplate } from "../template";
import { renderRingWidgets, ringWidgetsCss } from "./ring-widgets";

export class FairyFrameElement extends LitElement {
  @property({ attribute: "config-url" }) configUrl?: string;
  @property({ attribute: "from-url" }) fromUrl?: string;
  @state() index: number = 0;

  static styles = [
    ringWidgetsCss,
    css`
      :host {
        display: flex;
        flex-direction: column;
      }
      :host([hidden]) {
        display: none;
      }
      [part~="widgets"] {
        grid-template-areas: "prev home random next open";
      }
      [part~="iframe"] {
        border: none;
        flex: 1;
        min-height: 0;
        width: 100%;
      }
      [part~="fallback"] {
        box-sizing: border-box;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }
    `,
  ];

  #config = new Task(this, {
    args: () => [this.configUrl],
    task: async ([url], { signal }) => {
      if (!url) {
        throw new Error("missing config-url");
      }
      const result = await logConfigErrors(fetchConfig({ url, init: { signal } }));
      this.#handleConfigLoad(result);
      return result;
    },
  });

  /** pick the starting site. the task re-runs only when config-url changes. */
  #handleConfigLoad(config: Config) {
    const fromUrl = this.fromUrl ?? new URLSearchParams(location.search).get("from-url");
    const fromSite = fromUrl ? getCurrent(config, fromUrl) : undefined;
    if (fromSite) {
      // load the referring site first
      this.index = fromSite[1];
    } else {
      // no referring site; randomize
      this.index = Math.floor(Math.random() * config.sites.length);
    }
  }

  renderWidgets(config: Config) {
    const r = configRenderTemplate(config);

    const handleNavigate = (e: MouseEvent, index: number) => {
      e.preventDefault();
      this.index = index;
    };

    const currentSite = config.sites[this.index] ?? { url: "about:blank", embed: true };
    const iprev = prevIndex(config, this.index);
    const inext = nextIndex(config, this.index);
    const irand = randomIndex(config, this.index);

    return html`
      ${renderRingWidgets({
        prev: {
          href: config.sites[iprev]?.url,
          onClick: (e) => handleNavigate(e, iprev),
          body: r(config.strings.previous),
        },
        next: {
          href: config.sites[inext]?.url,
          onClick: (e) => handleNavigate(e, inext),
          body: r(config.strings.next),
        },
        home: {
          href: config.homeUrl,
          body: r(config.homeText),
        },
        random: {
          href: config.sites[irand]?.url,
          onClick: (e) => handleNavigate(e, irand),
          body: r(config.strings.random),
        },
        open: {
          href: currentSite.url,
          target: "_blank",
          rel: "noopener noreferrer",
          body: r(config.strings.open, { url: currentSite.url }),
        },
      })}
    `;
  }

  renderFrame(config: Config) {
    const r = configRenderTemplate(config);

    const currentSite = config.sites[this.index] ?? { url: "about:blank", embed: true };

    if (currentSite.embed === false) {
      return html`
        <a
          part="iframe fallback link"
          href=${currentSite.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div part="fallback-url">${currentSite.url}</div>
          <div part="fallback-text">
            ${r(config.strings.openInNewTab, { url: currentSite.url })}
          </div>
        </a>
      `;
    }

    return html`
      <iframe
        part="iframe"
        sandbox=${"allow-downloads allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts" as any}
        src=${currentSite.url}
      ></iframe>
    `;
  }

  render() {
    return html`
      ${this.#config.render({
        pending: () =>
          html`<div part="widgets loading">${renderTemplate(defaultLoadingString, {})}</div>`,
        error: () =>
          html`<div part="widgets error">${renderTemplate(defaultErrorString, {})}</div>`,
        complete: (config) => this.renderWidgets(config),
      })}
      ${this.#config.render({
        pending: () =>
          html`<div part="iframe loading">${renderTemplate(defaultLoadingString, {})}</div>`,
        error: () => html`<div part="iframe error">${renderTemplate(defaultErrorString, {})}</div>`,
        complete: (config) => this.renderFrame(config),
      })}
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
