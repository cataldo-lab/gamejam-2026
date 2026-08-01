import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'happy-dom',
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/js/modules/**/*.js'],
      exclude: ['src/js/modules/sprite.js', 'src/js/modules/ui.js'],
    },
  },
});
