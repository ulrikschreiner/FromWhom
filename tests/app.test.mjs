import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read = file => readFileSync(new URL('../'+file, import.meta.url))
const app = read('app.js').toString()
test('Appnavn, startside og ikoner', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'))
  assert.equal(manifest.name,'FromWhom')
  assert.match(read('index.html').toString(), /<title>FromWhom<\/title>/)
  for(const {src} of manifest.icons) assert.ok(read(src).length)
})
test('Alle offlinefiler findes', () => {
  let install, files
  const self = {location:'https://example.org/sw.js',skipWaiting(){}}
  vm.runInNewContext(read('sw.js').toString(), {URL,self,caches:{open:async()=>({addAll:a=>{files=a}})}})
  self.oninstall({waitUntil:p=>{install=p}})
  return install.then(()=>{
    assert.ok(files.length>=7)
    for(const url of files) assert.ok(read(new URL(url).pathname.slice(1)||'index.html').length)
  })
})
test('To ens gaver, én byttes og én beholdes', () => {
  const ctx=vm.createContext({document:{getElementById(){},createElement(){return {setAttribute(){}}},body:{append(){}}},navigator:{},indexedDB:{open:()=>({})},matchMedia:()=>({})})
  vm.runInContext(app,ctx)
  vm.runInContext("d={current:0,events:[{gifts:[{n:2,exchange:1}]}]};finish=()=>{}",ctx)
  assert.equal(vm.runInContext('qty(gifts())',ctx),2)
  assert.equal(vm.runInContext('status(gifts()[0])',ctx),'1 skal byttes')
  assert.equal(vm.runInContext('complete(0);status(gifts()[0])',ctx),'1 byttet · 1 beholdt')
})
test('Fanerne under Personer skifter mellem modtagere, givere og grupper', () => {
  const ctx=vm.createContext({document:{getElementById(){},createElement(){return {setAttribute(){}}},body:{append(){}}},navigator:{},indexedDB:{open:()=>({})},matchMedia:()=>({})})
  vm.runInContext(app,ctx)
  vm.runInContext("d={people:['Mig'],givers:['Moster'],groups:[{name:'Familie',members:['Moster']}]};render=()=>{};button={role:null}",ctx)
  for(const [label, expected] of [['Givere','Tilføj giver'],['Grupper','Tilføj gruppe'],['Modtagere','Tilføj modtager']]){
    const html=vm.runInContext('profiles()',ctx)
    const handler=new RegExp('onclick="([^"]+)">'+label+'</button>').exec(html)[1]
    vm.runInContext('with(button){'+handler+'}',ctx)
    assert.ok(vm.runInContext('profiles()',ctx).includes(expected))
    assert.equal(ctx.button.role,null)
  }
})

function testContext(){
  const nodes = {}
  const ctx=vm.createContext({document:{getElementById:id=>nodes[id],createElement(){return {setAttribute(){},click(){}}},body:{append(){}}},navigator:{},indexedDB:{open:()=>({})},matchMedia:()=>({}),nodes})
  vm.runInContext(app,ctx)
  return ctx
}
test('Ingen beløb på gavekort, i oversigt eller i CSV', () => {
  const ctx=testContext()
  vm.runInContext(`d={current:0,people:['Mig'],events:[{name:'Jul',kind:'Jul',gifts:[{name:'Gavekort',type:'Gavekort',amount:250,n:1,from:['Moster'],to:'Mig',state:'Beholdes',shop:'',note:''}]}]}; nodes.content={}; nodes.results={}; overview(); download=(name,data)=>{exported=data}; csv()`,ctx)
  assert.doesNotMatch(ctx.nodes.content.innerHTML,/Beløb|registreret værdi/)
  assert.doesNotMatch(ctx.nodes.results.innerHTML,/250|kr\./)
  assert.doesNotMatch(ctx.exported,/beløb|250|kr\./i)
  vm.runInContext('show=(title,html)=>{form=html};refresh=()=>{};exchangeUI=()=>{};edit(0)',ctx)
  assert.doesNotMatch(ctx.form,/beløb|id="amount"|250/i)
})
test('Registrér gavekort uden navn, foto eller beløb', () => {
  const ctx=testContext()
  vm.runInContext(`d={current:0,events:[{gifts:[]}],people:['Mig'],groups:[],givers:[]}; draft={photo:''};idx=-1;finish=()=>{};warn=s=>{throw Error(s)}; for(const [id,value] of Object.entries({n:'1',state:'Beslut senere',to:'Mig',from:'Moster',name:'',type:'Gavekort',shop:'',deadline:'',note:''}))nodes[id]={value};nodes.thx={checked:false};storeGift()`,ctx)
  assert.equal(vm.runInContext('gifts()[0].name',ctx),'Gavekort')
  assert.equal(vm.runInContext('"amount" in gifts()[0]',ctx),false)
})
test('Gamle og nye sikkerhedskopier bevarer gaver, men ikke beløbsfelter', async () => {
  for(const gift of [{amount:200},{}]){
    const ctx=testContext()
    const original={current:0,people:['Mig'],givers:['Moster'],groups:[],feedback:[],events:[{name:'Jul',gifts:[{name:'Gavekort',from:['Moster'],shop:'',n:1,note:'Min note',photo:'billede',...gift}]}]}
    ctx.fileText=JSON.stringify({version:1,d:original})
    vm.runInContext(`document.createElement=()=>{input={files:[{text:async()=>fileText}],click(){}};return input};confirm=()=>true;finish=()=>{restored=true};alert=s=>{throw Error(s)};restore()`,ctx)
    await ctx.input.onchange()
    assert.equal(ctx.restored,true)
    assert.equal(vm.runInContext('gifts()[0].note',ctx),'Min note')
    assert.equal(vm.runInContext('gifts()[0].photo',ctx),'billede')
    assert.equal(vm.runInContext('"amount" in gifts()[0]',ctx),false)
  }
})
