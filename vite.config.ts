import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('react') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            return 'vendor';
          }
          if (id.includes('/src/data/') || id.includes('\\src\\data\\')) {
            return 'game-data';
          }
          if (
            id.includes('/src/engine/') ||
            id.includes('\\src\\engine\\') ||
            id.includes('/src/audio/') ||
            id.includes('\\src\\audio\\') ||
            id.includes('/src/vfx/') ||
            id.includes('\\src\\vfx\\')
          ) {
            return 'game-core';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    globals: true,
    include: ['src/tests/**/*.test.ts'],
  },
});
