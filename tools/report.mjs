const [status, summary, next_steps = ''] = process.argv.slice(2)
if (!['initializing', 'running', 'verifying', 'done', 'failed'].includes(status) || !summary) throw Error('Provide status, summary and next steps')
const slug = 'kowloon-1989'
const body = { slug, title: 'Kowloon Walled City · 1989 — 九龍城寨', status, summary, next_steps }
const base = 'http://127.0.0.1:8780/api/'
const result = await fetch(base + 'report', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body), redirect:'error', signal: AbortSignal.timeout(6000) })
console.log(result.status,(await result.text()).slice(0,500))
if (!result.ok) process.exit(1)
const state = await (await fetch(base+'state', {redirect:'error'})).json()
const world = state.worlds.find(w=>w.slug===slug)
if(!world || world.status!==status || world.summary!==summary) throw Error('Local report not confirmed')
console.log(world.url,world.status,world.available,world.screenshots,world.demo_video)
