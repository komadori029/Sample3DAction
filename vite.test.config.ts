import {defineConfig} from 'vite';
export default defineConfig({build:{ssr:'tests/combat.test.ts',outDir:'.test-dist',emptyOutDir:true,rollupOptions:{output:{entryFileNames:'combat.test.mjs'}}}});
