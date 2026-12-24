const http = require('http')
const fs = require('fs')
const path = require('path')
const root = __dirname
const dataFile = path.join(root,'data/catalog.json')
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm'}
function read(){return JSON.parse(fs.readFileSync(dataFile,'utf8'))}
function reply(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value))}
function body(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>1000000)reject(Error('内容过大'))});req.on('end',()=>{try{resolve(JSON.parse(s))}catch(e){reject(e)}});req.on('error',reject)})}
http.createServer(async(req,res)=>{
 try{
 const url = new URL(req.url,'http://localhost')
 if(url.pathname==='/api/catalog' && req.method==='GET')return reply(res,200,read())
 if(url.pathname==='/api/catalog' && req.method==='PUT'){
 const d=await body(req)
 if(typeof d.brand!=='string'||!Array.isArray(d.products)||!Array.isArray(d.faq))return reply(res,400,{error:'数据格式错误'})
 if(d.products.some(p=>!p.id||!p.name||!Number.isFinite(Number(p.price))||Number(p.price)<0))return reply(res,400,{error:'产品数据错误'})
 fs.writeFileSync(dataFile,JSON.stringify(d,null,2));return reply(res,200,d)
 }
 if(url.pathname==='/api/chat' && req.method==='POST'){
 const {message}=await body(req);const d=read();const q=String(message||'').trim()
 if(!q)return reply(res,400,{error:'请输入问题'})
 const faq=d.faq.find(f=>f.question && q.includes(f.question))
 const product=d.products.find(p=>q.includes(p.name))
 const answer=faq?faq.answer:product?product.name+'参考价 ¥'+product.price+'/'+product.unit+'。'+product.description:'您可以询问产品价格、视频或微信咨询方式。'+(d.wechat?' 微信号：'+d.wechat:' 如需详细咨询，请联系商家。')
 return reply(res,200,{answer,mode:'demo'})
 }
 if(req.method!=='GET')return reply(res,405,{error:'不支持的请求'})
 let name=url.pathname==='/'?'index.html':url.pathname==='/admin'?'admin.html':decodeURIComponent(url.pathname.slice(1))
 const base=path.join(root,'web');const file=path.resolve(base,name)
 if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return reply(res,404,{error:'未找到'})
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
 }catch(e){reply(res,400,{error:e.message})}
}).listen(process.env.PORT||3000,'127.0.0.1',()=>console.log('模拟站 http://127.0.0.1:'+(process.env.PORT||3000)+'  后台 /admin'))
