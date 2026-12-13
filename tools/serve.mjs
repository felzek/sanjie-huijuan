import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'}
const port=Number(process.env.PORT||4186)
http.createServer(async(req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname.replace(/^\/sanjie-huijuan\//,'/')
  const file=route==='/'?'index.html':route.slice(1)
  try{
    if(!/^(index\.html|style\.css|(?:src|art)\/[\w-]+\.(?:js|svg|webp|woff2))$/.test(file))throw Error()
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)]});res.end(data)
  }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/sanjie-huijuan/'))
