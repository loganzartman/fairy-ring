import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { stringify } from "smol-toml";
import type * as z from "zod/v4-mini";
import { dedent } from "../docs/docs";
import { define } from "./fairy-frame";
import type { configSchema } from "../lib";
import { expect, waitFor } from "storybook/test";

const CURRENT_PAGE = `${document.location.protocol}//${document.location.host}`;

define();

type ConfigInput = z.input<typeof configSchema>;

const EXAMPLE_SITES = [
  { url: `${CURRENT_PAGE}/sample/donut.html`, scope: "path" },
  { url: "https://loga.nz/", scope: "host" },
  { url: `${CURRENT_PAGE}/sample/pineapple-ring.html`, scope: "path" },
] satisfies ConfigInput["sites"];

type Args = { config: ConfigInput };

function configUrl(config: ConfigInput): string {
  return `data:application/toml,${encodeURIComponent(stringify(config))}`;
}

const meta: Meta<Args> = {
  title: "examples/fairy-frame",
  component: "fairy-frame",
  render: ({ config }) => html`
    <style>
      .frame {
        height: 100vh;

        &::part(widgets) {
          padding: 0.75em 1em;
          grid-template-columns: auto auto auto auto 1fr;
        }
        &::part(open) {
          justify-self: end;
        }
        &::part(fallback-url) {
          font-size: 2.5em;
        }
        &::part(fallback-text) {
          font-size: 1.75em;
          padding: 0.35em 0.75em;
          border-radius: 0.25em;
          text-decoration: underline;
          text-decoration-style: dotted;
        }
      }
    </style>
    <fairy-frame class="frame" config-url=${configUrl(config)}></fairy-frame>
  `,
  parameters: {
    layout: "fullscreen",
    docs: {
      source: {
        // stories inline the config as a data: URL. in the Code tab, show it as a TOML file
        // in a comment and point config-url at a realistic URL instead.
        transform: (code: string, { args }: { args: Args }) =>
          `<!-- fairy-ring.toml\n${stringify(args.config).trim()}\n-->\n` +
          dedent(code).replace(
            /config-url="data:[^"]*"/g,
            'config-url="https://your-site.example/fairy-ring.toml"',
          ),
      },
    },
  },
  // Wait for the config and the embedded sample page to load so screenshots capture the final
  // state, not "loading" or a blank frame.
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("fairy-frame");
    await waitFor(() => {
      expect(el?.shadowRoot?.querySelector('[part~="prev"], [part~="error"]')).toBeTruthy();
    });
    const iframe = el?.shadowRoot?.querySelector("iframe");
    await waitFor(() => {
      expect(iframe?.contentDocument?.querySelector("main")).toBeTruthy();
    });
  },
};
export default meta;

export const Default: StoryObj<Args> = {
  args: {
    config: {
      configVersion: 1,
      name: { en: "fairy ring" },
      sites: EXAMPLE_SITES,
    },
  },
};

export const NoEmbed: StoryObj<Args> = {
  args: {
    config: {
      configVersion: 1,
      name: { en: "fairy ring" },
      // sites with frame-ancestors or x-frame-options preventing iframing can be set to embed=false
      // to show a friendly fallback in the <fairy-frame> view.
      sites: [{ url: "https://example.net/", scope: "host", embed: false }, ...EXAMPLE_SITES],
    },
  },
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("fairy-frame");
    await waitFor(() => {
      expect(el?.shadowRoot?.querySelector('[part~="fallback"]')).toBeTruthy();
      expect(el?.shadowRoot?.querySelector('[part~="fallback-text"]')).toBeTruthy();
      expect(el?.shadowRoot?.querySelector('[part~="open"]')).toBeTruthy();
    });
  },
};
