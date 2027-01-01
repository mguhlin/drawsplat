import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/solutions/audiosplat/',
  resolve: { alias: { 'onnxruntime-web/dist': fileURLToPath(new URL('./node_modules/onnxruntime-web/dist', import.meta.url)) } },
  worker: { format: 'es' },
  build: { outDir: 'dist', emptyOutDir: true },
});
