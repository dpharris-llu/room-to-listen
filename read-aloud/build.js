const fs=require('node:fs'),createEngine=require('./engine/core')
const read=p=>fs.readFileSync(require('node:path').join(__dirname,p),'utf8')
const json=p=>JSON.parse(read('content/'+p+'.json'))
const book={hallway:json('read-aloud/hallway'),...json('read-aloud/case'),cast:json('characters'),events:json('read-aloud/events'),scenes:{}}
for(const i of ['week-1','week-2','week-3','circle','faculty','extension'])for(const [id,s] of Object.entries(json('read-aloud/'+i))){
 if(Object.hasOwn(book.scenes,id))throw Error('Duplicate scene '+id)
 book.scenes[id]=s
}
createEngine(book)
module.exports=book
if(require.main===module){
 const images=Object.fromEntries(Object.entries(book.cast).map(([k,c])=>[k,fs.readFileSync('portraits/'+c.image+'.jpg','base64')]))
 const data=JSON.stringify({book,images}).replaceAll('<','\\u003c')
 const html=read('template.html').replace('/*BUNDLE*/',()=> 'const data='+data+';\n'+read('engine/conversation.js')+'\n'+read('engine/core.js')+'\n'+read('app.js'))
 fs.writeFileSync('index.html',html)
}
