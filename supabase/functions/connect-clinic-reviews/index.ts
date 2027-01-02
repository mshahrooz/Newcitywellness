import { createClient } from "npm:@supabase/supabase-js@2"
declare const Deno: {
  env: {get:(name:string)=>string|undefined}
  serve:(fn:(req:Request)=>Promise<Response>)=>void
}
const origin="https://mshahrooz.github.io"
const redirect_uri=origin+"/Newcitywellness/studio/google-reviews/"
const place="ChIJFVn1tvvCwokR2vQx18-_UPE"
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"OPTIONS, POST",
  "Access-Control-Allow-Headers":"authorization, apikey, content-type","Cache-Control":"no-store"}
const reply=(error:string,status=400)=>Response.json({error},{status,headers})
const env=(key:string)=>Deno.env.get(key)||""

async function findClinic(access:string){
  async function get(url:URL){
    const res=await fetch(url,{headers:{Authorization:"Bearer "+access},redirect:"error",signal:AbortSignal.timeout(10000)})
    if(!res.ok)throw Error()
    return res.json()
  }
  async function* pages(url:URL){
    for(let n=0;n<50;n++){
      const data=await get(url)
      yield data
      if(!data.nextPageToken)return
      url.searchParams.set("pageToken",data.nextPageToken)
    }
    throw Error()
  }
  let denied=false
  for await(const group of pages(new URL("https://mybusinessaccountmanagement.googleapis.com/v1/accounts"))){
    for(const account of group.accounts||[]){
      if(!/^accounts\/[0-9]+$/.test(account.name))continue
      const locations=new URL("https://mybusinessbusinessinformation.googleapis.com/v1/"+account.name+"/locations")
      locations.searchParams.set("readMask","name,metadata")
      locations.searchParams.set("pageSize","100")
      try{
        for await(const page of pages(locations)){
          for(const item of page.locations||[]){
            if(item.metadata?.placeId!==place || !/^locations\/[0-9]+$/.test(item.name))continue
            const location=account.name+"/"+item.name
            const stats=await get(new URL("https://mybusiness.googleapis.com/v4/"+location+"/reviews?pageSize=1"))
            if(stats.averageRating>0 && Number.isInteger(stats.totalReviewCount) && stats.totalReviewCount>0)
              return {location,rating:stats.averageRating,count:stats.totalReviewCount}
          }
        }
      }catch{denied=true}
    }
  }
  if(denied)throw Error()
  return null
}

Deno.serve(async req=>{
  if(req.headers.get("origin")!==origin)return reply("Forbidden",403)
  if(req.method==="OPTIONS")return new Response(null,{headers})
  if(req.method!=="POST")return reply("POST required",405)
  try{
    const token=req.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1]
    if(!token)return reply("Sign in to Studio.",401)
    const db=createClient(env("SUPABASE_URL"),env("SUPABASE_SERVICE_ROLE_KEY"),{auth:{persistSession:false,autoRefreshToken:false}})
    const {data:{user},error}=await db.auth.getUser(token)
    if(error||!user?.email_confirmed_at||user.is_anonymous||!env("STUDIO_PUBLISHER_IDS").split(/[\s,]+/).includes(user.id))
      return reply("A Studio publisher account is required.",403)
    const {client_id,client_secret,code,code_verifier}=await req.json()
    if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(client_id)||!client_secret||!code||!/^[a-f0-9]{64}$/.test(code_verifier))
      return reply("Check the Google web client file and reconnect.")
    const exchange=async (params:Record<string,string>)=>{
      const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),
        body:new URLSearchParams({client_id,client_secret,...params})})
      return res.ok?await res.json():null
    }
    const auth=await exchange({grant_type:"authorization_code",code,code_verifier,redirect_uri})
    if(!auth?.refresh_token)return reply("Google did not grant offline access. Check the OAuth client and try again.")
    const refresh_token=auth.refresh_token
    const fresh=await exchange({grant_type:"refresh_token",refresh_token})
    if(!fresh?.access_token)return reply("Google could not renew access. Please reconnect.")
    const clinic=await findClinic(fresh.access_token)
    if(!clinic)return reply("New City Acupuncture & Wellness Center was not found. Use its Google owner or manager account.")
    const saved=await db.rpc("save_clinic_google_connection",{connection_data:{client_id,client_secret,refresh_token,location:clinic.location}})
    if(saved.error)return reply("Could not store the connection. Contact the Studio administrator.",500)
    return Response.json({rating:clinic.rating,count:clinic.count},{headers})
  }catch{return reply("Could not read Google reviews. Check API access, the three enabled APIs and manager permissions.",502)}
})
