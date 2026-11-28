import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://originex.cn',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    assets: '_astro'
  }
});
