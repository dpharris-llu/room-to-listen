const controllers=[]
const portraits=ids=>Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,art[id]]))
function registerGame(controller){controllers.push(controller)}
/*CASES*/
const catalog=[
 {title:'Read Aloud',cast:[0,1,2],text:'Nia walked out of chemistry. Her teacher covered the name on the worksheet. What did the rest of the class recognize?'},
 {title:'The Cut',cast:[3,2,4],text:'Six seconds of Val’s lunch are playing all over school. What happens when the video comes down and the humming continues?'}
]
let selected=-1
const el=s=>document.querySelector(s)
function route(i){
 selected=i
 el('nav').hidden=el('main > footer').hidden=i<0
 if(i>=0){
  document.title=catalog[i].title+' • Room to Listen'
  el('main > footer span').textContent='Harbor High · Case 0'+(i+1)+' · '+catalog[i].title
  controllers[i].render()
 }else{
  document.title='Room to Listen • Harbor High'
  let count=0
  const cards=catalog.map(({title,cast,text},index)=>{
   const p=controllers[index].progress()
   if(p.done)count++
   const label=p.done?'Review case':p.started?'Continue case':'Start case'
   const status=p.done?'Complete':p.started?'Week '+Math.ceil(p.day/5)+' · Day '+p.day+' of 15':'3 weeks · 15 school days'
   return '<article><div class="cover">'+cast.map(id=>'<img alt="" src="data:image/jpeg;base64,'+art[id]+'">').join('')+'<small>Case 0'+(index+1)+'</small></div><div class="copy"><h2>'+title+'</h2><p>'+text+'</p><small>'+status+'</small><div class="bar">'+Array.from({length:15},(_,j)=>'<span class="'+(p.done||j<p.day-1?'played':'')+'"></span>').join('')+'</div><button class="sun" data-menu="'+index+'" aria-label="'+label+' · '+title+'">'+label+' →</button></div></article>'
  }).join('')
  el('#stage').innerHTML='<div class="library"><div class="row"><small class="loss">Amplify RJ · Harbor High</small><small class="sum">'+count+' of 2 complete</small></div><h1>Choose a case</h1><p>You’re the school’s restorative justice facilitator. Hear each account, decide how to respond and follow the effects of your choices over three weeks.</p><div class="cases">'+cards+'</div><p>Play in either order. Tap <b>Cases</b> to switch stories. Each saves separately in this browser when storage is available.</p></div>'
 }
 window.scrollTo(0,0)
 const heading=el('h1')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
document.addEventListener('click',event=>{
 const target=event.target.closest('button')?.dataset.menu
 if(target==='home')return route(-1)
 if(target==='0'||target==='1')return route(Number(target))
 if(selected>=0)controllers[selected].handleChoice(event)
})
route(-1)
