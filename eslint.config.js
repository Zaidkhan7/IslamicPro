// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Edge Functions run in Deno, whose imports ESLint cannot resolve.
    ignores: ['dist/*', 'supabase/functions/*/index.ts'],
  },
]);
