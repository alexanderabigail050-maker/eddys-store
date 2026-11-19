import {handleEddy} from '../worker/eddy.mjs';
export default async function handler(req,res){
 const proto=String(req.headers['x-forwarded-proto']||'https').split(',')[0];
 const url=new URL(req.url,proto+'://'+req.headers.host);
 const body=req.method==='POST'?JSON.stringify(req.body||{}):undefined;
 const headers={...req.headers};delete headers['content-length'];
 const result=await handleEddy(new Request(url,{method:req.method,headers,body}),process.env);
 result.headers.forEach((v,k)=>res.setHeader(k,v));res.status(result.status).send(await result.text());
}
