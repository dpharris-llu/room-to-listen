// Conversation is replayed with the same action log as the rest of the case.
function conversation(book){
 const moves=book.hallway.moves
 const ids=new Set()
 for(const m of moves){
  if(!m.id||ids.has(m.id)||!m.open||!m.guarded||!m.label)throw Error('Invalid prompt '+m.id)
  ids.add(m.id)
 }
 const initial=()=>({phase:'intro',session:1,used:[],topics:[],turns:0,stress:0,pauses:0,minutes:0,last:'',cue:''})
 function mood(s){
  const t=s.talk
  if(t.phase==='stop')return 'Asked to stop'
  if(t.stress>=4||t.turns>=13)return 'Wearing thin'
  if(t.stress>=3)return 'Uneasy'
  if(s.values['nia>you']>=60&&s.values['nia.readiness']>=47)return 'Opening up'
  return 'Guarded'
 }
 const knows=(t,key)=>key.startsWith('!')?!t.topics.includes(key.slice(1)):t.topics.includes(key)
 function options(s,node){
  const t=s.talk
  if(t.phase==='intro')return node.choices
  const item=(id,label,group='Close')=>({id,label,group,tool:group})
  if(t.phase==='stop'||t.phase==='bell')return [item('respect','We’ll stop here. Thank you for telling me.')]
  if(t.phase==='break')return [item('lunch','Meet Nia at lunch, as agreed','Check in')]
  const list=moves.filter(m=>!t.used.includes(m.id)&&!t.topics.includes(m.topic)&&m.requires.every(k=>knows(t,k)))
    .map(m=>({...m,tool:m.group,follow:m.requires.some(x=>t.recent?.includes(x))}))
  if(t.pauses<3&&t.last!=='quiet')list.push(item('quiet','Wait with her in silence.','Listen'))
  if(t.session===1&&t.turns>=2&&t.stress<4)list.push(item('later','Shall we take a break and check in at lunch?'))
  list.push(item('finish','Let’s leave it here. I’ll make sure there’s room in lab without sharing anything personal.'))
  return list
 }
 function describe(s,node){
  const t=s.talk
  const coach=t.phase==='stop'?'She has ended the conversation. What can you still do to protect access to class without using her story?':
   t.stress>=3?'Notice how closely the questions have followed each other. Is she still choosing the pace?':
   s.values.permission?'Permission covers the slide concern only. What parts of her story still belong to her?':
   s.values.heard?'You know something about the paper. What has she actually authorized you to share?':
   t.phase==='intro'?node.coach:'What could you reflect in her own words before asking for another detail?'
  return {...node,choices:options(s,node),line:t.line||node.lines[0].text,mood:mood(s),coach}
 }
 function step(s,id,node,apply){
  const t=s.talk,n=describe(s,node),m=n.choices.find(x=>x.id===id)
  if(!m)throw Error('Unavailable prompt')
  const v=s.values,delta={},recent=[]
  let reply='',reason='',cue='',exit=false
  function learn(k){
   if(!k||t.topics.includes(k))return
   t.topics.push(k);recent.push(k)
   if(typeof v[k]==='boolean')delta[k]=true
  }
  if(t.phase==='intro'){
   const r=m.replies[0];reply=r.text;reason=r.reason;Object.assign(delta,r.change)
   t.phase='talk';t.minutes=id==='c'?10:1
   cue=id==='c'?'Ten minutes later, you return. Nia moves her bag to make room.':'She slides her phone into her pocket.'
  }else if(id==='respect'||id==='finish'){
   exit=true
   reply=id==='respect'?'Nia picks up her bag. You let her leave.':'Okay. I’m going to get some water.'
   reason='The lab can stay accessible regardless of what she disclosed.'
   if(id==='respect')delta.voice=3
  }else if(id==='later'){
   t.phase='break';reply='Yes. I’ll come find you at lunch. Can we sit near the window?'
   reason='Nia has chosen when to resume.'
  }else if(id==='lunch'){
   Object.assign(t,{phase:'talk',session:2,minutes:0,stress:0,pauses:0,turns:0})
   delta.followUp=true;delta['nia.readiness']=8
   reply=v.lab?'I still want to be at my bench tomorrow. Can we work that out?':'I kept thinking about tomorrow’s lab. I want my usual seat.'
   learn('lab');cue='At lunch, Nia finds you by the window.';reason='Earlier boundaries and disclosures still apply.'
  }else{
   const open=n.mood==='Opening up'
   t.turns++;t.minutes+=id==='quiet'?1:2
   if(id==='quiet'){
    t.pauses++;t.stress=Math.max(0,t.stress-3)
    cue='You wait. A locker clicks shut down the hall.'
    if(!v.heard&&v['nia>you']>=50){
     reply='He put my paper on the screen. I knew it was mine right away.';learn('heard')
    }else if(v.heard&&!v.identified&&open){
     reply='See these gears? I draw them in the margins of my worksheets. That’s how they knew.';learn('identified')
    }else if(v.peer&&!knows(t,'named')&&open){
     reply='It was Eli. I hadn’t planned to tell you that.';learn('named')
    }else if(v.lab&&open&&!knows(t,'goggles')){
     reply='If my goggles were on the bench, I could just walk in and get started.';learn('goggles')
    }else{reply=['She takes a breath. Neither of you speaks.','She takes a moment to zip her notebook into her bag.','She takes another breath and watches the hallway.'][t.pauses-1]}
    delta['nia.readiness']=5;delta['nia>you']=2;reason='You left room for silence without requiring a disclosure.'
   }else{
    t.used.push(id);reply=open?m.open:m.guarded
    learn(m.topic);if(open)learn(m.extra)
    if(id==='share'&&!open)learn('declined')
    if(m.kind==='probe'||m.kind==='stop'){
     t.stress+=4;delta['nia>you']=-6;delta['nia.readiness']=-5;delta.voice=-3
     reason='The request carries pressure. Watch for a boundary.'
    }else if(m.kind==='support'||m.kind==='reflect'){
     t.stress=Math.max(0,t.stress-2);delta['nia>you']=5;delta['nia.readiness']=5
     delta[m.kind==='reflect'?'care':'voice']=2
     reason=m.kind==='reflect'?'She had a chance to correct your understanding.':'She could set the terms of the conversation.'
    }else if(m.kind==='permission'){
     delta.voice=4;t.stress=Math.max(0,t.stress-1)
     reason=open?'Permission covers one concern and one teacher only.':'She declined. The slide concern stays private.'
    }else{
     t.stress++;delta['nia>you']=t.stress<=3?2:-2;delta['nia.readiness']=t.stress<=3?2:-3
     if(t.stress<=3)delta.care=1
     reason=t.stress>=4?'The questions are coming in quick succession.':'She chose how much to say.'
    }
   }
   if(t.stress>=6||m.kind==='stop'){
    t.phase='stop';delta.stopped=true
    if(m.kind!=='stop')reply='I don’t want to answer any more questions. I’m going to class now.'
    if(m.kind!=='stop'){for(const k of recent)delete delta[k];t.topics=t.topics.filter(x=>!recent.includes(x));recent.length=0}
    cue='Nia stands up and puts her backpack on.';reason='Nia withdrew. All further questions are closed.'
   }else if(t.turns>=15){
    t.phase='bell';cue='The bell rings. Nia stands. “I need to go now.”'
   }else if(t.stress>=4)cue='She checks the clock and grips the strap of her bag.'
   else if(!cue&&m.kind==='reflect')cue='She turns toward you.'
  }
  t.last=id;t.recent=recent;t.line=reply;t.cue=cue
  const r={day:1,who:'nia',session:t.session,tool:m.tool,label:m.label,line:n.line,reply,reason,cue,changes:apply(s,{change:delta})}
  s.history.push(r);s.path.push(['hall',id])
  if(exit){s.id='return';s.day=book.scenes.return.day}
  return r
 }
 return {initial,describe,step}
}
if(typeof module!=='undefined')module.exports=conversation
