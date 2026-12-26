import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
function reply(value:unknown,status=200){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})}
export async function GET(req:Request){
 const id=new URL(req.url).searchParams.get('history')
 const sql=id?env.DB!.prepare('SELECT id,body,rev FROM history WHERE id=? ORDER BY rev DESC LIMIT 50').bind(id):env.DB!.prepare('SELECT id,body,rev FROM recipes ORDER BY id')
 const result=await sql.all<{id:string,body:string,rev:number}>()
 return reply(result.results.map(r=>({...JSON.parse(r.body),id:r.id,rev:r.rev})))
}
export async function POST(req:Request){
 if(req.headers.get('x-carnet')!=='famille'||req.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
 const input=await req.text()
 if(input.length>35000)return reply({},413)
 let obj
 try{obj=JSON.parse(input)}catch{return reply({},400)}
 if(!obj||typeof obj!=='object')return reply({},400)
 const {id,t,c,i,p,s,pic,rev}=obj
 if(![id,t,c,i,p,s,pic].every(v=>typeof v==='string'&&!/[<>]/.test(v))||!/^([0-9,-]{3,48}|new-[a-f0-9-]{36})$/.test(id)||!t.trim()||t.length>140||!i.trim()||i.length>9000||p.length>20000||s.length>120||!(/^[aepsdb]$/).test(c)||!(/^[0-9,-]{3,48}$/).test(pic)||!Number.isSafeInteger(rev)||rev<0)return reply({},400)
 const body=JSON.stringify({t,c,i,p,s,pic})
 const op=rev===0?env.DB!.prepare('INSERT OR IGNORE INTO recipes (id,body,rev) VALUES (?,?,1)').bind(id,body)
 :env.DB!.prepare('UPDATE recipes SET body=?,rev=rev+1 WHERE id=? AND rev=?').bind(body,id,rev)
 const backup=env.DB!.prepare('INSERT OR IGNORE INTO history (key,id,body,rev) SELECT ?,id,body,rev FROM recipes WHERE id=? AND rev=?').bind(id+':'+rev,id,rev)
 const [,result]=await env.DB!.batch([backup,op])
 if(!result.meta.changes)return reply({},409)
 return reply({id,t,c,i,p,s,pic,rev:rev+1})
}
