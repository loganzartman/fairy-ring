import { expect, test } from "vitest";
import { configSchema, getCurrent, type Site } from "./lib";

function currentIndex(sites: Site[], url: string): number | undefined {
  const config = configSchema.parse({ configVersion: 1, name: { en: "test" }, sites });
  return getCurrent(config, url)?.[1];
}

function currentUrl(sites: Site[], url: string): string | undefined {
  const index = currentIndex(sites, url);
  return index === undefined ? undefined : sites[index]!.url;
}

function currentSite(sites: Site[], url: string): Site | undefined {
  const index = currentIndex(sites, url);
  return index === undefined ? undefined : sites[index];
}

test("host scope matches any path on the host", () => {
  const sites: Site[] = [{ url: "https://alice.example.com/", scope: "host", embed: true }];
  expect(currentUrl(sites, "https://alice.example.com/")).toBe("https://alice.example.com/");
  expect(currentUrl(sites, "https://ALICE.example.com/a/b")).toBe("https://alice.example.com/");
  expect(currentUrl(sites, "https://bob.example.com/")).toBeUndefined();
});

test("path scope matches the path and its sub-paths", () => {
  const sites: Site[] = [{ url: "https://example.org/~bob/", scope: "path", embed: true }];
  const bob = "https://example.org/~bob/";
  expect(currentUrl(sites, "https://example.org/~bob/")).toBe(bob);
  expect(currentUrl(sites, "https://example.org/~bob")).toBe(bob);
  expect(currentUrl(sites, "https://example.org/~bob/publications")).toBe(bob);
  expect(currentUrl(sites, "https://example.org/~bob/blog/post.html?x=1#y")).toBe(bob);
});

test("path scope does not match siblings, parents, or other hosts", () => {
  const sites: Site[] = [{ url: "https://example.org/~bob/", scope: "path", embed: true }];
  expect(currentUrl(sites, "https://example.org/~bobby/")).toBeUndefined();
  expect(currentUrl(sites, "https://example.org/")).toBeUndefined();
  expect(currentUrl(sites, "https://example.org/~alice/")).toBeUndefined();
  expect(currentUrl(sites, "https://other.example/~bob/")).toBeUndefined();
});

test("path scope without a trailing slash matches whole segments only", () => {
  const sites: Site[] = [
    { url: "https://example.org/sample/donut.html", scope: "path", embed: true },
  ];
  const donut = "https://example.org/sample/donut.html";
  expect(currentUrl(sites, "https://example.org/sample/donut.html")).toBe(donut);
  expect(currentUrl(sites, "https://example.org/sample/donut.htmlx")).toBeUndefined();
});

test("the most specific overlapping site wins, regardless of order", () => {
  const host: Site = { url: "https://example.org/", scope: "host", embed: true };
  const root: Site = { url: "https://example.org/", scope: "path", embed: true };
  const bob: Site = { url: "https://example.org/~bob/", scope: "path", embed: true };
  for (const sites of [
    [host, root, bob],
    [bob, root, host],
  ]) {
    expect(currentSite(sites, "https://example.org/~bob/x")).toBe(bob);
    expect(currentSite(sites, "https://example.org/other")).toBe(root);
  }
  expect(currentSite([host, bob], "https://example.org/other")).toBe(host);
});
