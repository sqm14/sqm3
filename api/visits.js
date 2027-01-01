import {get,put} from '@vercel/blob'
const path='profile/visits.txt'
export default async function handler(req,res) {
 res.setHeader('Cache-Control','private, no-store')
 if(!['GET','POST'].includes(req.method))return res.status(405).end()
 if(req.method==='POST' && req.headers['sec-fetch-site']==='cross-site')return res.status(403).end()
 for(let n=0;n<5;n++){
  try{
   const current=await get(path,{access:'private',useCache:false})
   const value=current?Number(await new Response(current.stream).text()):0
   if(!Number.isSafeInteger(value)||value<0)throw Error('Invalid value')
   if(req.method==='GET')return res.status(200).json({count:value})
   const options={access:'private',addRandomSuffix:false,contentType:'text/plain'}
   if(current){
    if(!current.blob.etag)throw Error('No ETag')
    options.ifMatch=current.blob.etag
   }
   await put(path,String(value+1),options)
   return res.status(200).json({count:value+1})
  }catch(error){
   if(n===4){console.error(error.name);return res.status(503).json({error:'unavailable'})}
   await new Promise(resolve=>setTimeout(resolve,35+Math.random()*90))
  }
 }
}
