const controllers=[]
const portraits=ids=>Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,art[id]]))
function registerGame(controller){controllers.push(controller)}
/*CASES*/
let selected=-1
const el=s=>document.querySelector(s)
function folder(c,i,open=false){
 const p=controllers[i].progress()
 const status=p.done?'Closed':!p.started?'New':p.day>10?'Follow-up':'In progress'
 const action=open?(p.done?'Review case':p.started?'Continue case':c.action):'Open referral'
 const day=p.done?'15 days complete':p.started?'Day '+p.day+' of 15':'3 weeks'
 return `<div class="folder">
 <div class="tab">Referral ${String(i+1).padStart(3,'0')}</div>
 <div class="sheet">
 <div class="filehead"><small>${c.date} · ${c.time}</small><small class="stamp">${status}</small></div>
 <div class="profile"><div><h2>${c.title}</h2><b>${c.student}</b><small>Referred by</small>${c.source}</div>
 <div class="photo"><img alt="${c.student}" src="data:image/jpeg;base64,${art[c.image]}"></div></div>
 ${open?`<small>Intake note</small><p>${c.note}</p><p>${c.context}</p><aside>${c.question}</aside>`:`<p>${c.summary}</p>`}
 <div class="filefoot"><small>${day}</small><button class="sun" data-menu="${open?'':'file-'}${i}" aria-label="${action} · ${c.title}">${action} →</button></div>
 </div></div>`
}
function route(i,file=-1){
 selected=i
 el('nav').hidden=el('main > footer').hidden=i<0
 if(i>=0){
  document.title=catalog[i].title+' • Room to Listen'
  el('main > footer span').textContent='Harbor High · Case 0'+(i+1)+' · '+catalog[i].title
  controllers[i].render()
 }else{
  document.title='Room to Listen • Harbor High'
  const count=controllers.filter(c=>c.progress().done).length
  el('#stage').innerHTML=file>=0?
   `<div class="desk brief"><button data-menu="home">← Back to desk</button> <button data-read="2">Resource Library</button><h1>Referral brief</h1>${folder(catalog[file],file,true)}</div>`:
   `<div class="desk"><div class="row"><small class="loss">Amplify RJ · Harbor High</small><small>${count} of ${catalog.length} complete</small></div>
   <h1>From your desk</h1>
   <p>You’ve recently been appointed as the school’s restorative justice facilitator. Over the course of the school year, you’ll navigate relationships, respond to harm, and help build a stronger school community.</p>
   ${deskTools}<h2>My Referrals</h2>
   <p>The following referrals have come across your desk.</p>
   <div class="folders">${catalog.map((c,j)=>folder(c,j)).join('')}</div>
   <p class="hint">Open either folder. Return to <b>Desk</b> anytime. Progress saves separately in this browser when storage is available.</p></div>`
 }
 window.scrollTo(0,0)
 const heading=el('h1')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
document.addEventListener('click',event=>{
 const read=event.target.closest('button')?.dataset.read
 if(read!==undefined)return resources(read)
 const target=event.target.closest('button')?.dataset.menu
 if(target==='home')return route(-1)
 if(target?.startsWith('file-'))return route(-1,Number(target.slice(5)))
 if(target && catalog[Number(target)])return route(Number(target))
 if(selected>=0)controllers[selected].handleChoice(event)
})
route(-1)
