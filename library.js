const destinations=['About Restorative Justice','About Amplify RJ','Resource Library']
const drawings=[
 '<path fill="#fff8dc" d="M4 12Q22 5 36 16Q50 5 68 12V51Q49 45 36 56Q23 45 4 51Z"/><path d="M36 16V55M11 22L27 25M11 31L27 34M45 25L60 22M45 34L60 31"/>',
 '<path d="M52 23H60C74 23 70 44 52 44" fill="none"/><path fill="#ffcb57" d="M9 18H54V46Q54 56 44 56H19Q9 56 9 46Z"/><path d="M24 12Q18 7 24 3M38 12Q32 7 38 3"/><text x="19" y="44" stroke="none" fill="#10283a" font-size="21" font-weight="900">RJ</text>',
 '<rect x="5" y="12" width="16" height="45" fill="#ea8763"/><rect x="21" y="5" width="17" height="52" fill="#ffcd61"/><path fill="#79b8ab" d="M39 14L54 10L67 53L52 57Z"/><path d="M6 22H20M22 16H37M43 23L56 19M6 49H37"/>'
]
const deskTools='<div class="deskTools">'+destinations.map((label,i)=>`<button data-read="${i}"><svg aria-hidden="true" viewBox="0 0 72 62" stroke="#10283a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${drawings[i]}</svg>${label}</button>`).join('')+'</div>'
function resources(page){
 const box=el('#reading')
 if(page==='close')return box.close()
 const tab=Number(page)
 const links=tab===0?[0]:tab===1?[1,2,3,7]:[0,4,5,6,2]
 const online='<h3>Explore Amplify RJ online</h3><p>Opens in a new tab. Some materials require enrollment.</p>'+links.map(i=>{
  const [label,path]=shelf.links[i]
  return `<a href="https://www.amplifyrj.com/${path}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
 }).join('')
 const content=tab===2?'<p>Harbor High practice notes and tools • Available offline. Consult them anytime without changing your score.</p>'+Object.entries(shelf.topics).map(([group,items])=>
 `<details><summary>${group} · ${items.length}</summary>${items.map(([title,text,prompt])=>`<details><summary>${title}</summary><p>${text}</p><aside>${prompt}</aside></details>`).join('')}</details>`).join(''):
 shelf[tab?'amplify':'about'].map(([title,text])=>`<h3>${title}</h3><p>${text}</p>`).join('')
 el('#readingTitle').textContent=destinations[tab]
 el('#readingBody').innerHTML=content+online+'<hr>'+destinations.map((label,i)=>i===tab?'':`<button data-read="${i}">${label}</button>`).join('')
 if(!box.open)box.showModal()
 box.scrollTop=0
 el('#readingClose').focus({preventScroll:true})
}
