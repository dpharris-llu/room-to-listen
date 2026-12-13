const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
function boot(saved={},offline=false){
 let click
 const nodes={}
 const context=vm.createContext({document:{querySelector:k=>nodes[k]??={focus(){},showModal(){},close(){}},addEventListener:(k,f)=>{assert(!click);click=f}},window:{scrollTo(){}},localStorage:{getItem:k=>saved[k],setItem(k,v){if(offline)throw Error();saved[k]=v}}})
 vm.runInContext(js,context)
 return {read:read=>{click({target:{closest:()=>({dataset:{read}})}});return nodes['#readingBody'].innerHTML},see:()=>nodes['#stage'].innerHTML,hit:(a,menu)=>click({target:{closest:()=>({dataset:{a,menu}})}}),menu:i=>click({target:{closest:()=>({dataset:{menu:String(i)}})}}),status:i=>vm.runInContext('controllers['+i+'].progress()',context)}
}
for(const blocked of [false,true]){
 const saved={}
 let u=boot(saved,blocked)
 assert(u.see().includes('Read Aloud')&&u.see().includes('The Cut'))
 assert(u.read('0').includes('Restorative Justice Tree'))
 assert(u.read('1').includes('Castro-Harris'))
 u.read('close')
 for(let i=0;i<2;i++){
  u.menu('file-'+i);assert(u.see().includes('Intake note'));assert(!u.status(i).started);u.menu(i);u.hit('pick-a')
  const scene=u.see(),state=JSON.stringify(u.status(i))
  assert(u.read('2').includes('Circle practice'))
  u.read('close')
  assert.equal(u.see(),scene)
  assert.equal(JSON.stringify(u.status(i)),state)
  u.menu('home')
 }
 assert.equal(u.see().match(/In progress/g).length,2)
 if(!blocked)u=boot(saved)
 u.menu(0);assert(u.see().includes('transcript'))
 u.hit('restart');u.hit('reset');u.menu('home')
 assert(!u.status(0).started&&u.status(1).started)
 u.menu(1);assert(u.see().includes('Continue ·'))
}
const saved={},ui=boot(saved)
for(let i=0;i<2;i++){
 ui.menu('file-'+i);ui.menu(i)
 for(let step=0;step<110&&!ui.status(i).done;step++){
  const id=ui.see().match(/data-a="(pick-[^"]+|go)"/)?.[1]
  assert(id);ui.hit(id)
 }
 assert(ui.status(i).done);ui.menu('home')
}
assert(boot(saved).see().includes('2 of 2 complete'))
console.log('Both cases completed. Menu, save isolation, restart, reload and storage fallback passed.')
