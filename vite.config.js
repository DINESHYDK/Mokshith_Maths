import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Writes sw.js with the list of built files, so the installed app works offline. */
function offline() {
  let outDir;
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js' && f.name !== '_headers') // Cloudflare keeps _headers for itself
        .map((f) => join(f.parentPath, f.name).slice(outDir.length).replaceAll('\\', '/'))
        .filter((f) => !f.startsWith('/coach') && !f.startsWith('/assets/coach-')) // for one grown-up, so not on every phone
        .sort();
      const hash = createHash('sha256');
      const template = readFileSync(new URL('./src/pwa/sw.template.js', import.meta.url), 'utf8');
      hash.update(template);
      files.forEach((f) => hash.update(f).update(readFileSync(join(outDir, f))));
      const urls = files.map((f) => (f === '/index.html' ? '/' : f));
      writeFileSync(
        join(outDir, 'sw.js'),
        template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(urls))
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), offline()],
  build: { rollupOptions: { input: ['index.html', 'coach.html'] } },
  server: {
    port: 5173,
    host: true,
  },
  test: {
    environment: 'node',
    globals: true,
  },
});
