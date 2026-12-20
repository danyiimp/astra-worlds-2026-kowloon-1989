import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

export async function openBrowser(){
  process.env.TMPDIR = resolve('.cache')
  await mkdir(process.env.TMPDIR,{recursive:true})
  const candidates = [process.env.CHROMIUM, '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium']
  return chromium.launch({
    executablePath: candidates.find(p => p && existsSync(p)),
    headless: true,
    args: ['--disable-background-networking','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']
  })
}
