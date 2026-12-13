const {book,images}=data,game=createEngine(book),$=q=>document.querySelector(q)
const key='rtl.the-cut.1.0'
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
 const rows=[
 ['Control over the story',v.privacy?(v.repairPrivacy?'You acknowledged the exposure caused by the announcement.':'The public appeal drew a new audience. Val has not heard you own that choice.'):'The school avoided retelling the incident publicly.',v.choice?'Val chose her role at the booth.':'Val asked to keep her place at the booth.'],
 ['The copies',v.contained?'Both groups confirmed their removals.':v.spark?'The announcement triggered new searches.':'Group links were removed. Private copies remain unverified.',v.checked?'East High confirmed removal of its post.':'The outside report needs follow-up.'],
 ['What Eli did',v.halt?'Val stopped the meeting.':v.joint?'Val put her question to Eli.':v.note?'Val accepted a sealed letter on her terms.':'There was no direct exchange.',v.words?'A correction was arranged for the original six.':'The correction remains unverified.'],
 ['What Malik did',v.stood?'Malik interrupted the tune when it started again.':v.captain?'Malik addressed the chat but stayed silent on the bus.':'An adult interrupted the tune on the bus.',v.return?'Val and June ate at their usual table.':'Lunchtime access remains unresolved.'],
 ['The next audience',v.circle?'The group practiced permission in a circle.':'The club tested permission on paper.',v.test?'A withdrawal was honored and the edit passed review.':'An adviser stopped the export. The handoff needs practice.'],
 ['Next Tuesday',v.owner?'Brooks accepted responsibility for the next report.':'The referral closed without a dedicated contact.','Who can act without asking Val to look for another copy?']]
 return '<aside><small>Case 02 · 15 school days</small><h2>'+ (v.return&&v.test?'Room to choose':v.return?'Back at the table':'A lunch still to reclaim')+'</h2>'+rows.map(([h,a,b])=>'<h3>'+h+'</h3><p>'+a+' '+b+'</p>').join('')+'</aside><article><h2>Trust across three weeks</h2>'+Object.keys(v).filter(k=>k.includes('>')).map(k=>'<p>'+k.split('>').map(name).join(' → ')+' <b>'+book.initial[k]+' → '+v[k]+'</b></p>').join('')+'<h2>Practice scores</h2>'+Object.entries(book.rubric).map(([k,[label]])=>'<p>'+esc(label)+' · 50 → '+v[k]+'</p>').join('')+'</article><aside><small>David’s debrief · draft</small><p>'+(v.privacy?'How would you reach a group without creating another audience?':v.stood?'What helped Malik take a risk in front of his friends?':'What would make it easier for a captain to go first?')+'</p>Which choice would you make differently if Val were sitting beside you reading this review?</aside>'+button('print','Print review','sun')+' '+button('log','Journal')+' '+button('restart','Play again')
}
function render(){
 const n=game.view(state),who=answer?answer.who:n.who,v=state.values
 let html='<div class="scores">'+Object.entries(book.rubric).map(([k,[label]])=>button('scores',esc(label)+' '+v[k]+'<span><b style="width:'+v[k]+'%"></b></span>')).join('')+'</div>'
 const day=answer?answer.day:state.day
 html+='<div class="progress" aria-label="School day '+day+' of 15">'+['Listen','Respond','Repair'].map((word,j)=>'<div><small>W'+(j+1)+' · '+word+'</small><div>'+[1,2,3,4,5].map(k=>'<span class="'+(j*5+k===day?'current':j*5+k<day?'done':'')+'">'+'MTWTF'[k-1]+'</span>').join('')+'</div></div>').join('')+'</div>'
 if(!answer&&state.talk)return encounter(n,html)
 html+='<section><figure>'+image(who)+'<figcaption>'+name(who)+'</figcaption><p>'+esc(book.cast[who].role)+' · Trust in you '+v[who+'>you']+'</p>'
 if(!answer&&['ask','signal'].includes(state.id))html+='<aside><small>Private conference</small><p>Val · Eli · You</p>No phones. A closed notebook stops the conversation. No one owes an apology or acceptance.</aside>'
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
 if(!Object.keys(book.facts).some(k=>v[k]))html+='<p>A cafeteria recording has been remixed. School removal requests are underway.</p>'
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
 html='<p>You’re Harbor High’s restorative justice facilitator. Follow a six-second clip across three weeks. Use Next for suggestions or pick a tool to explore what each person knows. Listen in silence, ask a follow-up or close the conversation. When someone stops, respect the boundary. Ask David offers draft coaching prompts. The case file records discoveries. The journal shows the effect of earlier decisions. Progress saves locally when available. Print the review at the end.</p><p>Each score begins at 50 and stays between 0 and 100. These fictional numbers express design judgments for discussion. Consent is recorded separately.</p>'+Object.entries(book.rubric).map(([k,[label,q]])=>'<article><b>'+esc(label)+' · '+v[k]+'</b><p>'+esc(q)+'</p></article>').join('')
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
  answer=state.talk&&record.session?null:record
  activeTool='Next'
 }
 else return show(a)
 save();render()
 if(state.talk&&!answer){
  $('.thread')?.scrollIntoView?.({block:'nearest'})
  $('.thread')?.focus?.({preventScroll:true})
  return
 }
 window.scrollTo(0,0);$('h1').tabIndex=-1;$('h1').focus({preventScroll:true})
}
if(typeof registerGame==='function')registerGame({render,handleChoice,progress:()=>({day:state.day,started:state.path.length>0,done:!!game.view(state).end&&!answer,values:state.values})})
else{document.addEventListener('click',handleChoice);render()}
function circle(holder){
 const seats=['nia','eli','malik','peer','you']
 return '<aside><small>Community circle · talking piece</small><div class="ring">'+seats.map((k,i)=>{
 const angle=i*2*Math.PI/seats.length,label=k==='peer'?'Classmate':name(k).split(' ')[0]
 return '<span style="top:'+(50-40*Math.cos(angle))+'%;left:'+(50+40*Math.sin(angle))+'%" class="'+(holder===k?'holds':'')+'">'+(holder===k?'◉ ':'')+label+'</span>'
 }).join('')+'</div><small>◉ Holds the lens cap · Pass welcome</small></aside>'
}
function encounter(n,top){
 const t=state.talk,who=n.who,speaker=esc(book.cast[who].name.split(' ')[0]),turns=state.history.filter(r=>r.session===state.id)
 let html=top+'<section class="hall"><figure>'+image(who)+'<figcaption>'+name(who)+' · '+esc(book.cast[who].role.split(' · ')[0])+'</figcaption><div class="mood"><small>'+esc(n.mood)+'</small><b>Trust '+state.values[who+'>you']+'</b></div>'
 html+='<details><summary>Ask David · draft coaching</summary><p>'+esc(n.coach)+'</p></details></figure><div><small class="loss">'+date(state.day)+' · '+t.minutes+' min</small><h1>'+esc(n.title)+'</h1><p>'+esc(n.context)+'</p>'
 if(who!=='val')html+='<p class="boundary">'+(state.values.allow&&who==='eli'?'Val authorized only a comment about the tune.':'Keep Val’s account private.')+'</p>'
 const first=n.line
   html+='<div class="thread" tabindex="0" aria-label="Conversation transcript"><p><b>'+speaker+'</b> '+esc(first)+'</p>'
  for(const r of turns){
   html+='<p class="me"><b>You</b> '+esc(r.label)+'</p>'
   if(r.cue)html+='<p class="cue">'+esc(r.cue)+'</p>'
   html+='<p class="her"><b>'+speaker+'</b> '+esc(r.reply)+'</p>'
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
 $('#stage').innerHTML=html+'</div></section>'
 const thread=$('.thread')
 if(thread)thread.scrollTop=thread.scrollHeight
}
