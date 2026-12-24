import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'31234'}})
try{
 const links=[]
 for await(const line of createInterface({input:server.stdout})){
   links.push(new URL(line.split(' ')[1]))
   if(links.length===2)break
 }
 const page=await (await fetch(links[0])).text()
 new Function(page.split('<script>')[1].split('</script>')[0])
 const api=(n,op,data={})=>fetch(links[0].origin+'/api',{method:'POST',headers:{Authorization:'Bearer '+(links[n]?.hash.slice(1)||'invalid')},body:JSON.stringify({op,...data})})
 assert.equal((await api(2,'sync')).status,401)
 const a=await (await api(0,'send',{text:'oi',ttl:30,from:1})).json()
 assert.equal(a.rows[0].from,0)
 const b=await (await api(1,'sync')).json()
 assert.deepEqual(a.rows,b.rows)
 assert.equal((await api(1,'remove',{id:1})).status,403)
 await api(1,'react',{id:1,value:'❤️'})
 await api(1,'send',{text:'olá',ttl:0})
 const c=await (await api(0,'sync')).json()
 assert.equal(c.rows[0].react[1],'❤️')
 assert.equal(c.rows[1].text,'olá')
 await api(1,'remove',{id:2})
 assert.equal((await (await api(0,'sync')).json()).rows.length,1)
 console.log('OK: acesso, envio, resposta, reação e exclusão')
 await new Promise(resolve=>setTimeout(resolve,31000))
 assert.equal((await (await api(1,'sync')).json()).rows.length,0)
 console.log('OK: expiração')
}finally{server.kill()}
