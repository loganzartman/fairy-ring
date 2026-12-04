import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { code, dedent, docsStyles, storyLink } from "./docs";

const meta: Meta = {
  title: "docs/ring homepage",
  tags: ["!test"],
};
export default meta;

export const Homepage: StoryObj = {
  name: "ring homepage",
  render: () =>
    html`${docsStyles}
      <article>
        <h2>ring homepage</h2>
        <p>
          your ring is embedded on each ring member's site, but you might also want a homepage for
          your ring. <code>&lt;fairy-frame&gt;</code> is for your homepage--it provides an alternate
          way to browse the ring.
        </p>
        <p>
          <code>&lt;fairy-frame&gt;</code> shows navigation widgets just like
          <code>&lt;fairy-ring&gt;</code>. below the navigation, it embeds your ring's sites. the
          navigation buttons, like next and previous, change the embedded content without navigating
          the whole page. this lets users quickly flip through the ring's sites without leaving the
          page.
        </p>
        <p>learn how to ${storyLink("docs-theming--theming", "style your fairy-frame")}</p>

        <h3>embed</h3>
        ${code(
          dedent`
            <script type="module" src="https://cdn.jsdelivr.net/npm/fairy-ring/dist/standalone.js"></script>
            <link rel="stylesheet" href="https://my-ring.example/fairy-ring.css">
            <fairy-frame class="my-ring" config-url="https://my-ring.example/fairy-ring.toml"></fairy-frame>
          `,
          "html",
        )}

        <h3>using a bundler</h3>
        ${code("pnpm install fairy-ring", "sh")}
        ${code(
          dedent`
            import { defineFairyFrame } from "fairy-ring/element";

            defineFairyFrame(); // registers <fairy-frame>
          `,
          "js",
        )}

        <h2>non-embeddable sites</h2>
        <p>
          some sites might prevent iframing using HTTP headers like
          <code>content-security-policy</code> or <code>x-frame-options</code>. fairy-ring will
          still work fine! but if you embed them on your fairy-frame homepage, the browser will show
          an error.
        </p>
        <p>
          you can hide the error by setting <code>embed = false</code> in your config. this doesn't
          show the website, but it shows a nice "open in new tab" screen instead.
        </p>
        ${code(
          dedent`
            [[sites]]
            url = "https://no-frames.example.com"
            scope = "host"
            embed = false
          `,
          "toml",
        )}
        <p>
          the ring member can choose to allow embedding specifically on the ring homepage. if they
          control their HTTP headers, they can modify <code>content-security-policy</code>:
        </p>
        ${code(
          dedent`
            Content-Security-Policy: frame-ancestors https://my-ring-homepage.example/
          `,
          "sh",
        )}
      </article>`,
};
