import './build.mjs'
const worker = (await import('../dist/index.js')).default
const data=new Map()
let BUCKET={get:async k=>data.get(k),delete:async k=>data.delete(k),put:async(k,v,o)=>{
 let old=data.get(k),cond=o?.onlyIf;if((cond?.etagDoesNotMatch&&old)||(cond?.etagMatches&&cond.etagMatches!==old?.etag))return null
 let body=typeof v==='string'?v:await new Response(v).arrayBuffer()
 let obj={etag:crypto.randomUUID(),json:()=>JSON.parse(body),body,size:body.byteLength,writeHttpMetadata(h){h.set('content-type',o.httpMetadata.contentType)}};data.set(k,obj);return obj
}}
export default request => worker.fetch(request, { BUCKET })
