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
  type Site,
  getCurrent,
} from "../lib";
import { property } from "lit/decorators.js";
import { defaultLoadingString, defaultErrorString } from "../strings";
import { configRenderTemplate } from "../template";
import { renderRingWidgets, ringWidgetsCss } from "./ring-widgets";

export class FairyFrameElement extends LitElement {
  @property({ attribute: "config-url" }) configUrl?: string;
  @property({ attribute: "current-site-url" }) currentSiteUrl?: string;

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
      return logConfigErrors(fetchConfig({ url, init: { signal } }));
    },
  });

  /** the current site if it matches, else the first site in the ring. */
  #currentSite(config: Config): [Site, number] {
    const current = this.currentSiteUrl ? getCurrent(config, this.currentSiteUrl) : undefined;
    if (current) {
      return current;
    }
    if (config.sites[0]) {
      return [config.sites[0], 0];
    }
    return [{ url: "about:blank", scope: "host", embed: true }, 0];
  }

  renderWidgets(config: Config) {
    const r = configRenderTemplate(config);

    const setIndex = (e: MouseEvent, config: Config, index: number) => {
      e.preventDefault();
      this.currentSiteUrl = config.sites[index]?.url;
    };

    const [currentSite, icurr] = this.#currentSite(config);
    const iprev = prevIndex(config, icurr);
    const inext = nextIndex(config, icurr);
    const irand = randomIndex(config, icurr);
    const activeUrl = this.currentSiteUrl ?? currentSite.url;

    return html`
      ${renderRingWidgets({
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
        open: {
          href: activeUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          body: r(config.strings.open, activeUrl ? { url: activeUrl } : {}),
        },
      })}
    `;
  }

  renderFrame(config: Config) {
    const r = configRenderTemplate(config);

    const [currentSite] = this.#currentSite(config);
    const activeUrl = this.currentSiteUrl ?? currentSite.url;

    if (currentSite.embed === false) {
      return html`
        <a part="iframe fallback link" href=${activeUrl} target="_blank" rel="noopener noreferrer">
          <div part="fallback-url">${activeUrl}</div>
          <div part="fallback-text">${r(config.strings.openInNewTab, { url: activeUrl })}</div>
        </a>
      `;
    }

    return html`
      <iframe
        part="iframe"
        sandbox=${"allow-downloads allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts" as any}
        src=${activeUrl}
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
