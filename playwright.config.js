import {defineConfig} from '@playwright/test'
const local='http://127.0.0.1:4195/sanjie-huijuan/'
export default defineConfig({
  testDir:'tests',
  testMatch:'**/*.spec.js',
  workers:2,
  timeout:45000,
  use:{
    baseURL:process.env.PLAY_URL||local,
    channel:process.env.CHROME_CHANNEL||'chrome',
    viewport:{width:1280,height:720},screenshot:'only-on-failure'
  },
  webServer:process.env.PLAY_URL?undefined:{command:'node tools/serve.mjs',env:{PORT:'4195'},url:local}
})
