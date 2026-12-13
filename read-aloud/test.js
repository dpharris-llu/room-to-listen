const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const book=require('./build'),make=require('./engine/core'),g=make(book)
const reached=new Set(),picked=new Set(),fired=new Set()
function run(route){
 const s=g.fresh()
 const steps=typeof route==='string'?[route[0],'frame','start','reflect1',...(route[2]==='a'?['share']:[]),'finish',...route.slice(3,5),...(route.length>=5?['finish','a','b']:[]),...route.slice(5)]:route
 for(const key of steps){
  const n=g.view(s);reached.add(s.id)
  const choice=n.choices.find(c=>c.id===key)
  assert(choice,s.id+' '+key)
  picked.add(s.id+key)
  const record=g.choose(s,key)
  assert(record.reply&&record.reason)
  for(const u of s.updates)fired.add(u.event)
 }
 return s
}
function through(route='a',defer=false,withdraw=false){
 const s=run('aaaaaa')
 while(!g.view(s).end){
 const id=({check:'b',lunch:s.peerSession.used.includes('role')?'finish':s.peerSession.used.includes('plan')?'role':'plan',invite:route==='a'?'a':'b',route,prep:defer?'c':'a',response:withdraw?'b':'a'})[s.id]||'a'
 g.choose(s,id)
 }
 return s
}
const joint=through()
assert.equal(joint.id,'end');assert(joint.values.handled&&joint.values.meeting)
assert.equal(joint.values['nia>reyes'],64)
assert.deepEqual(g.replay(joint.path),joint)
const privateCase=run('abbabb')
assert.equal(privateCase.values.permission,false)
assert(!g.view(run('abba')).choices.some(c=>c.id==='a'))
const early=run('aaaac')
assert.deepEqual(early.updates.map(u=>u.event),['privacy']);assert.equal(early.updates[0].day,5)
g.choose(early,'a')
assert.deepEqual(early.updates.map(u=>u.event),['slides'])
assert.throws(()=>g.replay([['hall','z']]))
assert.throws(()=>g.choose(joint,'a'))
assert.throws(()=>make({...book,start:'unknown'}))
let seed=137
for(let i=0;i<1200;i++){
 const s=g.fresh(),route=[]
 while(!g.view(s).end){
  assert(route.length<110)
  const n=g.view(s)
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const c=n.choices[Math.floor(seed/4294967296*n.choices.length)]
  if(c.next==='ground')assert(s.values.consent&&s.values.ready)
  route.push(c.id);g.choose(s,c.id)
 }
 reached.add(s.id)
 assert.deepEqual(run(route),s);assert.equal(new Set(s.history.filter(r=>r.tool).map(r=>r.day)).size,15)
 assert.equal(s.queue.length,0)
 for(const v of Object.values(s.values))if(typeof v==='number')assert(v>=0&&v<=100)
}
assert.equal(reached.size,Object.keys(book.scenes).length)
for(const [k,n] of Object.entries(book.scenes))for(const c of n.choices)assert(picked.has(k+c.id),k+c.id)
assert.equal(fired.size,Object.keys(book.events).length)
console.log(reached.size,'scenes',picked.size,'choices',fired.size,'events')
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
let saved
function boot(blocked=false){
 let click
 const nodes={}
 const ctx=vm.createContext({document:{querySelector:q=>nodes[q]??={focus(){},showModal(){},close(){}},addEventListener:(k,f)=>click=f},window:{scrollTo(){}},localStorage:{getItem(){if(blocked)throw Error();return saved},setItem(k,v){if(blocked)throw Error();saved=v}}})
 vm.runInContext(code,ctx)
 return {nodes,click:a=>click({target:{closest:()=>({dataset:{a}})}})}
}
const ui=boot()
for(const [,id] of joint.path){
 ui.click('pick-'+id)
 assert.equal(boot().nodes['#stage'].innerHTML,ui.nodes['#stage'].innerHTML)
 if(saved&&JSON.parse(saved).answer)ui.click('go')
}
assert(boot().nodes['#stage'].innerHTML.includes('A conversation followed'))
for(const key of ['case','people','log','scores','guide','restart']){ui.click(key);assert(ui.nodes['#body'].innerHTML);ui.click('close')}
ui.click('reset');assert(boot().nodes['#stage'].innerHTML.includes('By the lockers'))
boot(true).click('pick-a')
console.log('Offline bundle navigation, journal, persistence and disabled storage passed')
const independent=through('b')
assert(independent.values.adopted&&!independent.values.meeting&&!independent.values.consent)
const deferred=through('b',true)
assert(!deferred.values.circle&&deferred.values.handled)
assert(!deferred.history.some(r=>r.event==='circleCheck'))
assert(independent.history.find(r=>r.event==='circleCheck').day===15)
assert.equal(independent.values['nia>you'],deferred.values['nia>you']+4)
console.log('Voluntary circle independent of joint meeting. Deferral preserves individual repair.')
// These use stable authored prompt IDs, independent of display order.
const offered=(s,k)=>g.view(s).choices.some(c=>c.id===k)
const heard=run(['a','frame','start'])
assert(offered(heard,'see')&&!offered(heard,'eli'))
const silence=run(['a','quiet'])
assert(silence.values.heard&&!offered(silence,'quiet'))
const waiting=run(['b','quiet'])
assert(!waiting.values.heard)
const named=run(['a','frame','start','reflect1','moment','words'])
assert(offered(named,'eli'))
assert.equal(g.view(named).mood,'Opening up')
const declines=run(['b','frame','start','share','later','lunch'])
assert(!declines.values.permission&&!offered(declines,'share'))
assert.equal(declines.talk.session,2)
assert.equal(declines.values.heard,true)
const quit=run(['a','push','insist'])
for(const s of [quit,g.replay(quit.path)]){
 assert.deepEqual(g.view(s).choices.map(x=>x.id),['respect'])
 assert.throws(()=>g.choose(s,'later'));assert.throws(()=>g.choose(s,'quiet'))
 g.choose(s,'respect');assert.equal(s.id,'return');assert(s.values.stopped&&!s.values.permission)
}
const rapid=run(['a','start','see','work','moment','words','hurt'])
assert(rapid.values.stopped)
assert(!rapid.talk.topics.includes('expect'))
const relieved=run(['a','start','see','work','moment','quiet'])
assert(!relieved.values.stopped&&relieved.talk.stress<3)
const allowed=run(['a','frame','start','reflect1','share','later','lunch','finish','a'])
assert(offered(allowed,'a'))
assert.deepEqual(g.replay(allowed.path),allowed)
for(const m of book.hallway.moves)assert(picked.has('hall'+m.id),m.id)
console.log('All 39 prompts reached. Silence, pacing, lunch continuity, consent and withdrawal passed.')
saved=null
const withdrawal=boot()
withdrawal.click('pick-a')
withdrawal.click('tab-Explore')
assert(withdrawal.nodes['#stage'].innerHTML.includes('pick-push'))
withdrawal.click('pick-push');withdrawal.click('pick-insist')
const resumed=boot()
assert(resumed.nodes['#stage'].innerHTML.includes('pick-respect'))
assert(!resumed.nodes['#stage'].innerHTML.includes('pick-quiet'))
resumed.click('pick-respect');resumed.click('go')
assert(resumed.nodes['#stage'].innerHTML.includes('A place at the bench'))
console.log('Bundled toolkit and withdrawal across reload passed.')
const office=['a','frame','start','reflect1','share','finish','a','a']
const officePath=[...office,'screen','angle','referral','quiet','sample','test','finish']
const revised=run([...officePath,'a','b'])
assert(revised.values.corrected&&revised.values.sample&&revised.id==='plan')
assert.deepEqual(revised.updates.map(e=>e.event),['recordCheck'])
assert.deepEqual(g.replay(revised.path),revised)
g.choose(revised,'trial')
assert(revised.queue.some(x=>x.id==='feedback'))
g.choose(revised,'b')
assert.equal(revised.updates[0].event,'feedback')
const stop=run([...office,'blunt','press'])
assert(stop.values.staffStop)
assert.deepEqual(g.view(g.replay(stop.path)).choices.map(c=>c.id),['respect'])
assert.throws(()=>g.choose(stop,'screen'))
g.choose(stop,'respect')
assert.equal(stop.id,'bench')
const recovery=run([...office,'blunt','repair'])
assert(recovery.staff.stress<3&&!recovery.values.staffStop)
assert(!offered(recovery,'repair'))
saved=null
const officeUI=boot()
for(const k of office){
 officeUI.click('pick-'+k)
 if(JSON.parse(saved).answer)officeUI.click('go')
}
assert(officeUI.nodes['#stage'].innerHTML.includes('Slide concern only'))
officeUI.click('tab-Explore')
officeUI.click('pick-screen')
assert(officeUI.nodes['#stage'].innerHTML.includes('pick-angle'))
assert.equal(boot().nodes['#stage'].innerHTML,officeUI.nodes['#stage'].innerHTML)
const without=run(['a','finish','a','b','screen','angle','referral','finish','a','b'])
assert(!without.values.breach&&!without.values.permission&&without.values.corrected)
console.log('Teacher consent, correction, feedback, pacing, recovery and reload passed')
const paused=through('a',false,true),coached=through('c')
assert(paused.values.withdraw&&paused.values.meeting)
assert(!coached.values.meeting&&!coached.values.draft)
assert(independent.values.draft&&joint.values.kept)
for(const s of [paused,coached,independent,deferred]){
 saved=null
 const ui=boot()
 for(const [,id] of s.path){
  ui.click('pick-'+id)
  if(JSON.parse(saved).answer)ui.click('go')
 }
 const page=ui.nodes['#stage'].innerHTML
 assert(page.includes('15 school days')&&page.includes('Practice scores'))
 assert(!page.includes('undefined'))
 assert.equal(page,boot().nodes['#stage'].innerHTML)
}
const eliPrefix=joint.path.slice(0,joint.path.findIndex(([id])=>id==='lunch')).map(x=>x[1])
const ended=run([...eliPrefix,'shame','press'])
assert(ended.values.eliStopped)
assert.deepEqual(g.view(ended).choices.map(c=>c.id),['respect'])
assert.throws(()=>g.choose(ended,'own'))
const unkept=run([...eliPrefix,'plan','finish','a','b','b','a','a','a','a'])
assert(unkept.values.peerPlan&&!unkept.values.kept&&unkept.history.some(r=>r.event==='nickname'))
console.log('Multi-route debrief, Eli withdrawal and promised vs. observed behavior passed')
