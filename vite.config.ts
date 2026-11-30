import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

/**
 * Hosting resolves `assets/...` and rejects the `./assets/...` form Vite emits
 * for a relative base. Rewrite the built files after Vite finishes them.
 */
function assetUrlsWithoutDotSlash(): Plugin {
  return {
    name: 'asset-urls-without-dot-slash',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') {
          file.code = file.code.replace(/(?<!\.)\.\/assets/g, 'assets');
        } else if (typeof file.source === 'string') {
          file.source = file.source.replace(/(?<!\.)\.\/assets/g, 'assets');
        }
      }
    },
  };
}

export default defineConfig({
  root: '.',
  base: './',
  plugins: [assetUrlsWithoutDotSlash()],
});
