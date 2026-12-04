import { css, html, nothing, type CSSResult, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";

export type LinkWidgetProps = {
  rel?: string;
  target?: string;
  body?: TemplateResult | string;
  href?: string;
  onClick?: (e: MouseEvent) => void;
};

export const ringWidgetsCss: CSSResult = css`
  [part~="widgets"] {
    display: grid;
    grid-template-areas: "prev home random next";
    justify-content: start;
    align-items: center;
    gap: 1em;
  }

  [part~="prev"] {
    grid-area: prev;
  }
  [part~="home"] {
    grid-area: home;
  }
  [part~="random"] {
    grid-area: random;
  }
  [part~="next"] {
    grid-area: next;
  }
  [part~="open"] {
    grid-area: open;
  }
  [part~="loading"],
  [part~="error"] {
    display: none;
  }

  /* match the surrounding text instead of the browser's default link blue/purple */
  a {
    color: inherit;
  }
`;

export function renderRingWidgets(props: {
  next?: LinkWidgetProps;
  prev?: LinkWidgetProps;
  home?: LinkWidgetProps;
  random?: LinkWidgetProps;
  open?: LinkWidgetProps;
}): TemplateResult {
  return html`
    <div part="widgets">
      ${renderLinkWidget("prev", { rel: "prev", ...props.prev })}
      ${renderLinkWidget("next", { rel: "next", ...props.next })}
      ${renderLinkWidget("home", { ...props.home })}
      ${renderLinkWidget("random", { ...props.random })}
      ${props.open ? renderLinkWidget("open", props.open) : nothing}
    </div>
  `;
}

function renderLinkWidget(part: string, props: LinkWidgetProps): TemplateResult {
  return props.href
    ? html`<a
        part="${part} link widget"
        rel=${ifDefined(props.rel)}
        target=${ifDefined(props.target)}
        href=${props.href}
        @click=${props.onClick}
        >${ifDefined(props.body)}</a
      >`
    : html`<div part="${part} widget" @click=${props.onClick}>${ifDefined(props.body)}</div>`;
}
