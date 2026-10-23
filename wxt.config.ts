import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: [
    '@wxt-dev/module-react',
    '@wxt-dev/auto-icons',
  ],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    permissions: ["storage"],
    name: '망호 노트',
    description: '쾌적한 망호 탑승 도우미',
  },
  outDirTemplate: "MANGHO-NOTE{{modeSuffix}}",
  // npx wxt zip
  zip: {
    name: "MANGHO-NOTE",
    artifactTemplate: "{{name}}.zip",
  },
});
