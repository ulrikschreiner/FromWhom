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
