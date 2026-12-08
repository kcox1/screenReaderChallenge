import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      // Guards against clashes with HTML element names; single-word names
      // like Announcer and Expandable don't clash.
      'vue/multi-word-component-names': 'off',
    },
  },
  {
    // Build tooling runs in Node
    files: ['vite.config.js', 'eslint.config.mjs', 'playwright.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
]
