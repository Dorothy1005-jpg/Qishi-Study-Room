import handle from './local.mjs'
import http from 'node:http'
http.createServer(async(req,res)=>{try{
let r=await handle(new Request('http://127.0.0.1:8766'+req.url,{headers:req.headers,method:req.method,body:req.method==='GET'?null:req,duplex:'half'}))
res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){console.error(e);res.end('error')}}).listen(8766,'127.0.0.1',()=>console.log('http://127.0.0.1:8766'))
