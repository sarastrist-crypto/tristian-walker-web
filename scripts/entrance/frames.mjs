import { chromium } from 'playwright'; import fs from 'fs'
const S=process.argv[2] || '.'
const marks={tw:fs.readFileSync('public/brand/favicon.svg','utf8'),kit:fs.readFileSync('public/play/mark.svg','utf8')}
const b=await chromium.launch()
for (const [k,svg] of Object.entries(marks)) for (const [w,h] of [[1280,720],[720,1280]]) {
  const p=await b.newPage({viewport:{width:w,height:h}})
  const sz=Math.round(Math.min(w,h)*0.42)
  await p.setContent(`<body style="margin:0;background:#F7F0E4;display:grid;place-items:center;height:100vh"><div style="width:${sz}px;height:${sz}px;filter:drop-shadow(0 18px 30px rgba(43,33,26,.18))">${svg.replace('<svg','<svg width="100%" height="100%"')}</div></body>`)
  await p.screenshot({path:`${S}/${k}-${w}x${h}.png`}); await p.close()
}
await b.close()
