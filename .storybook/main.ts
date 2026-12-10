import type { StorybookConfig } from "@storybook/web-components-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.ts"],
  addons: ["@storybook/addon-docs", "@storybook/addon-vitest"],
  framework: "@storybook/web-components-vite",
  staticDirs: ["./static"],
  features: {
    sidebarOnboardingChecklist: false,
    actions: false,
  },
};

export default config;
