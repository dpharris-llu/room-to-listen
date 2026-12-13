function createEngine(book){
 const {scenes,events,start,initial}=book
 const match=(s,x)=>Object.entries(x.when||{}).every(([k,v])=>typeof v==='boolean'?s.values[k]===v:s.values[k]>=v)
 function fresh(){return {id:start,day:1,values:{...initial},path:[],updates:[],history:[],queue:[],talk:null}}
 function apply(s,r){
  const changes={}
  for(const [k,x] of Object.entries(r.change||{})){
   if(typeof s.values[k]!==typeof x)throw Error('Invalid change '+k)
   const v=s.values[k],next=typeof x==='boolean'?x:Math.max(0,Math.min(100,v+x))
   if(next!==v)changes[k]=[v,next]
   s.values[k]=next
  }
  for(const id of r.schedule||[])s.queue.push({id,due:s.day+events[id].delay})
  return changes
 }
 function advance(s,id){
  const n=scenes[id]
  if(!n||n.day<s.day)throw Error('Invalid destination '+id)
  s.id=id
  s.talk=n.talk?{phase:'talk',used:[],minutes:0,stress:0,session:id}:null
  s.queue.sort((a,b)=>a.due-b.due)
  while(s.queue.length&&s.queue[0].due<=n.day){
   const {id,due}=s.queue.shift(),e=events[id],r=e.results.find(b=>match(s,b))
   s.day=due
   const h={day:due,event:id,title:e.title,reply:r.text,changes:apply(s,r)}
   s.updates.push(h);s.history.push(h)
  }
  s.day=n.day
 }
 function view(s){
  const n=scenes[s.id],t=s.talk
  const line=n.lines.find(x=>match(s,x)).text
  if(!t)return {...n,line,choices:n.choices.filter(c=>match(s,c))}
  const mood=t.phase==='stop'?'Asked to stop':t.phase==='bell'?'Time to go':t.stress>=4?'Pulling back':t.stress>=3?'Uneasy':s.values[n.who+'>you']>=53?'Opening up':'Guarded'
  const choices=[]
  if(t.phase==='talk'){
   for(const c of n.choices)if(!t.used.includes(c.id)&&(!c.after||t.used.includes(c.after))&&match(s,c))
    choices.push({...c,group:c.tool,follow:!!c.after&&c.after===t.used.at(-1)})
   if(!t.used.includes('quiet'))choices.push({id:'quiet',tool:'Listen',label:'Wait without filling the silence.'})
  }
  choices.push({id:'finish',tool:'Close',label:t.phase==='talk'?'Thank them and agree to stop here.':'Honor the stop and leave space.'})
  const coach=t.phase==='stop'?'Their decision to stop stands. What support can continue without another question?':t.stress>=3?'What could you reflect before asking for more? Silence is available too.':n.coach
  return {...n,line,mood,choices,coach}
 }
 function choose(s,id){
  const n=view(s),c=n.choices.find(c=>c.id===id)
  if(!c)throw Error('Action unavailable')
  const t=s.talk,who=n.who
  let r,next=c.next
  const entry={day:s.day,who,line:t?.last||n.line,tool:c.tool,label:c.label}
  s.updates=[]
  if(!t)r=c.replies.find(x=>match(s,x))
  else{
   const trust=who+'>you',ready=who+'.readiness'
   entry.session=s.id
   if(id==='finish'){
    r={text:t.phase==='talk'?n.close:'The conversation ends. You put your notes away.',reason:'You can continue the work without another disclosure.'}
    next=n.next
   }else{
    const open=n.mood==='Opening up',pause=id==='quiet',ease=pause||['support','reflect'].includes(c.kind)
    t.used.push(id);t.minutes+=pause?1:2
    t.stress=Math.max(0,t.stress+(ease?-3:c.kind==='push'?4:1))
    const change={...(c.needsTrust&&!open?{}:c.change),[trust]:ease?4:t.stress>=4?-4:2,[ready]:ease?6:t.stress>=4?-5:2}
    if(!ease&&t.stress<=3)change.care=(change.care||0)+1
    r={text:pause?n.pause:open?c.full:c.short,change}
    if(c.kind==='stop'||t.stress>=6){
     t.phase='stop';r={text:n.stop,change:{[trust]:-4,voice:-3}}
     entry.cue='The chair slides back.'
    }else if(t.used.length>=13){t.phase='bell';entry.cue='The bell rings.'}
    else if(t.stress>=4)entry.cue='A glance at the door. The answers are getting shorter.'
    else if(pause)entry.cue='A few quiet seconds pass.'
    t.last=r.text
   }
  }
  Object.assign(entry,{reply:r.text,reason:r.reason||'',changes:apply(s,r)})
  s.history.push(entry);s.path.push([s.id,id])
  if(next)advance(s,next)
  return entry
 }
 function replay(path){
  if(!Array.isArray(path)||path.length>120)throw Error('Bad save')
  const s=fresh()
  for(const [id,key] of path){if(s.id!==id)throw Error('Invalid scene');choose(s,key)}
  return s
 }
 return {view,choose,replay,fresh}
}
if(typeof module!=='undefined')module.exports=createEngine
