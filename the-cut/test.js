const book=require('./build'),g=require('./engine')(book),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const src=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
let saved
function boot(block=false){
 const nodes={};let click
 vm.runInNewContext(src,{window:{scrollTo(){}},document:{querySelector:k=>nodes[k]??={showModal(){},close(){},focus(){}},addEventListener:(k,f)=>click=f},localStorage:{getItem(k){assert.equal(k,'rtl.the-cut.1.0');return saved},setItem(k,v){if(block)throw Error();saved=v}}})
 return {hit:a=>click({target:{closest:()=>({dataset:{a}})}}),page:()=>nodes['#stage'].innerHTML}
}
let seed=187,discovered=new Set(),seen=new Set(),fired=new Set(),ends=new Set()
function select(options){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return options[Math.floor(seed/4294967296*options.length)]}
for(let i=0;i<1800;i++){
 const s=g.fresh();saved=null
 const ui=i<12?boot():null
 while(!g.view(s).end){
  assert(s.path.length<100)
  const n=g.view(s);seen.add(s.id)
  if(s.id==='door'||s.id==='ask')assert(s.values.ready&&s.values.asked)
  if(s.id==='eliTalk'&&!s.values.allow)assert(!n.choices.some(c=>c.id==='sound'))
  if(s.talk?.phase==='stop')assert.deepEqual(n.choices.map(c=>c.id),['finish'])
  const c=select(n.choices);discovered.add(s.id+'.'+c.id)
  if(ui){
   if(c.kind)ui.hit('tab-'+c.group)
   assert(ui.page().includes('data-a="pick-'+c.id+'"'),s.id+c.id)
   ui.hit('pick-'+c.id)
   if(JSON.parse(saved).answer)ui.hit('go')
   assert(!ui.page().includes('undefined'))
  }
  const r=g.choose(s,c.id);assert(r.reply)
  for(const u of s.updates)fired.add(u.event)
 }
 seen.add(s.id)
 ends.add(s.values.halt?'pause':s.values.joint?'joint':s.values.note?'letter':'separate')
 assert.deepEqual(g.replay(s.path),s)
 assert.equal(new Set(s.history.filter(x=>x.tool).map(x=>x.day)).size,15)
 assert.equal(s.queue.length,0)
 if(ui){assert(ui.page().includes('Case 02'));assert.equal(ui.page(),boot().page())}
}
for(const [key,n] of Object.entries(book.scenes)){
 assert(seen.has(key))
 for(const c of n.choices)assert(discovered.has(key+'.'+c.id),key+c.id)
}
assert.equal(ends.size,4);assert.equal(fired.size,Object.keys(book.events).length)
console.log(seen.size,'scenes',discovered.size,'actions',fired.size,'events',...ends)
saved=null;const ui=boot()
ui.hit('pick-a');ui.hit('go');ui.hit('pick-press');ui.hit('pick-again')
assert(boot().page().includes('has ended the conversation'))
for(const k of ['case','people','log','guide','scores','restart']){ui.hit(k);ui.hit('close')}
ui.hit('reset');assert(ui.page().includes('The Cut'));boot(true).hit('pick-a')
