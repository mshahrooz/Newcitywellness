import {createClient} from "npm:@supabase/supabase-js@2"
declare const Deno: {
  env:{get:(key:string)=>string|undefined}
  serve:(fn:(request:Request)=>Promise<Response>)=>void
}
const env=(key:string)=>Deno.env.get(key)||""
const origin="https://mshahrooz.github.io"
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"OPTIONS, POST",
  "Access-Control-Allow-Headers":"authorization, apikey, content-type","Cache-Control":"private, no-store"}
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers})
const fail=(error:string,status=400)=>reply({error},status)
const states=["New","Reviewed","Replied","Closed"]
const uuid=(id:unknown)=>typeof id==="string"&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)
const line=(s:unknown)=>typeof s==="string"?s.trim().replace(/\s+/g," "):""
const cols="id,received_at,name,email,phone,message,status,notes,revision"

Deno.serve(async req=>{
  if(req.headers.get("origin")!==origin)return fail("Forbidden",403)
  if(req.method==="OPTIONS")return new Response(null,{headers})
  if(req.method!=="POST")return fail("POST required",405)
  if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>24000)return fail("Invalid request")
  try{
    const body=await req.json()
    const db=createClient(env("SUPABASE_URL"),env("SUPABASE_SERVICE_ROLE_KEY"),{auth:{persistSession:false,autoRefreshToken:false}})
    if(body.action==="submit"){
      const name=line(body.name),phone=line(body.phone),email=line(body.email)
      const message=typeof body.message==="string"?body.message.trim():""
      if(!uuid(body.id)||body._honey||!message||message.length>1000||name.length>161||phone.length>40||
          email.length>254||!/^\S+@[^\s@]+$/.test(email)||/[<>,;\u0000-\u001f]/.test(email))
        return fail("Invalid contact details")
      const {data,error}=await db.rpc("receive_contact",{inquiry_id:body.id,sender_name:name,sender_email:email,sender_phone:phone,inquiry:message})
      if(error)throw error
      return data===true?reply({saved:true}):fail("Please try later.",429)
    }
    const token=req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1]
    if(!token)return fail("Sign in to Studio.",401)
    const {data:{user},error}=await db.auth.getUser(token)
    if(error||!user)return fail("Sign in again.",401)
    if(user.is_anonymous||!user.email_confirmed_at||!env("STUDIO_PUBLISHER_IDS").split(/[\s,]+/).includes(user.id))
      return fail("A Studio publisher account is required.",403)
    const inbox=()=>db.from("contact_inbox")
    if(body.action==="update"){
      if(!uuid(body.id)||!uuid(body.revision)||!states.includes(body.status)||typeof body.notes!=="string"||body.notes.length>3000)return fail("Invalid changes")
      const {data,error}=await inbox().update({status:body.status,notes:body.notes,revision:crypto.randomUUID()})
        .eq("id",body.id).eq("revision",body.revision).select("id").maybeSingle()
      if(error)throw error
      return data?reply({saved:true}):fail("This inquiry changed in another tab. Copy your notes and refresh.",409)
    }
    if(body.action!=="list")return fail("Unknown request")
    const offset=Number(body.offset||0),limit=body.export===true?100:15
    if(!Number.isSafeInteger(offset)||offset<0)return fail("Invalid page")
    let query=inbox().select(cols,{count:"exact"}).order("received_at",{ascending:false}).order("id")
    if(body.status){
      if(!states.includes(body.status))return fail("Invalid status")
      query=query.eq("status",body.status)
    }
    const search=line(body.search).slice(0,100).replace(/[\\%_*]/g," ")
    if(search)query=query.ilike("searchable","%"+search+"%")
    if(body.before&&Number.isFinite(Date.parse(body.before)))query=query.lte("received_at",new Date(body.before).toISOString())
    const count=()=>inbox().select("id",{count:"exact",head:true})
    const [page,total,fresh,closed]=await Promise.all([query.range(offset,offset+limit-1),count(),count().eq("status","New"),count().eq("status","Closed")])
    if(page.error||total.error||fresh.error||closed.error)throw Error()
    return reply({rows:page.data,matches:page.count,total:total.count,fresh:fresh.count,closed:closed.count})
  }catch{return fail("Could not process the request.",500)}
})
