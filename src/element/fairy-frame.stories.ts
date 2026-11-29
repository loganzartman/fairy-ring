import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { stringify } from "smol-toml";
import type * as z from "zod/v4-mini";
import { dedent } from "../docs/docs";
import { define } from "./fairy-frame";
import type { configSchema, Site } from "../lib";
import { expect, waitFor } from "storybook/test";

const CURRENT_PAGE = `${document.location.protocol}//${document.location.host}`;

define();
const EXAMPLE_SITES = [
  { url: CURRENT_PAGE, scope: "host" },
  { url: "https://loga.nz/", scope: "host" },
  { url: "https://example.org", scope: "host" },
] satisfies Site[];

type ConfigInput = z.input<typeof configSchema>;

type Args = { config: ConfigInput };

function configUrl(config: ConfigInput): string {
  return `data:application/toml,${encodeURIComponent(stringify(config))}`;
}

const meta: Meta<Args> = {
  title: "api/fairy-frame",
  component: "fairy-frame",
  render: ({ config }) => html`
    <style>
      .frame {
        display: flex;
        flex-direction: column;
        height: 100vh;

        &::part(widgets) {
          padding: 0.75em 1em;
        }
        &::part(iframe) {
          flex: 1;
          min-height: 0;
          width: 100%;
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
  // Wait for the config to load so screenshots capture the final state, not "loading".
  play: async ({ canvasElement }) => {
    const el = canvasElement.querySelector("fairy-frame");
    await waitFor(() => {
      expect(el?.shadowRoot?.querySelector('[part~="prev"], [part~="error"]')).toBeTruthy();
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
