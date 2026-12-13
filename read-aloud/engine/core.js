// A path is a sequence of [scene id, choice id]. Replaying it also rebuilds pending events.
function createEngine(book){
 const dialog=(typeof conversation==='function'?conversation:require('./conversation'))(book)
 const {cast,initial,scenes,events,rubric,start}=book
 const requireThat=(v,m)=>{if(!v)throw Error(m)}
 const keys=Object.keys(initial)
 function checkRule(rule){
  for(const [k,v] of Object.entries(rule.when||{}))
   requireThat(keys.includes(k)&&typeof v===typeof initial[k],'Unknown condition or wrong type: '+k)
  for(const [k,d] of Object.entries(rule.change||{}))
   requireThat(keys.includes(k)&&typeof d===typeof initial[k],'Bad effect: '+k)
  for(const id of rule.schedule||[])requireThat(Object.hasOwn(events,id),'Unknown event '+id)
 }
 function checkBranches(list){
  requireThat(list?.length&&!list.at(-1).when,'Need a fallback')
  list.forEach(checkRule)
 }
 requireThat(Object.hasOwn(scenes,start),'Missing start')
 for(const [id,s] of Object.entries(scenes)){
  requireThat(cast[s.who]&&Number.isInteger(s.day)&&s.day>=1&&s.title&&s.context,id)
  checkBranches(s.lines)
  const seen=new Set()
  for(const c of s.choices){
   requireThat(c.id&&!seen.has(c.id)&&c.label&&c.tool,id+' invalid choice')
   seen.add(c.id);checkRule(c);checkBranches(c.replies)
   requireThat(scenes[c.next]?.day>=s.day,id+' invalid destination')
  }
  if(!s.end)requireThat(s.choices.some(c=>!c.when),id+' has no default choice')
 }
 for(const [name,e] of Object.entries(events)){
  requireThat(Number.isInteger(e.delay)&&e.delay>0,name)
  checkBranches(e.results)
  requireThat(!e.results.some(x=>x.schedule),'No recursive events')
 }
 for(const key of Object.keys(rubric))requireThat(typeof initial[key]==='number','Unknown metric '+key)
 function fresh(){
  return {peerSession:{session:1,phase:'talk',stress:0,minutes:0,used:[]},staff:{session:1,phase:"talk",stress:0,minutes:0,used:[]},talk:dialog.initial(),id:start,day:scenes[start].day,values:{...initial},queue:[],history:[],path:[],updates:[]}
 }
 // Numeric gates are inclusive lower bounds. Boolean gates match exactly.
 const matches=(state,r)=>Object.entries(r.when||{}).every(([k,v])=>typeof v==='boolean'?state.values[k]===v:state.values[k]>=v)
 function view(s){
  const node=scenes[s.id]
  if(s.id==='hall')return dialog.describe(s,node)
  if(['office','lunch'].includes(s.id)){
   const peer=s.id==='lunch'
   const t=peer?s.peerSession:s.staff,v=s.values
   const choices=node.choices.filter(c=>{
    if(t.phase==='stop')return c.id==='respect'
    if(c.id==='respect'||t.used.includes(c.id))return false
    return matches(s,c)&&(!c.after||t.used.includes(c.after))
   }).map(c=>({...c,kind:['close','pause'].includes(c.kind)?null:c.kind,group:c.tool,follow:c.after===t.used.at(-1)||c.when?.[t.used.at(-1)]===true}))
   const mood=t.phase==='stop'?'Taking a break':t.stress>=3?'Defensive':v[node.who+'.readiness']>=60?'Reflective':'Cautious'
   const coach=peer?(t.phase==='stop'?'Eli has stopped. How can adults still protect the lunch table?':t.stress>=3?'The pressure is rising. Can you make room for him to think?':v.peerPlan?'Try rehearsing his words. Who can help if his friends turn on him?':node.coach):t.phase==='stop'?'He has ended this conversation. What can wait until Friday?':t.stress>=3?'What do you hear him trying to protect? Try reflecting before another question.':v.breach?'You shared a private detail. Who should hear that from you first?':v.incident?'He can see how a classmate recognized the page. What can he change without asking Nia to attend?':node.coach
   return {...node,mood,coach,choices,line:s.history.at(-1).reply}
  }
  return {...node,line:node.lines.find(r=>matches(s,r)).text,choices:node.choices.filter(c=>matches(s,c))}
 }
 function apply(s,r){
  const changes={}
  for(const [key,value] of Object.entries(r.change||{})){
   const prev=s.values[key]
   const next=typeof value==='boolean'?value:Math.max(0,Math.min(100,prev+value))
   if(next!==prev)changes[key]=[prev,next]
   s.values[key]=next
  }
  for(const id of r.schedule||[])s.queue.push({id,due:s.day+events[id].delay})
  return changes
 }
 function choose(s,id){
  if(s.id==='hall')return dialog.step(s,id,scenes.hall,apply)
  const n=view(s),choice=n.choices.find(c=>c.id===id)
  requireThat(choice&&!n.end,'Unavailable action')
  if(s.id==='eli')s.values.tension=0
  const response=choice.replies.find(r=>matches(s,r))
  const record={day:s.day,who:n.who,line:n.line,tool:choice.tool,label:choice.label,reply:response.text,
    reason:response.reason,changes:apply(s,response)}
  if(['teacher','office','eli','lunch'].includes(s.id)){
   const peer=n.who==='eli'
   const t=peer?s.peerSession:s.staff
   record.session=1
   t.minutes+=2
   t.used.push(choice.id)
   const k=choice.id==='quiet'?'pause':choice.kind
   const d=k==='challenge'?4:['reflect','support','pause'].includes(k)?-3:k==='ask'?1:0
   t.stress=Math.max(0,t.stress+d);s.values.tension=t.stress
   if(['office','lunch'].includes(choice.next)&&(t.stress>=6||k==='stop'||t.minutes>=26)){
    t.phase='stop'
    if(t.minutes>=26&&t.stress<6&&k!=='stop')record.reply+=' The bell’s about to ring. I have to go.'
    else{
     if(k!=='stop')record.reply+=' I need to stop for today.'
     Object.assign(record.changes,apply(s,{change:peer?{eliStopped:true}:{staffStop:true}}))
    }
   }
  }
  s.history.push(record);s.path.push([s.id,id]);s.updates=[]
  s.id=choice.next
  const target=scenes[s.id].day
  s.queue.sort((a,b)=>a.due-b.due)
  while(s.queue.length&&s.queue[0].due<=target){
   const {id,due}=s.queue.shift()
   s.day=due
   const e=events[id],r=e.results.find(x=>matches(s,x))
   const update={day:due,event:id,title:e.title,reply:r.text,changes:apply(s,r)}
   s.history.push(update);s.updates.push(update)
  }
  s.day=target
  return record
 }
 function replay(path){
  requireThat(Array.isArray(path)&&path.length<=Object.keys(scenes).length+90,'Invalid save')
  const s=fresh()
  for(const pair of path){
   requireThat(Array.isArray(pair)&&pair.length===2&&pair[0]===s.id,'Invalid scene')
   choose(s,pair[1])
  }
  return s
 }
 return {fresh,view,choose,replay}
}
if(typeof module!=='undefined')module.exports=createEngine
