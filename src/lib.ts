import * as z from "zod/v4-mini";
import { parse as parseToml } from "smol-toml";
import {
  defaultNextString,
  defaultOpenInNewTabString,
  defaultOpenString,
  defaultPrevString,
  defaultRandomString,
  locStringSchema,
} from "./strings";
import { impossible } from "./impossible";

export { localize, type LocString } from "./strings";
export { renderTemplate } from "./template";

// links render as <a href>. allow only http(s) so a config can't inject javascript: or data:
// URLs into the embedding page.
const linkUrlSchema = z.url({ protocol: /^https?$/ });

export const siteSchema = z
  .object({
    url: linkUrlSchema.check(z.describe("where to link to")),
    scope: z
      .enum(["host", "path"])
      .check(
        z.describe(
          'what part of this link does the site own? "host": all of my.example.com. "path": just sub-paths of my.example.com/path, not my.example.com/other',
        ),
      ),
    embed: z
      ._default(z.boolean(), true)
      .check(
        z.describe(
          "set to false if this site can't be iframed due to frame-ancestors or x-frame-options. this presents a friendly fallback in the <fairy-frame> view.",
        ),
      ),
  })
  .check(z.meta({ id: "Site" }));
export type Site = z.infer<typeof siteSchema>;

export const configSchema = z.object({
  configVersion: z.union([z.literal(1)]).check(z.describe("config schema version")),
  name: z
    .nonoptional(locStringSchema)
    .check(z.describe("name of this webring. include in a string with {{name}}.")),
  homeText: z
    ._default(locStringSchema, { und: "{{name}}" })
    .check(z.describe('text that links to the homepage. defaults to "{{name}}".')),
  homeUrl: z.optional(linkUrlSchema).check(z.describe("a homepage for the webring, if one exists")),
  sites: z.array(siteSchema).check(z.describe("list sites in the webring")),
  strings: z
    .prefault(
      z
        .object({
          next: z
            ._default(locStringSchema, defaultNextString)
            .check(z.describe("link to the next site")),
          previous: z
            ._default(locStringSchema, defaultPrevString)
            .check(z.describe("link to the previous site")),
          random: z
            ._default(locStringSchema, defaultRandomString)
            .check(z.describe("link to a random site")),
          open: z
            ._default(locStringSchema, defaultOpenString)
            .check(z.describe("link to open the current site in a new tab")),
          openInNewTab: z
            ._default(locStringSchema, defaultOpenInNewTabString)
            .check(
              z.describe(
                "button text shown in <fairy-frame> when a site has embed = false. include the url with {{url}}.",
              ),
            ),
        })
        .check(z.meta({ id: "Strings" })),
      {},
    )
    .check(z.describe("overrides for built-in translations")),
});
export type Config = z.infer<typeof configSchema>;

export type GetConfigOptions = {
  url: string;
  init?: RequestInit | undefined;
};

export async function fetchConfig({ url, init }: GetConfigOptions): Promise<Config> {
  const result = await fetch(url, init);
  if (!result.ok) {
    throw new Error(`fetchConfig response error ${result.status}: ${await result.text()}`);
  }
  const raw = await result.text();
  const json = parseToml(raw);
  return configSchema.parse(json);
}

export async function logConfigErrors(
  promise: Promise<Config>,
  log = console.error,
): Promise<Config> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof z.core.$ZodError) {
      log("[fairy-ring] invalid config:", z.prettifyError(error));
    } else {
      log("[fairy-ring] error loading config:", error);
    }
    throw error;
  }
}

/** whether pathname is scopePath or below it, comparing whole path segments */
function isWithinPath(scopePath: string, pathname: string): boolean {
  const prefix = scopePath.replace(/\/+$/, "");
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * how specifically a site claims url: -1 for its whole host, else the length of its path.
 * undefined if the site doesn't claim url.
 */
function matchSpecificity(site: Site, url: URL): number | undefined {
  const siteUrl = new URL(site.url);
  if (siteUrl.host.toLowerCase() !== url.host.toLowerCase()) {
    return undefined;
  }
  switch (site.scope) {
    case "host":
      return -1;
    case "path":
      return isWithinPath(siteUrl.pathname, url.pathname) ? siteUrl.pathname.length : undefined;
    default:
      impossible(site.scope);
  }
}

/** match currentUrl against the configured sites, preferring the most specific match */
export function getCurrent(config: Config, currentUrl: string): [Site, number] | undefined {
  const url = new URL(currentUrl, document.baseURI);
  let best: [Site, number] | undefined;
  let bestSpecificity = -Infinity;
  config.sites.forEach((site, index) => {
    const specificity = matchSpecificity(site, url);
    if (specificity !== undefined && specificity > bestSpecificity) {
      best = [site, index];
      bestSpecificity = specificity;
    }
  });
  return best;
}

function mod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

export function nextIndex(config: Config, index: number): number {
  return mod(index + 1, config.sites.length);
}

export function prevIndex(config: Config, index: number): number {
  return mod(index - 1, config.sites.length);
}

export function randomIndex(config: Config, index: number): number {
  if (config.sites.length <= 1) {
    return 0;
  }

  let site = 0;
  for (let i = 0; i < 10; ++i) {
    site = Math.floor(Math.random() * config.sites.length);
    if (site !== index) {
      break;
    }
  }
  return site;
}

export function getNext(config: Config): Site | undefined {
  const cur = getCurrent(config, document.baseURI);
  if (!cur) {
    return undefined;
  }
  return config.sites[nextIndex(config, cur[1])];
}

export function getPrev(config: Config): Site | undefined {
  const cur = getCurrent(config, document.baseURI);
  if (!cur) {
    return undefined;
  }
  return config.sites[prevIndex(config, cur[1])];
}

export function getRandom(config: Config): Site | undefined {
  const [_, cur = 0] = getCurrent(config, document.baseURI) ?? [];
  return config.sites[randomIndex(config, cur)];
}
