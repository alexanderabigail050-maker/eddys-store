import {get} from '@vercel/blob';
export default async function handler(req,res){
 const {id}=req.query;
 if(req.method!=='GET'||!/^[a-f0-9-]{36}$/.test(id))return res.status(404).end();
 const file=await get('uploads/'+id+'.jpg',{access:'private'});
 if(!file)return res.status(404).end();
 res.setHeader('Content-Type','image/jpeg');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Cache-Control','public,max-age=31536000,immutable');
 return res.send(Buffer.from(await new Response(file.stream).arrayBuffer()));
}
