import type { StorybookConfig } from "@storybook/web-components-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.ts"],
  addons: ["@storybook/addon-docs", "@storybook/addon-vitest"],
  framework: "@storybook/web-components-vite",
  // sample ring member pages for stories to link and embed, e.g. /sample/donut.html. the test
  // server only serves exact file paths, so link the .html file, not its directory.
  staticDirs: ["./static"],
  features: {
    sidebarOnboardingChecklist: false,
    actions: false,
  },
};

export default config;
