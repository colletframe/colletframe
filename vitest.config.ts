import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const src = (pkg: string) => fileURLToPath(new URL(`./packages/${pkg}/src/index.ts`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@colletframe/core': src('core'),
      '@colletframe/skills': src('skills'),
      '@colletframe/driver-claude-code': src('driver-claude-code'),
      '@colletframe/driver-cursor': src('driver-cursor'),
      '@colletframe/driver-copilot': src('driver-copilot'),
      '@colletframe/workflow-feature': src('workflow-feature'),
      '@colletframe/workflow-reverse': src('workflow-reverse'),
      '@colletframe/workflow-video': src('workflow-video'),
    },
  },
  test: {
    include: ['packages/*/test/**/*.test.ts'],
    testTimeout: 30000,
  },
});
