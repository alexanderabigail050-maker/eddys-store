import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {handleEddy} from '../worker/eddy.mjs';
try{process.loadEnvFile('.env')}catch{}
const portArg=process.argv.indexOf('--port');
const port=Number(portArg>=0?process.argv[portArg+1]:process.env.PORT||5173),root=path.resolve('public');
const mimes={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.jpeg':'image/jpeg','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json'};
http.createServer(async(req,res)=>{try{const origin='http://'+req.headers.host;const url=new URL(req.url,origin);if(url.pathname==='/api/eddy'){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>64000){res.writeHead(413);res.end('Too large');return}chunks.push(chunk)}const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})});const result=await handleEddy(request,process.env);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return}const target=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return}const body=await readFile(target);res.writeHead(200,{'Content-Type':mimes[path.extname(target)]||'application/octet-stream'});res.end(body)}catch{res.writeHead(404);res.end('Not found')}}).listen(port,'0.0.0.0',()=>console.log(`Kalikali Fits ready on port ${port}`));
