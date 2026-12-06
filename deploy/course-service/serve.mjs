import http from 'node:http';
import course from './worker.mjs';
const secret = process.env.DEEPSEEK_API_KEY;
delete process.env.DEEPSEEK_API_KEY;
if(!secret)throw new Error('Configure a DeepSeek platform secret before starting.');
const port=Number(process.env.PORT || 8764);
const server=http.createServer(async(req,res)=>{
 const controller=new AbortController();
 const cancel=()=>{if(!res.writableEnded)controller.abort()};
 res.once('close',cancel);
 let size=0;const chunks=[];
 try {
  for await(const chunk of req){size+=chunk.length;if(size>150000){res.writeHead(413);res.end();return}chunks.push(chunk)}
  const headers=new Headers();
  for(const [key,value] of Object.entries(req.headers))if(value)headers.set(key,Array.isArray(value)?value.join(', '):value);
  const init={method:req.method,headers,signal:controller.signal};
  if(!['GET','HEAD'].includes(req.method))init.body=Buffer.concat(chunks);
  const response=await course.fetch(new Request(new URL(req.url,'http://localhost'),init),{DEEPSEEK_API_KEY:secret});
  const data=Buffer.from(await response.arrayBuffer());
  if(!res.destroyed){
   res.writeHead(response.status,Object.fromEntries(response.headers));
   res.end(data);
  }
 }catch{
  if(!res.destroyed){
   if(!res.headersSent)res.writeHead(502,{'Content-Type':'application/json'});
   res.end('{"code":"UPSTREAM"}');
  }
 }finally{res.removeListener('close',cancel)}
});
server.headersTimeout=20000;
server.requestTimeout=165000;
server.listen(port,process.env.HOST || '127.0.0.1');
