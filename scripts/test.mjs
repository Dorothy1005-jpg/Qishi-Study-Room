import handle from './local.mjs'
import assert from 'node:assert/strict'
let root='http://127.0.0.1:8766',cookie=''
async function req(path,m='GET',body,extra={}){
 let r=await handle(new Request(root+path,{method:m,body,headers:{cookie,'x-room':'1',...extra,'content-length':String(body?.length||0)}}))
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return r
}
assert.equal((await req('/')).status,200)
assert.equal((await req('/state')).status,401)
const acc=JSON.stringify({phone:'12345678901',password:crypto.randomUUID(),action:'register'})
assert.equal((await req('/auth','POST',acc)).status,200)
assert.equal((await req('/state','PUT','{"test":true}')).status,200)
assert.equal((await req('/state','PUT','{}')).status,409)
let media=await (await req('/upload','POST','test',{'content-type':'audio/mpeg'})).json()
assert.equal(await (await req(media)).text(),'test')
await req('/logout','POST')
assert.equal((await req(media)).status,401)
await req('/auth','POST',acc.replace('901','902'))
assert.equal((await req(media)).status,404)
assert.equal((await (await req('/state')).json()).data,null)
console.log('200 OK, state, auth, isolation, media passed')
