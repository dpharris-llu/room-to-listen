const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const dirs=['read-aloud','the-cut']
const art={},cases=[]
for(const dir of dirs){
 const book=require('./'+dir+'/build')
 const ids={}
 for(const [k,c] of Object.entries(book.cast)){
  ids[k]=c.image
  const image=fs.readFileSync(dir+'/portraits/'+c.image+'.jpg','base64')
  if(art[c.image]&&art[c.image]!==image)throw Error('Conflicting artwork')
  art[c.image]=image
 }
 const source=dir==='read-aloud'?['engine/conversation.js','engine/core.js','app.js']:['engine.js','app.js']
 cases.push(';(function(registerGame){\nconst data={book:'+JSON.stringify(book).replaceAll('<','\\u003c')+', images:portraits('+JSON.stringify(ids)+')}\n'+source.map(f=>read(dir+'/'+f)).join('\n')+'\n})(registerGame);')
}
const js='const catalog='+JSON.stringify(require('./referrals.json'))+';const art='+JSON.stringify(art)+';\n'+read('menu.js').replace('/*CASES*/',()=>cases.join('\n'))
const html=read('read-aloud/template.html').replace('Room to Listen • Read Aloud','Room to Listen • Harbor High')
.replace('</style>',()=>read('menu.css')+'</style>').replace('<nav>','<nav hidden><button class="sun" data-menu="home">Desk</button>')
.replace('<footer>','<footer hidden>').replace('Harbor High · Amplify RJ Read Aloud · 1.0','Harbor High · Room to Listen')
.replace('/*BUNDLE*/',()=>js)
fs.writeFileSync('index.html',html)
