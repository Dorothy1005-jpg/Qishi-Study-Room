const json=(v,status=200,h={})=>Response.json(v,{status,headers:{'cache-control':'no-store',...h}})
const enc=s=>new TextEncoder().encode(s)
async function digest(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc(s))),x=>x.toString(16).padStart(2,'0')).join('')}
async function hash(p,salt){
 const key=await crypto.subtle.importKey('raw',enc(p),'PBKDF2',false,['deriveBits'])
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc(salt),iterations:100000},key,256))))
}
const uid=()=>crypto.randomUUID()
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,b=env.BUCKET,m=req.method
 if(p==='/cover.jpg')return new Response(Uint8Array.from(atob(cover),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg','cache-control':'public,max-age=86400'}})
 if(p==='/')return new Response(page,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; base-uri 'none'; object-src 'none'; form-action 'self'"}})
 if(!b)return json('云端存储暂时不可用',503)
 if(m!=='GET'&&req.headers.get('x-room')!=='1')return json('请求无效',403)
 const get=async k=>{let o=await b.get(k);return o&&o.json()}
 const token=req.headers.get('cookie')?.match(/(?:^|; *)qishi_sid=([a-f0-9-]{36})/)?.[1]
 const sk=token?'session/'+await digest(token):null
 const cookie=(v,t)=>({'set-cookie':'qishi_sid='+v+'; Path=/; Max-Age='+t+'; HttpOnly; Secure; SameSite=Lax'})
 if(p==='/logout'&&m==='POST'){if(sk)await b.delete(sk);return json(true,200,cookie('',0))}
 if(p==='/auth'&&m==='POST'){
 const {phone,password,action,code}=await req.json()
 if(!/^\+?[0-9]{7,15}$/.test(phone)||typeof password!=='string'||password.length<8||password.length>128)return json('请检查手机号，密码需 8 至 128 位',400)
 let k='account/'+await digest(phone.replace(/^\+/,'')),lk='limit/'+await digest(k+Math.floor(Date.now()/600000)),count=await get(lk)||0
 if(count>=12)return json('尝试次数较多，请十分钟后再试',429)
 await b.put(lk,JSON.stringify(count+1))
 let a=await get(k),recovery
 if(action==='register'||action==='reset'){
 if(action==='reset'&&(!a||a.recovery!==await digest(String(code))))return json('手机号或恢复码有误',403)
 if(action==='register'&&a)return json('手机号已注册，请登录',409)
 recovery=uid();let salt=uid()
 a={id:a?.id||uid(),tail:phone.slice(-4),salt,pw:await hash(password,salt),recovery:await digest(recovery)}
 if(!await b.put(k,JSON.stringify(a),action==='register'?{onlyIf:{etagDoesNotMatch:'*'}}:{}))return json('请重新登录',409)
 }else if(!a||a.pw!==await hash(password,a.salt))return json('手机号或密码有误',401)
 const t=uid()
 await b.put('session/'+await digest(t),JSON.stringify({k,salt:a.salt,until:Date.now()+2592000000}))
 return json({recovery},200,cookie(t,2592000))
 }
 const session=sk&&await get(sk),account=session&&session.until>Date.now()&&await get(session.k)
 if(!account||session.salt!==account.salt)return json('请登录',401)
 let base='user/'+account.id+'/',key=base+'state'
 if(p==='/state'){
 if(m==='GET'){let obj=await b.get(key);return json({tail:account.tail,version:obj?.etag||'',data:obj?await obj.json():null})}
 if(m==='PUT'){
 let v=req.headers.get('x-version'),state=await req.text()
 if(state.length>4000000)return json('记录已达上限',413)
 let obj=await b.put(key,state,{onlyIf:v?{etagMatches:v}:{etagDoesNotMatch:'*'}})
 return obj?json(obj.etag):json('其他页面已更新，请刷新后继续',409)
 }}
 if(p==='/upload'&&m==='POST'){
 const type=req.headers.get('content-type'),size=Number(req.headers.get('content-length'))
 if(!/^(image\/(jpeg|png|webp)|audio\/(mpeg|wav|x-wav|mp4|x-m4a|ogg|flac|aac))$/.test(type)||!size||size>(type.startsWith('image')?10:50)*1048576)return json('格式不支持或文件过大，图片限 10 MB，音乐限 50 MB',400)
 const id=uid();await b.put(base+id,req.body,{httpMetadata:{contentType:type}});return json('/media/'+id)
 }
 if(/^\/media\/[a-f0-9-]{36}$/.test(p)){
 const k=base+p.slice(7)
 if(m==='DELETE'){await b.delete(k);return json(true)}
 const obj=await b.get(k,{range:req.headers});if(obj){
 let h=new Headers({'cache-control':'private,no-store','accept-ranges':'bytes','x-content-type-options':'nosniff'});obj.writeHttpMetadata(h)
 const r=obj.range;h.set('content-length',r?.length||obj.size)
 if(r)h.set('content-range','bytes '+r.offset+'-'+(r.offset+r.length-1)+'/'+obj.size)
 return new Response(obj.body,{headers:h,status:r?206:200})
 }}
 return json('未找到',404)
}}
