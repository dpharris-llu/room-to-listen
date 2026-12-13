const {book,images}=data,game=createEngine(book),$=q=>document.querySelector(q)
const key='rtl.read-aloud.1.0'
let activeTool='Next'
let state=game.fresh(),answer=null
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const name=id=>id==='you'?'You':esc(book.cast[id].name)
const date=d=>'Week '+Math.ceil(d/5)+' · '+['Monday','Tuesday','Wednesday','Thursday','Friday'][(d-1)%5]
const image=id=>'<img alt="'+name(id)+'" src="data:image/jpeg;base64,'+images[id]+'">'
const button=(id,t,style='')=>'<button class="'+style+'" data-a="'+id+'">'+t+'</button>'
const lastChoice=()=>state.history.filter(x=>x.tool).pop()
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null')
 if(saved){state=game.replay(saved.path);answer=saved.answer?lastChoice():null}
}catch{$('#warn').textContent='Could not restore this session. Play can continue.'}
function save(){
 try{localStorage.setItem(key,JSON.stringify({path:state.path,answer:!!answer}));$('#warn').textContent=''}
 catch{$('#warn').textContent='Storage unavailable. Keep this tab open to continue.'}
}
function delta(r){
 return '<div class="delta">'+Object.entries(r.changes).filter(([k])=>book.rubric[k]).map(([k,[a,b]])=>'<b class="'+(b>a?'good':'loss')+'">'+esc(book.rubric[k][0])+' '+(b>a?'+':'')+(b-a)+'</b>').join(' · ')+'</div>'
}
function end(){
 const v=state.values
 const outcome=v.withdraw?'Conference paused by Nia':!v.handled?'Participation unresolved':!v.kept?'Work remains at lunch':v.meeting?'A conversation followed by action':'Repair without a meeting'
 const report=[
 ['Nia’s voice',v.breach?(v.owned?'You acknowledged disclosing a private detail. Trust still needs attention.':'You disclosed a private detail. Nia has yet to hear you own that decision.'):v.permission?'Nia allowed one concern about the slide to be shared. Other details stayed private.':'You kept Nia’s account private.',v.ally?'A counselor was requested.':''],
 ['Access to chemistry',v.handled?'Nia volunteered and received a turn.':'Nia is back in class but stopped volunteering.',v.corrected?'The teacher corrected the referral.':'No correction to the referral was verified.'],
 ['Repair process',v.withdraw?'Nia ended the meeting and you respected her decision.':v.meeting?'Nia chose a private conversation.':v.draft?'Nia received a private letter without having to respond.':'The adults worked separately on teaching practice.',v.practice?'A new example was used.':'Review what will replace the previous method.'],
 ['The lunch table',v.kept?'Eli interrupted the nickname.':v.peerPlan?'Eli made a plan but did not intervene.':'The nickname continued among other students.',v.monitor?'Mr. Chen checked the table.':'Peer practice needs a later check.'],
 ['Classroom community',v.adopted?'Teams tested a shared agreement.':v.circle?'The circle left an open question for another round.':'Val deferred the new circle to allow preparation.',v.privateInput?'Private input was offered.':''],
 ['School practice',v.trialSchool?'The chemistry department will review a one-month trial.':'Brooks agreed to put student input on the faculty agenda.','Ask what changed after the review.'],
 ['Next Tuesday',v.confirmed?'Brooks accepted the handoff.':v.selfReview?'You retained the case for personal follow-up.':'The attendance item closed. Other concerns need owners.',v.review?'A counselor visit was requested.':'No counselor visit was scheduled.']]
 const initial=book.initial
 const changes=['nia>you','reyes>you','eli>you','nia>reyes','nia>eli'].map(k=>{const [p,q]=k.split('>');return '<p>'+name(p)+' → '+name(q)+' <b>'+initial[k]+' → '+v[k]+'</b></p>'}).join('')
 const scoreList=Object.entries(book.rubric).map(([k,[label]])=>'<p>'+esc(label)+' · '+initial[k]+' → <b>'+v[k]+'</b></p>').join('')
 return '<aside><small>15 school days · Case review</small><h2>'+outcome+'</h2>'+report.map(([head,...text])=>'<h3>'+head+'</h3><p>'+text.join(' ')+'</p>').join('')+'</aside><article><h2>Trust across three weeks</h2>'+changes+'</article><article><h2>Practice scores</h2>'+scoreList+'<p>These are prompts for discussion, not a professional assessment.</p></article><aside><small>David’s debrief · draft</small><p>'+(v.breach?'If Nia were in charge of the case file, what might she ask you to remove?':v.kept?'What made it possible for Eli to act when his friends were watching?':'Which adult can make lunch safer without asking Nia to report every incident?')+'</p>What did you learn from someone who passed, declined or asked to stop?</aside>'+button('print','Print review','sun')+' '+button('log','Journal')+' '+button('restart','Play again')
}
function render(){
 const n=game.view(state),who=answer?answer.who:n.who,v=state.values
 let html='<div class="scores">'+Object.entries(book.rubric).map(([k,[label]])=>button('scores',esc(label)+' '+v[k]+'<span><b style="width:'+v[k]+'%"></b></span>')).join('')+'</div>'
 const day=answer?answer.day:state.day
 html+='<div class="progress" aria-label="School day '+day+' of 15">'+['Listen','Respond','Repair'].map((word,j)=>'<div><small>W'+(j+1)+' · '+word+'</small><div>'+[1,2,3,4,5].map(k=>'<span class="'+(j*5+k===day?'current':j*5+k<day?'done':'')+'">'+'MTWTF'[k-1]+'</span>').join('')+'</div></div>').join('')+'</div>'
 if(!answer&&['hall','office','lunch'].includes(state.id))return encounter(n,html)
 html+='<section><figure>'+image(who)+'<figcaption>'+name(who)+'</figcaption><p>'+esc(book.cast[who].role)+' · Trust in you '+v[who+'>you']+'</p>'
 if(!answer&&['ground','account','response','dialogue'].includes(state.id))html+='<aside><small>Private conference</small><p>Nia · Mr. Reyes · You</p>Ten minutes. A raised hand pauses the conversation. No one owes an apology or acceptance.</aside>'
 if(!answer&&n.holder)html+=circle(n.holder)
 if(!answer)html+='<details '+(n.end?'open':'')+'><summary>Ask David · draft coaching</summary><p>'+esc(n.coach)+'</p></details>'
 html+='</figure><div><small class="loss">'+esc(book.title)+' / '+date(answer?answer.day:state.day)+'</small>'
 if(answer){
 html+='<h1>'+esc(answer.tool)+'</h1><p>You chose “'+esc(answer.label)+'”</p><blockquote>“'+esc(answer.reply)+'”</blockquote>'+delta(answer)+'<p>'+esc(answer.reason)+'</p>'
 for(const u of state.updates)html+='<aside><small>'+date(u.day)+' / '+esc(u.title)+'</small><p>'+esc(u.reply)+'</p>'+delta(u)+'</aside>'
 html+=button('go',n.end?'View closing reflection →':'Continue · '+date(state.day)+' →','sun')
 }else{
 html+='<h1>'+esc(n.title)+'</h1><p>'+esc(n.context)+'</p><blockquote>“'+esc(n.line)+'”</blockquote>'
 html+=n.end?end():'<small>Choose a practitioner tool</small>'+n.choices.map(c=>button('pick-'+c.id,'<small>'+esc(c.tool)+'</small>'+esc(c.label),'option')).join('')
 }
 $('#stage').innerHTML=html+'</div></section>'
}
function traces(r){
 return Object.entries(r.changes).filter(([k])=>k.includes('>')||k.endsWith('.readiness')).map(([k,[a,b]])=>{
 const [person,target]=k.split(/[>.]/)
 return '<div class="delta">'+name(person)+(target==='readiness'?' · Readiness':' → '+name(target)+' · Trust')+' '+a+' → '+b+'</div>'
 }).join('')
}
function show(id){
 const v=state.values
 let title='',html=''
 if(id==='case'){
 title='Case file'
 html='<h3>Recorded so far</h3>'+Object.entries(book.facts).filter(([k])=>v[k]).map(([,text])=>'<p>• '+esc(text)+'</p>').join('')
 if(!Object.keys(book.facts).some(k=>v[k]))html+='<p>The teacher reports Nia walked out. No additional case notes yet.</p>'
 html+='<h3>Scheduled observations</h3>'+ (state.queue.map(e=>'<p>'+date(e.due)+' · '+esc(book.events[e.id].title)+'</p>').join('')||'None pending.')
 }else if(id==='people'){
 title='People & relationships'
 html='<p>Simulation estimates, from 0 to 100. Trust is directional. Readiness reflects comfort talking, not consent.</p>'+Object.entries(book.cast).map(([k,c])=>'<article>'+image(k)+'<b>'+name(k)+'</b><br>'+esc(c.role)+'<br>Readiness '+v[k+'.readiness']+'<p>'+esc(c.bio)+'</p>'+Object.keys(v).filter(x=>x.startsWith(k+'>')).map(x=>'Trust in '+name(x.split('>')[1])+' · '+v[x]).join('<br>')+'</article>').join('')
 }else if(id==='log'){
 title='Decision journal'
 html=state.history.map(r=>'<article><small>'+date(r.day)+' / '+esc(r.title||r.tool)+'</small>'+(r.tool?'<p>'+name(r.who)+' · “'+esc(r.line)+'”</p><b>'+esc(r.label)+'</b>':'')+'<p>'+esc(r.reply)+'</p>'+delta(r)+traces(r)+'<p>'+esc(r.reason||'')+'</p></article>').reverse().join('')||'Your first choice will appear here.'
 }else if(id==='restart'){
 title='Start over?';html='<p>This replaces this case and your journal.</p>'+button('reset','Restart from Monday','sun')
 }else{
 title=id==='guide'?'Practitioner guide':'Scorecard'
 html='<p>Start with Next for suggested responses or tap a category to choose your own. Silence leaves room for Nia to speak. Watch for short answers or a glance at the clock. You can close early. A break by agreement lets you return once at lunch. When Nia stops, honor that boundary. The 15-day strip tracks school days. In week two, explore Eli’s account and choose between a prepared conference, a letter and teacher coaching. In week three, help Val lead a circle or plan a quieter alternative. The Friday case review can be printed. Each option pairs a tool with a concrete action. Open Ask David for draft prompts. Your journal records choices and later effects. At lunch on Tuesday, Mr. Reyes responds to your pacing. Explore what he observed, then look for follow-ups or a change he can try. Progress saves in this browser when available.</p><p>Each score begins at 50 and stays between 0 and 100. These fictional numbers express design judgments for discussion. Consent is recorded separately.</p>'+Object.entries(book.rubric).map(([k,[label,q]])=>'<article><b>'+esc(label)+' · '+v[k]+'</b><p>'+esc(q)+'</p></article>').join('')
 }
 $('#title').textContent=title;$('#body').innerHTML=html;$('dialog').showModal();$('dialog').scrollTop=0
}
function handleChoice(e){
 const a=e.target.closest('button')?.dataset.a
 if(!a)return
 if(a.startsWith('tab-')){activeTool=a.slice(4);render();$('.tools .sun')?.focus?.({preventScroll:true});return}
 if(a==='print')return window.print()
 if(a==='close')return $('dialog').close()
 if(a==='reset'){activeTool='Next';state=game.fresh();answer=null;$('dialog').close()}
 else if(a==='go')answer=null
 else if(a.startsWith('pick-')){
  const record=game.choose(state,a.slice(5))
  answer=['hall','office','lunch'].includes(state.id)?null:record
  activeTool='Next'
 }
 else return show(a)
 save();render()
 if(['office','lunch'].includes(state.id)||state.id==='hall'&&state.talk.phase!=='intro'){
  $('.thread')?.scrollIntoView?.({block:'nearest'})
  $('.thread')?.focus?.({preventScroll:true})
  return
 }
 window.scrollTo(0,0);$('h1').tabIndex=-1;$('h1').focus({preventScroll:true})
}
if(typeof registerGame==='function')registerGame({render,handleChoice,progress:()=>({day:state.day,started:state.path.length>0,done:!!game.view(state).end&&!answer,values:state.values})})
else{document.addEventListener('click',handleChoice);render()}
function circle(holder){
 const seats=['val','reyes','nia','eli','peer','you']
 return '<aside><small>Community circle · talking piece</small><div class="ring">'+seats.map((k,i)=>{
 const angle=i*Math.PI/3,label=k==='peer'?'Classmate':name(k).split(' ')[0]
 return '<span style="top:'+(50-40*Math.cos(angle))+'%;left:'+(50+40*Math.sin(angle))+'%" class="'+(holder===k?'holds':'')+'">'+(holder===k?'⚙ ':'')+label+'</span>'
 }).join('')+'</div><small>⚙ Holds the gear · Pass welcome</small></aside>'
}
function encounter(n,top){
 const peer=state.id==='lunch',faculty=state.id==='office',who=n.who,speaker=peer?'Eli':faculty?'Mr. Reyes':'Nia'
 const t=peer?state.peerSession:faculty?state.staff:state.talk,turns=state.history.filter(r=>r.session&&r.who===who)
 const intro=t.phase==='intro'
 const label=peer?'Week 2 · Tuesday · Cafeteria':faculty?'Tuesday · Lab 204':t.session===2?'Lunch':'Monday morning'
 const time=peer||faculty?'12:'+String(t.minutes+5).padStart(2,'0'):t.session===2?'12:'+String(10+t.minutes).padStart(2,'0'):'9:'+String(12+t.minutes).padStart(2,'0')
 let html=top+'<section class="hall"><figure>'+image(who)+'<figcaption>'+(peer?'Eli Hart · Film club':faculty?'Daniel Reyes · Chemistry':'Nia Bell · Grade 10')+'</figcaption><div class="mood"><small>'+esc(n.mood)+'</small><b>Trust '+state.values[who+'>you']+'</b></div>'
 html+='<details><summary>Ask David · draft coaching</summary><p>'+esc(n.coach)+'</p></details></figure><div><small class="loss">Read Aloud / '+label+' · '+time+'</small><h1>'+(t.session===2?'By the window':esc(n.title))+'</h1>'
 if(peer)html+='<p class="boundary"><b>Source · </b>Lunch supervisor’s observation. Keep Nia’s account private.</p>'
 if(faculty)html+='<p class="boundary"><b>Sharing boundary · </b>'+ (state.values.breach?'A private detail was disclosed.':state.values.permission?'Slide concern only.':'No permission to share Nia’s account.')+'</p>'
 const first=turns[0]?.line||book.scenes.hall.lines[0].text
 if(intro)html+='<p>'+esc(n.context)+'</p><blockquote>“'+esc(first)+'”</blockquote><small>How do you begin?</small>'+n.choices.map(c=>button('pick-'+c.id,'<small>'+esc(c.tool)+'</small>'+esc(c.label),'option')).join('')
 else{
  html+='<div class="thread" tabindex="0" aria-label="Conversation transcript"><p><b>'+speaker+'</b> '+esc(first)+'</p>'
  for(const r of turns){
   html+='<p class="me"><b>You</b> '+esc(r.label)+'</p>'
   if(r.cue)html+='<p class="cue">'+esc(r.cue)+'</p>'
   html+='<p class="her"><b>'+(r.reply.startsWith('She takes')?'Pause':speaker)+'</b> '+esc(r.reply)+'</p>'
  }
  html+='</div>'
  if(t.phase==='talk'){
   const groups=[...new Set(n.choices.filter(c=>c.kind).map(c=>c.group))]
   const visible=groups.includes(activeTool)?activeTool:'Next'
   html+='<div class="row"><small>Practitioner toolkit</small><small>'+turns.length+' exchanges</small></div><div class="tools">'+['Next',...groups].map(g=>button('tab-'+g,g,visible===g?'sun':'')).join('')+'</div>'
   const all=n.choices.filter(c=>c.kind)
   const ranked=[...all].sort((a,b)=>rank(b)-rank(a))
   function rank(c){return (c.follow?12:0)+(t.stress>=3&&['support','reflect'].includes(c.kind)?20:0)+(c.id==='frame'?6:0)+(c.id==='start'?5:0)+(c.id==='need'?4:0)}
   const list=visible==='Next'?ranked.slice(0,3):all.filter(c=>c.group===visible)
   html+='<div class="suggest">'+list.map(c=>button('pick-'+c.id,'<small>'+esc(c.group)+(c.follow?' · Follow-up':'')+'</small>'+esc(c.label),'option')).join('')+'</div>'
  }else html+='<aside>'+(t.phase==='stop'?speaker+' has ended the conversation.':t.phase==='bell'?'It’s time for class.':'A break until lunch.')+'</aside>'
  html+='<div class="finish">'+n.choices.filter(c=>!c.kind).map(c=>button('pick-'+c.id,'<small>'+esc(c.tool)+'</small> '+esc(c.label),c.id==='quiet'?'sun':'')).join('')+'</div>'
 }
 $('#stage').innerHTML=html+'</div></section>'
 const thread=$('.thread')
 if(thread)thread.scrollTop=thread.scrollHeight
}
