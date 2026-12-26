import { GET, POST } from './app/api/recettes/route'
export default {async fetch(req: Request) {
 const path=new URL(req.url).pathname
 if(path==='/')return Response.redirect(new URL('/carnet.html',req.url).href)
 if(path==='/api/recettes'){
 if(req.method==='GET')return GET(req)
 if(req.method==='POST')return POST(req)
 return new Response(null,{status:405})
 }
 return new Response(null,{status:404})
}}