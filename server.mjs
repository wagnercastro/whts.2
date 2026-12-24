import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'

const html=readFileSync(new URL('./Duo.html',import.meta.url))
const keys=[0,1].map(()=>randomBytes(32).toString('hex'))
const host='127.0.0.1', port=Number(process.env.PORT||3000)
let rows=[], version=0, id=0
setInterval(()=>{
  const keep=rows.filter(m=>!m.until||m.until>Date.now())
  if(keep.length!==rows.length){rows=keep;version++}
},500)
createServer(async(req,res)=>{
  const end=(code,data='')=>{res.writeHead(code);res.end(data)}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  res.setHeader('Content-Type','application/json')
  if(req.url==='/'&&req.method==='GET'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return end(200,html)
  }
  if(req.url!=='/api'||req.method!=='POST')return end(404)
  const me=keys.findIndex(k=>req.headers.authorization==='Bearer '+k)
  if(me<0)return end(401)
  try{
    let raw=''
    req.setEncoding('utf8')
    for await(const chunk of req){raw+=chunk;if(raw.length>1100000)return end(413)}
    const d=JSON.parse(raw)
    if(d.op==='send'){
      if(typeof d.text!=='string'||d.text.length>2000||(!d.text.trim()&&!d.image)||![0,30,3600,86400].includes(d.ttl))return end(400)
      if(d.image!==undefined&&(typeof d.image!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(d.image)))return end(400)
      const at=Date.now()
      rows.push({id:++id,from:me,text:d.text,image:d.image,react:[],at,until:d.ttl?at+d.ttl*1000:0})
      while(rows.length>100||rows.reduce((n,m)=>n+(m.image?.length||0),0)>6000000)rows.shift()
      version++
    }else if(d.op==='remove'||d.op==='react'){
      const m=rows.find(r=>r.id===d.id)
      if(!m)return end(404)
      if(d.op==='remove'){
        if(m.from!==me)return end(403)
        rows=rows.filter(r=>r!==m)
      }else{
        if(!['❤️','😍','😂','👍','🥰','🌙','😘','😊'].includes(d.value))return end(400)
        m.react[me]=m.react[me]===d.value?'':d.value
      }
      version++
    }else if(d.op!=='sync')return end(400)
    end(200,JSON.stringify({version,me,rows:d.version===version?undefined:rows}))
  }catch{end(400)}
}).listen(port,host,()=>keys.forEach((k,i)=>console.log(['Caio','Luna'][i],'http://'+host+':'+port+'/#'+k)))
