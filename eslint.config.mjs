import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

export default defineConfigWithVueTs(
  { ignores: ['dist/', '.ssr/', 'test-results/', 'playwright-report/'] },
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
)
