import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/cyrillic-400.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import '@fontsource/jetbrains-mono/cyrillic-700.css'
import './styles/index.css'
const root = document.getElementById('app')!
;(root.querySelector('main') ? createSSRApp(App) : createApp(App)).mount(root)
