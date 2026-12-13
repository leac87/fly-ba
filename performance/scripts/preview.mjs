import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const port=Number(process.argv[2]??5192)
createServer((req,res)=>{
  if(req.url!=='/'&&req.url!=='/dashboard.html')return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(readFileSync(new URL('../dashboard.html',import.meta.url)))
}).listen(port,'127.0.0.1',()=>console.log('Internal browser preview at http://127.0.0.1:'+port+'/',process.pid))
