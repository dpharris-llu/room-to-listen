const fs=require('node:fs')
const read=p=>fs.readFileSync(require('node:path').join(__dirname,p),'utf8'),json=id=>JSON.parse(read('content/'+id+'.json'))
const book={...json('case'),events:json('events'),scenes:{}}
for(const day of [1,2,3])for(const [id,n] of Object.entries(json('week-'+day))){
 if(book.scenes[id])throw Error(id)
 book.scenes[id]=n
}
for(const n of Object.values(book.scenes)){
 if(!book.cast[n.who])throw Error(n.who)
 for(const c of n.choices){
  const next=book.scenes[n.next||c.next]
  if(!next||next.day<n.day)throw Error(c.label)
  if(c.after&&!n.choices.some(x=>x.id===c.after))throw Error(c.after)
 }
}
module.exports=book
if(require.main===module){
 const images=Object.fromEntries(Object.entries(book.cast).map(([k,v])=>[k,fs.readFileSync('portraits/'+v.image+'.jpg','base64')]))
 const data=JSON.stringify({book,images}).replaceAll('<','\\u003c')
 fs.writeFileSync('index.html',read('template.html').replace('/*BUNDLE*/',()=> 'const data='+data+';\n'+read('engine.js')+'\n'+read('app.js')))
}
